import { prisma } from "./prisma";

// Type definitions (partial or simplified from MCP SDK + Zod)
// Since the MCP server expects specific args, we will test the logic separately from the server binding.

export async function createTicket(args: { 
    title: string; 
    description?: string; 
    priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; 
    type: "EPIC" | "STORY" | "TASK" | "BUG" | "IDEA";
    refinementStatus?: string;
    acceptanceCriteria?: string;
    technicalNotes?: string;
    parentId?: number;
    projectId?: number;
    assignee?: string;
    estimate?: number;
}) {
    const { title, description, priority, type, refinementStatus, acceptanceCriteria, technicalNotes, parentId, projectId, assignee, estimate } = args;
    const ticket = await prisma.ticket.create({
        data: {
          title,
          description,
          priority: priority || "MEDIUM",
          type,
          // IDEAs start at RAW_IDEA by default; other types start at SHAPED unless specified
          refinementStatus: refinementStatus ?? (type === "IDEA" ? "RAW_IDEA" : "SHAPED"),
          acceptanceCriteria,
          technicalNotes,
          parentId,
          projectId,
          assignee,
          estimate,
          status: "OPEN",
        },
        include: { project: true, parent: { select: { id: true, title: true } }, labels: true },
    });
    return ticket;
}

export async function listTickets(args: {
    status?: "OPEN" | "IN_PROGRESS" | "DONE" | "CLOSED";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    type?: "EPIC" | "STORY" | "TASK" | "BUG" | "IDEA";
    refinementStatus?: string;
    parentId?: number;
    projectId?: number;
    assignee?: string;
    search?: string;
    labels?: string[];
    limit?: number;
    offset?: number;
}) {
    const { status, priority, type, refinementStatus, parentId, projectId, assignee, search, labels, limit = 50, offset = 0 } = args;
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (type) where.type = type;
    if (refinementStatus) where.refinementStatus = refinementStatus;
    if (parentId !== undefined) where.parentId = parentId;
    if (projectId) where.projectId = projectId;
    if (assignee) where.assignee = { contains: assignee, mode: "insensitive" };
    if (labels && labels.length > 0) where.labels = { some: { name: { in: labels } } };
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
        ];
    }

    const [tickets, total] = await Promise.all([
        prisma.ticket.findMany({
            where,
            orderBy: [
                { priority: "desc" }, 
                { createdAt: "desc" }
            ],
            take: Math.min(limit, 200),
            skip: offset,
            include: { project: { select: { id: true, key: true, name: true } }, labels: true },
        }),
        prisma.ticket.count({ where }),
    ]);
    return { tickets, total, limit, offset };
}

export async function searchTickets(args: {
    query: string;
    projectId?: number;
    type?: "EPIC" | "STORY" | "TASK" | "BUG" | "IDEA";
    status?: "OPEN" | "IN_PROGRESS" | "DONE" | "CLOSED";
    limit?: number;
    offset?: number;
}) {
    const { query, projectId, type, status, limit = 20, offset = 0 } = args;
    const where: any = {
        OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
        ],
    };
    if (projectId) where.projectId = projectId;
    if (type) where.type = type;
    if (status) where.status = status;

    const [tickets, total] = await Promise.all([
        prisma.ticket.findMany({
            where,
            orderBy: [{ createdAt: "desc" }],
            take: Math.min(limit, 100),
            skip: offset,
            include: { project: { select: { id: true, key: true, name: true } }, labels: true },
        }),
        prisma.ticket.count({ where }),
    ]);
    return { tickets, total, limit, offset };
}

export async function getTicket(args: { id: number }) {
    const { id } = args;
    const ticket = await prisma.ticket.findUnique({
        where: { id },
        include: { 
            comments: { orderBy: { createdAt: "asc" } },
            children: {
                include: { project: { select: { id: true, key: true } } },
                orderBy: { createdAt: "asc" },
            }, 
            parent: true,   
            project: true,
            labels: true,
            reflections: {
                orderBy: { createdAt: "desc" },
                include: { session: { select: { id: true, startedAt: true } } },
            },
            blocking: {
                include: { dependentOn: { select: { id: true, title: true, status: true } } },
            },
            blockedBy: {
                include: { ticket: { select: { id: true, title: true, status: true } } },
            },
        },
    });
    return ticket;
}

