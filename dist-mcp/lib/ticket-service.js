"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTicket = createTicket;
exports.listTickets = listTickets;
exports.searchTickets = searchTickets;
exports.getTicket = getTicket;
exports.updateTicket = updateTicket;
exports.bulkUpdateTickets = bulkUpdateTickets;
exports.deleteTicket = deleteTicket;
exports.addDependency = addDependency;
exports.removeDependency = removeDependency;
exports.getStats = getStats;
exports.getProject = getProject;
exports.updateProject = updateProject;
exports.listComments = listComments;
exports.addReflection = addReflection;
exports.listReflections = listReflections;
exports.updateReflection = updateReflection;
exports.deleteReflection = deleteReflection;
exports.startSession = startSession;
exports.endSession = endSession;
exports.getLastSession = getLastSession;
exports.getAgentQueue = getAgentQueue;
exports.markAgentReady = markAgentReady;
exports.claimTicket = claimTicket;
exports.addLabel = addLabel;
exports.addLabelsToTicket = addLabelsToTicket;
exports.removeLabelsFromTicket = removeLabelsFromTicket;
exports.listLabels = listLabels;
const prisma_1 = require("./prisma");
// Type definitions (partial or simplified from MCP SDK + Zod)
// Since the MCP server expects specific args, we will test the logic separately from the server binding.
async function createTicket(args) {
    const { title, description, priority, type, refinementStatus, acceptanceCriteria, technicalNotes, parentId, projectId, assignee, estimate } = args;
    const ticket = await prisma_1.prisma.ticket.create({
        data: {
            title,
            description,
            priority: priority || "MEDIUM",
            type,
            // IDEAs start at RAW_IDEA by default; other types start at SHAPED unless specified
            refinementStatus: refinementStatus !== null && refinementStatus !== void 0 ? refinementStatus : (type === "IDEA" ? "RAW_IDEA" : "SHAPED"),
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
async function listTickets(args) {
    const { status, priority, type, refinementStatus, parentId, projectId, assignee, search, labels, limit = 50, offset = 0 } = args;
    const where = {};
    if (status)
        where.status = status;
    if (priority)
        where.priority = priority;
    if (type)
        where.type = type;
    if (refinementStatus)
        where.refinementStatus = refinementStatus;
    if (parentId !== undefined)
        where.parentId = parentId;
    if (projectId)
        where.projectId = projectId;
    if (assignee)
        where.assignee = { contains: assignee, mode: "insensitive" };
    if (labels && labels.length > 0)
        where.labels = { some: { name: { in: labels } } };
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
        ];
    }
    const [tickets, total] = await Promise.all([
        prisma_1.prisma.ticket.findMany({
            where,
            orderBy: [
                { priority: "desc" },
                { createdAt: "desc" }
            ],
            take: Math.min(limit, 200),
            skip: offset,
            include: { project: { select: { id: true, key: true, name: true } }, labels: true },
        }),
        prisma_1.prisma.ticket.count({ where }),
    ]);
    return { tickets, total, limit, offset };
}
async function searchTickets(args) {
    const { query, projectId, type, status, limit = 20, offset = 0 } = args;
    const where = {
        OR: [
            { title: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
        ],
    };
    if (projectId)
        where.projectId = projectId;
    if (type)
        where.type = type;
    if (status)
        where.status = status;
    const [tickets, total] = await Promise.all([
        prisma_1.prisma.ticket.findMany({
            where,
            orderBy: [{ createdAt: "desc" }],
            take: Math.min(limit, 100),
            skip: offset,
            include: { project: { select: { id: true, key: true, name: true } }, labels: true },
        }),
        prisma_1.prisma.ticket.count({ where }),
    ]);
    return { tickets, total, limit, offset };
}
async function getTicket(args) {
    const { id } = args;
    const ticket = await prisma_1.prisma.ticket.findUnique({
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
async function updateTicket(args) {
    const { id, title, description, status, priority, type, refinementStatus, acceptanceCriteria, technicalNotes, parentId, projectId, assignee, estimate } = args;
    const data = {};
    if (title !== undefined)
        data.title = title;
    if (description !== undefined)
        data.description = description;
    if (status !== undefined)
        data.status = status;
    if (priority !== undefined)
        data.priority = priority;
    if (type !== undefined)
        data.type = type;
    if (refinementStatus !== undefined)
        data.refinementStatus = refinementStatus;
    if (acceptanceCriteria !== undefined)
        data.acceptanceCriteria = acceptanceCriteria;
    if (technicalNotes !== undefined)
        data.technicalNotes = technicalNotes;
    if (parentId !== undefined)
        data.parentId = parentId;
    if (projectId !== undefined)
        data.projectId = projectId;
    if (assignee !== undefined)
        data.assignee = assignee;
    if (estimate !== undefined)
        data.estimate = estimate;
    const ticket = await prisma_1.prisma.ticket.update({
        where: { id },
        data,
        include: { project: { select: { id: true, key: true, name: true } }, labels: true },
    });
    return ticket;
}
async function bulkUpdateTickets(args) {
    const { ids } = args, updates = __rest(args, ["ids"]);
    const data = {};
    if (updates.status !== undefined)
        data.status = updates.status;
    if (updates.priority !== undefined)
        data.priority = updates.priority;
    if (updates.assignee !== undefined)
        data.assignee = updates.assignee;
    if (updates.projectId !== undefined)
        data.projectId = updates.projectId;
    const result = await prisma_1.prisma.ticket.updateMany({
        where: { id: { in: ids } },
        data,
    });
    return result;
}
async function deleteTicket(args) {
    const { id } = args;
    // Unlink children before deleting
    await prisma_1.prisma.ticket.updateMany({ where: { parentId: id }, data: { parentId: null } });
    // Delete associated comments and dependencies
    await prisma_1.prisma.comment.deleteMany({ where: { ticketId: id } });
    await prisma_1.prisma.ticketDependency.deleteMany({
        where: { OR: [{ ticketId: id }, { dependentOnId: id }] },
    });
    const ticket = await prisma_1.prisma.ticket.delete({ where: { id } });
    return ticket;
}
async function addDependency(args) {
    const { ticketId, dependentOnId } = args;
    if (ticketId === dependentOnId)
        throw new Error("A ticket cannot depend on itself");
    const dep = await prisma_1.prisma.ticketDependency.create({
        data: { ticketId, dependentOnId },
        include: {
            ticket: { select: { id: true, title: true } },
            dependentOn: { select: { id: true, title: true } },
        },
    });
    return dep;
}
async function removeDependency(args) {
    const { ticketId, dependentOnId } = args;
    const dep = await prisma_1.prisma.ticketDependency.delete({
        where: { ticketId_dependentOnId: { ticketId, dependentOnId } },
    });
    return dep;
}
async function getStats(args = {}) {
    const { projectId } = args;
    const where = projectId ? { projectId } : {};
    const [byStatus, byType, byPriority, total, openBlockers] = await Promise.all([
        prisma_1.prisma.ticket.groupBy({ by: ["status"], where, _count: { id: true } }),
        prisma_1.prisma.ticket.groupBy({ by: ["type"], where, _count: { id: true } }),
        prisma_1.prisma.ticket.groupBy({ by: ["priority"], where, _count: { id: true } }),
        prisma_1.prisma.ticket.count({ where }),
        prisma_1.prisma.ticketDependency.count({
            where: {
                ticket: Object.assign(Object.assign({}, where), { status: { not: "DONE" } }),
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
async function getProject(args) {
    const { id } = args;
    const project = await prisma_1.prisma.project.findUnique({
        where: { id },
        include: {
            _count: { select: { tickets: true } },
        },
    });
    return project;
}
async function updateProject(args) {
    const { id, name, description } = args;
    const data = {};
    if (name !== undefined)
        data.name = name;
    if (description !== undefined)
        data.description = description;
    return prisma_1.prisma.project.update({ where: { id }, data });
}
async function listComments(args) {
    const { ticketId } = args;
    return prisma_1.prisma.comment.findMany({
        where: { ticketId },
        orderBy: { createdAt: "asc" },
    });
}
// ─── Reflection Functions ─────────────────────────────────────────────────────
async function addReflection(args) {
    const { content, author = "analyst", sessionId, ticketId, projectId, tags = [] } = args;
    return prisma_1.prisma.reflection.create({
        data: { content, author, sessionId, ticketId, projectId, tags },
        include: {
            ticket: { select: { id: true, title: true } },
            project: { select: { id: true, key: true, name: true } },
            session: { select: { id: true, startedAt: true } },
        },
    });
}
async function listReflections(args) {
    const { projectId, ticketId, sessionId, tags, search, limit = 50, offset = 0 } = args;
    const where = {};
    if (projectId)
        where.projectId = projectId;
    if (ticketId)
        where.ticketId = ticketId;
    if (sessionId)
        where.sessionId = sessionId;
    if (tags && tags.length > 0)
        where.tags = { hasSome: tags };
    if (search)
        where.content = { contains: search, mode: "insensitive" };
    const [reflections, total] = await Promise.all([
        prisma_1.prisma.reflection.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: Math.min(limit, 200),
            skip: offset,
            include: {
                ticket: { select: { id: true, title: true } },
                project: { select: { id: true, key: true, name: true } },
            },
        }),
        prisma_1.prisma.reflection.count({ where }),
    ]);
    return { reflections, total, limit, offset };
}
async function updateReflection(args) {
    const { id, content, tags, ticketId } = args;
    const data = {};
    if (content !== undefined)
        data.content = content;
    if (tags !== undefined)
        data.tags = tags;
    if (ticketId !== undefined)
        data.ticketId = ticketId;
    return prisma_1.prisma.reflection.update({
        where: { id },
        data,
        include: { ticket: { select: { id: true, title: true } } },
    });
}
async function deleteReflection(args) {
    return prisma_1.prisma.reflection.delete({ where: { id: args.id } });
}
// ─── Session Functions ────────────────────────────────────────────────────────
async function startSession(args) {
    const session = await prisma_1.prisma.session.create({
        data: { projectId: args.projectId },
        include: { project: { select: { id: true, key: true, name: true } } },
    });
    // Return context to bootstrap the coding agent
    const where = { refinementStatus: "AGENT_READY" };
    if (args.projectId)
        where.projectId = args.projectId;
    const agentQueue = await prisma_1.prisma.ticket.findMany({
        where,
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
        take: 20,
        include: { project: { select: { id: true, key: true } }, labels: true },
    });
    const recentReflections = await prisma_1.prisma.reflection.findMany({
        where: args.projectId ? { projectId: args.projectId } : {},
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { ticket: { select: { id: true, title: true } } },
    });
    return { session, agentQueue, recentReflections };
}
async function endSession(args) {
    var _a;
    return prisma_1.prisma.session.update({
        where: { id: args.id },
        data: {
            endedAt: new Date(),
            summary: args.summary,
            activeTickets: (_a = args.activeTickets) !== null && _a !== void 0 ? _a : [],
        },
    });
}
async function getLastSession(args = {}) {
    const session = await prisma_1.prisma.session.findFirst({
        where: args.projectId ? { projectId: args.projectId } : {},
        orderBy: { startedAt: "desc" },
        include: {
            project: { select: { id: true, key: true, name: true } },
            reflections: { orderBy: { createdAt: "desc" }, take: 5 },
        },
    });
    if (!session)
        return null;
    // Also return tickets that were active in that session
    const activeTickets = session.activeTickets.length > 0
        ? await prisma_1.prisma.ticket.findMany({
            where: { id: { in: session.activeTickets } },
            include: { project: { select: { id: true, key: true } } },
        })
        : [];
    return { session, activeTickets };
}
// ─── Agent Handoff Functions ──────────────────────────────────────────────────
async function getAgentQueue(args) {
    const where = { refinementStatus: "AGENT_READY" };
    if (args.projectId)
        where.projectId = args.projectId;
    return prisma_1.prisma.ticket.findMany({
        where,
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
        include: {
            project: { select: { id: true, key: true, name: true } },
            labels: true,
            reflections: { orderBy: { createdAt: "desc" }, take: 3 },
        },
    });
}
async function markAgentReady(args) {
    var _a;
    const ticket = await prisma_1.prisma.ticket.findUnique({ where: { id: args.id } });
    if (!ticket)
        throw new Error(`Ticket ${args.id} not found`);
    if (!((_a = ticket.acceptanceCriteria) === null || _a === void 0 ? void 0 : _a.trim())) {
        throw new Error(`Cannot mark ticket ${args.id} as AGENT_READY: acceptanceCriteria is empty. ` +
            `Add acceptance criteria first using update_ticket.`);
    }
    return prisma_1.prisma.ticket.update({
        where: { id: args.id },
        data: { refinementStatus: "AGENT_READY" },
        include: { project: { select: { id: true, key: true } }, labels: true },
    });
}
async function claimTicket(args) {
    const ticket = await prisma_1.prisma.ticket.findUnique({ where: { id: args.id } });
    if (!ticket)
        throw new Error(`Ticket ${args.id} not found`);
    if (ticket.refinementStatus !== "AGENT_READY") {
        throw new Error(`Ticket ${args.id} is not AGENT_READY (current: ${ticket.refinementStatus}). ` +
            `Only AGENT_READY tickets can be claimed.`);
    }
    if (ticket.claimedBy) {
        throw new Error(`Ticket ${args.id} is already claimed by ${ticket.claimedBy}. ` +
            `Un-claim it first or choose another ticket.`);
    }
    return prisma_1.prisma.ticket.update({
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
async function addLabel(args) {
    return prisma_1.prisma.label.upsert({
        where: { name: args.name },
        update: args.color ? { color: args.color } : {},
        create: { name: args.name, color: args.color },
    });
}
async function addLabelsToTicket(args) {
    // Upsert labels then connect
    await Promise.all(args.labels.map((name) => prisma_1.prisma.label.upsert({ where: { name }, update: {}, create: { name } })));
    return prisma_1.prisma.ticket.update({
        where: { id: args.ticketId },
        data: { labels: { connect: args.labels.map((name) => ({ name })) } },
        include: { labels: true },
    });
}
async function removeLabelsFromTicket(args) {
    return prisma_1.prisma.ticket.update({
        where: { id: args.ticketId },
        data: { labels: { disconnect: args.labels.map((name) => ({ name })) } },
        include: { labels: true },
    });
}
async function listLabels() {
    return prisma_1.prisma.label.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { tickets: true } } },
    });
}