export async function updateTicket(args: {
    id: number;
    title?: string;
    description?: string;
    status?: "OPEN" | "IN_PROGRESS" | "DONE" | "CLOSED";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    type?: "EPIC" | "STORY" | "TASK" | "BUG" | "IDEA";
    refinementStatus?: string;
    acceptanceCriteria?: string;
    technicalNotes?: string;
    parentId?: number | null;
    projectId?: number;
    assignee?: string;
    estimate?: number;
}) {
    const { id, title, description, status, priority, type, refinementStatus, acceptanceCriteria, technicalNotes, parentId, projectId, assignee, estimate } = args;
    const data: any = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (status !== undefined) data.status = status;
    if (priority !== undefined) data.priority = priority;
    if (type !== undefined) data.type = type;
    if (refinementStatus !== undefined) data.refinementStatus = refinementStatus;
    if (acceptanceCriteria !== undefined) data.acceptanceCriteria = acceptanceCriteria;
    if (technicalNotes !== undefined) data.technicalNotes = technicalNotes;
    if (parentId !== undefined) data.parentId = parentId; 
    if (projectId !== undefined) data.projectId = projectId;
    if (assignee !== undefined) data.assignee = assignee;
    if (estimate !== undefined) data.estimate = estimate;

    const ticket = await prisma.ticket.update({
        where: { id },
        data,
        include: { project: { select: { id: true, key: true, name: true } }, labels: true },
    });
    return ticket;
}

export async function bulkUpdateTickets(args: {
    ids: number[];
    status?: "OPEN" | "IN_PROGRESS" | "DONE" | "CLOSED";
    priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    assignee?: string;
    projectId?: number;
}) {
    const { ids, ...updates } = args;
    const data: any = {};
    if (updates.status !== undefined) data.status = updates.status;
    if (updates.priority !== undefined) data.priority = updates.priority;
    if (updates.assignee !== undefined) data.assignee = updates.assignee;
    if (updates.projectId !== undefined) data.projectId = updates.projectId;

    const result = await prisma.ticket.updateMany({
        where: { id: { in: ids } },
        data,
    });
    return result;
}

export async function deleteTicket(args: { id: number }) {
    const { id } = args;
    // Unlink children before deleting
    await prisma.ticket.updateMany({ where: { parentId: id }, data: { parentId: null } });
    // Delete associated comments and dependencies
    await prisma.comment.deleteMany({ where: { ticketId: id } });
    await prisma.ticketDependency.deleteMany({
        where: { OR: [{ ticketId: id }, { dependentOnId: id }] },
    });
    const ticket = await prisma.ticket.delete({ where: { id } });
    return ticket;
}

export async function addDependency(args: { ticketId: number; dependentOnId: number }) {
    const { ticketId, dependentOnId } = args;
    if (ticketId === dependentOnId) throw new Error("A ticket cannot depend on itself");
    const dep = await prisma.ticketDependency.create({
        data: { ticketId, dependentOnId },
        include: {
            ticket: { select: { id: true, title: true } },
            dependentOn: { select: { id: true, title: true } },
        },
    });
    return dep;
}

export async function removeDependency(args: { ticketId: number; dependentOnId: number }) {
    const { ticketId, dependentOnId } = args;
    const dep = await prisma.ticketDependency.delete({
        where: { ticketId_dependentOnId: { ticketId, dependentOnId } },
    });
    return dep;
}

export async function getStats(args: { projectId?: number } = {}) {
    const { projectId } = args;
    const where = projectId ? { projectId } : {};

    const [byStatus, byType, byPriority, total, openBlockers] = await Promise.all([
        prisma.ticket.groupBy({ by: ["status"], where, _count: { id: true } }),
        prisma.ticket.groupBy({ by: ["type"], where, _count: { id: true } }),
        prisma.ticket.groupBy({ by: ["priority"], where, _count: { id: true } }),
        prisma.ticket.count({ where }),
        prisma.ticketDependency.count({
            where: {
                ticket: { ...where, status: { not: "DONE" } },
                dependentOn: { status: { not: "DONE" } },
            },
        }),
    ]);

    return {
        total,
        openBlockers,
        byStatus: Object.fromEntries(byStatus.map((r) => [r.status, r._count.id])),
        byType: Object.fromEntries(byType.map((r) => [r.type, r._count.id])),
        byPriority: Object.fromEntries(byPriority.map((r) => [r.priority, r._count.id])),
    };
}

export async function getProject(args: { id: number }) {
    const { id } = args;
    const project = await prisma.project.findUnique({
        where: { id },
        include: {
            _count: { select: { tickets: true } },
        },
    });
    return project;
}

export async function updateProject(args: {
    id: number;
    name?: string;
    description?: string;
}) {
    const { id, name, description } = args;
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    return prisma.project.update({ where: { id }, data });
}

export async function listComments(args: { ticketId: number }) {
    const { ticketId } = args;
    return prisma.comment.findMany({
        where: { ticketId },
        orderBy: { createdAt: "asc" },
    });
}

// ─── Reflection Functions ─────────────────────────────────────────────────────

export async function addReflection(args: {
    content: string;
    author?: string;
    sessionId?: string;
    ticketId?: number;
    projectId?: number;
    tags?: string[];
}) {
    const { content, author = "analyst", sessionId, ticketId, projectId, tags = [] } = args;
    return prisma.reflection.create({
        data: { content, author, sessionId, ticketId, projectId, tags },
        include: {
            ticket: { select: { id: true, title: true } },
            project: { select: { id: true, key: true, name: true } },
            session: { select: { id: true, startedAt: true } },
        },
    });
}

export async function listReflections(args: {
    projectId?: number;
    ticketId?: number;
    sessionId?: string;
    tags?: string[];
    search?: string;
    limit?: number;
    offset?: number;
}) {
    const { projectId, ticketId, sessionId, tags, search, limit = 50, offset = 0 } = args;
    const where: any = {};
    if (projectId) where.projectId = projectId;
    if (ticketId) where.ticketId = ticketId;
    if (sessionId) where.sessionId = sessionId;
    if (tags && tags.length > 0) where.tags = { hasSome: tags };
    if (search) where.content = { contains: search, mode: "insensitive" };

    const [reflections, total] = await Promise.all([
        prisma.reflection.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: Math.min(limit, 200),
            skip: offset,
            include: {
                ticket: { select: { id: true, title: true } },
                project: { select: { id: true, key: true, name: true } },
            },
        }),
        prisma.reflection.count({ where }),
    ]);
    return { reflections, total, limit, offset };
}

export async function updateReflection(args: {
    id: number;
    content?: string;
    tags?: string[];
    ticketId?: number | null;
}) {
    const { id, content, tags, ticketId } = args;
    const data: any = {};
    if (content !== undefined) data.content = content;
    if (tags !== undefined) data.tags = tags;
    if (ticketId !== undefined) data.ticketId = ticketId;
    return prisma.reflection.update({
        where: { id },
        data,
        include: { ticket: { select: { id: true, title: true } } },
    });
}

export async function deleteReflection(args: { id: number }) {
    return prisma.reflection.delete({ where: { id: args.id } });
}

export async function promoteReflection(args: { id: number }) {
    const { id } = args;
    const reflection = await prisma.reflection.findUnique({ where: { id } });
    if (!reflection) throw new Error(`Reflection ${id} not found`);

    const title = reflection.content.split("\n")[0].substring(0, 50) || "New Idea";

    const ticket = await prisma.ticket.create({
        data: {
            title,
            description: reflection.content,
            type: "IDEA",
            priority: "MEDIUM",
            status: "OPEN",
            refinementStatus: "RAW_IDEA",
            projectId: reflection.projectId,
        },
    });

    await prisma.reflection.update({
        where: { id },
        data: { ticketId: ticket.id },
    });

    return ticket;
}

// ─── Session Functions ────────────────────────────────────────────────────────

export async function startSession(args: { projectId?: number }) {
    const session = await prisma.session.create({
        data: { projectId: args.projectId },
        include: { project: { select: { id: true, key: true, name: true } } },
    });

    // Return context to bootstrap the coding agent
    const where: any = { refinementStatus: "AGENT_READY" };
    if (args.projectId) where.projectId = args.projectId;
    const agentQueue = await prisma.ticket.findMany({
        where,
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
        take: 20,
        include: { project: { select: { id: true, key: true } }, labels: true },
    });

    const recentReflections = await prisma.reflection.findMany({
        where: args.projectId ? { projectId: args.projectId } : {},
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { ticket: { select: { id: true, title: true } } },
    });

    return { session, agentQueue, recentReflections };
}

export async function endSession(args: { id: string; summary: string; activeTickets?: number[] }) {
    return prisma.session.update({
        where: { id: args.id },
        data: {
            endedAt: new Date(),
            summary: args.summary,
            activeTickets: args.activeTickets ?? [],
        },
    });
}

export async function getLastSession(args: { projectId?: number } = {}) {
    const session = await prisma.session.findFirst({
        where: args.projectId ? { projectId: args.projectId } : {},
        orderBy: { startedAt: "desc" },
        include: {
            project: { select: { id: true, key: true, name: true } },
            reflections: { orderBy: { createdAt: "desc" }, take: 5 },
        },
    });
    if (!session) return null;

    // Also return tickets that were active in that session
    const activeTickets = session.activeTickets.length > 0
        ? await prisma.ticket.findMany({
            where: { id: { in: session.activeTickets } },
            include: { project: { select: { id: true, key: true } } },
          })
        : [];
    return { session, activeTickets };
}

// ─── Agent Handoff Functions ──────────────────────────────────────────────────

export async function getAgentQueue(args: { projectId?: number }) {
    const where: any = { refinementStatus: "AGENT_READY" };
    if (args.projectId) where.projectId = args.projectId;

    return prisma.ticket.findMany({
        where,
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
        include: {
            project: { select: { id: true, key: true, name: true } },
            labels: true,
            reflections: { orderBy: { createdAt: "desc" }, take: 3 },
        },
    });
}

export async function markAgentReady(args: { id: number }) {
    const ticket = await prisma.ticket.findUnique({ where: { id: args.id } });
    if (!ticket) throw new Error(`Ticket ${args.id} not found`);
    if (!ticket.acceptanceCriteria?.trim()) {
        throw new Error(
            `Cannot mark ticket ${args.id} as AGENT_READY: acceptanceCriteria is empty. ` +
            `Add acceptance criteria first using update_ticket.`
        );
    }
    return prisma.ticket.update({
        where: { id: args.id },
        data: { refinementStatus: "AGENT_READY" },
        include: { project: { select: { id: true, key: true } }, labels: true },
    });
}

export async function claimTicket(args: { id: number; agentId: string }) {
    const ticket = await prisma.ticket.findUnique({ where: { id: args.id } });
    if (!ticket) throw new Error(`Ticket ${args.id} not found`);
    if (ticket.refinementStatus !== "AGENT_READY") {
        throw new Error(
            `Ticket ${args.id} is not AGENT_READY (current: ${ticket.refinementStatus}). ` +
            `Only AGENT_READY tickets can be claimed.`
        );
    }
    if (ticket.claimedBy) {
        throw new Error(
            `Ticket ${args.id} is already claimed by ${ticket.claimedBy}. ` +
            `Un-claim it first or choose another ticket.`
        );
    }
    return prisma.ticket.update({
        where: { id: args.id },
        data: {
            refinementStatus: "CLAIMED",
            claimedBy: args.agentId,
            claimedAt: new Date(),
            assignee: args.agentId,
            status: "IN_PROGRESS",
        },
        include: { project: { select: { id: true, key: true } }, labels: true },
    });
}

// ─── Label Functions ──────────────────────────────────────────────────────────

export async function addLabel(args: { name: string; color?: string }) {
    return prisma.label.upsert({
        where: { name: args.name },
        update: args.color ? { color: args.color } : {},
        create: { name: args.name, color: args.color },
    });
}

export async function addLabelsToTicket(args: { ticketId: number; labels: string[] }) {
    // Upsert labels then connect
    await Promise.all(args.labels.map((name) =>
        prisma.label.upsert({ where: { name }, update: {}, create: { name } })
    ));
    return prisma.ticket.update({
        where: { id: args.ticketId },
        data: { labels: { connect: args.labels.map((name) => ({ name })) } },
        include: { labels: true },
    });
}

export async function removeLabelsFromTicket(args: { ticketId: number; labels: string[] }) {
    return prisma.ticket.update({
        where: { id: args.ticketId },
        data: { labels: { disconnect: args.labels.map((name) => ({ name })) } },
        include: { labels: true },
    });
}

export async function listLabels() {
    return prisma.label.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { tickets: true } } },
    });
}
