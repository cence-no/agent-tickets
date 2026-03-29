"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTicketTools = registerTicketTools;
const zod_1 = require("zod");
const prisma_1 = require("./prisma");
const TicketService = __importStar(require("./ticket-service"));
// Shared enums
const StatusEnum = zod_1.z.enum(["OPEN", "IN_PROGRESS", "DONE", "CLOSED"]);
const PriorityEnum = zod_1.z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
const TypeEnum = zod_1.z.enum(["EPIC", "STORY", "TASK", "BUG", "IDEA"]);
const RefinementStatusEnum = zod_1.z.enum(["RAW_IDEA", "EXPLORING", "SHAPED", "AGENT_READY", "CLAIMED", "DONE"]);
function registerTicketTools(server) {
    // ─── Project Tools ───────────────────────────────────────────────────────────
    // Tool: Create Project
    server.tool("create_project", "Create a new project", {
        name: zod_1.z.string().describe("Project name"),
        key: zod_1.z.string().describe("Project key (e.g. 'WEB', 'API')"),
        description: zod_1.z.string().optional(),
    }, async ({ name, key, description }) => {
        const project = await prisma_1.prisma.project.create({
            data: { name, key, description },
        });
        return {
            content: [{ type: "text", text: JSON.stringify(project, null, 2) }],
        };
    });
    // Tool: List Projects
    server.tool("list_projects", "List all projects with ticket counts", {}, async () => {
        const projects = await prisma_1.prisma.project.findMany({
            include: { _count: { select: { tickets: true } } },
            orderBy: { createdAt: "asc" },
        });
        return {
            content: [{ type: "text", text: JSON.stringify(projects, null, 2) }],
        };
    });
    // Tool: Get Project
    server.tool("get_project", "Get details of a specific project including ticket counts by status", { id: zod_1.z.number().describe("The project ID") }, async ({ id }) => {
        const project = await TicketService.getProject({ id });
        if (!project) {
            return { isError: true, content: [{ type: "text", text: `Project ${id} not found` }] };
        }
        const stats = await TicketService.getStats({ projectId: id });
        return {
            content: [{ type: "text", text: JSON.stringify(Object.assign(Object.assign({}, project), { stats }), null, 2) }],
        };
    });
    // Tool: Update Project
    server.tool("update_project", "Update a project's name or description", {
        id: zod_1.z.number().describe("The project ID"),
        name: zod_1.z.string().optional().describe("New project name"),
        description: zod_1.z.string().optional().describe("New project description"),
    }, async (args) => {
        const project = await TicketService.updateProject(args);
        return {
            content: [{ type: "text", text: JSON.stringify(project, null, 2) }],
        };
    });
    // ─── Ticket Tools ─────────────────────────────────────────────────────────────
    // Tool: Create Ticket
    server.tool("create_ticket", "Create a new support ticket, user story, epic, task, bug or raw idea. Use type=IDEA for quick half-formed thoughts that don't need full details yet.", {
        title: zod_1.z.string().describe("The title of the ticket"),
        description: zod_1.z.string().optional().describe("Detailed description of the issue"),
        priority: PriorityEnum.default("MEDIUM").describe("Priority level"),
        type: TypeEnum.default("STORY").describe("The type of ticket. Use IDEA for half-formed thoughts."),
        refinementStatus: RefinementStatusEnum.optional().describe("Refinement lifecycle stage (default: RAW_IDEA for IDEAs, SHAPED for others)"),
        acceptanceCriteria: zod_1.z.string().optional().describe("Markdown checklist defining done. Required before marking AGENT_READY."),
        technicalNotes: zod_1.z.string().optional().describe("Implementation hints from BA to coding agent"),
        parentId: zod_1.z.number().optional().describe("ID of the parent ticket (e.g., Epic ID for a Story)"),
        projectId: zod_1.z.number().optional().describe("ID of the project"),
        assignee: zod_1.z.string().optional().describe("Assignee email or agent ID"),
        estimate: zod_1.z.number().optional().describe("Story points or hours estimate"),
    }, async (args) => {
        const ticket = await TicketService.createTicket(args);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(ticket, null, 2),
                },
            ],
        };
    });
    // Tool: List Tickets
    server.tool("list_tickets", "List tickets with optional filters and pagination", {
        status: StatusEnum.optional().describe("Filter by status"),
        priority: PriorityEnum.optional().describe("Filter by priority"),
        type: TypeEnum.optional().describe("Filter by type"),
        refinementStatus: RefinementStatusEnum.optional().describe("Filter by refinement lifecycle stage"),
        parentId: zod_1.z.number().optional().describe("Filter by parent ID (find children of an epic)"),
        projectId: zod_1.z.number().optional().describe("Filter by project ID"),
        assignee: zod_1.z.string().optional().describe("Filter by assignee (partial match)"),
        search: zod_1.z.string().optional().describe("Search in title and description"),
        labels: zod_1.z.array(zod_1.z.string()).optional().describe("Filter by label names"),
        limit: zod_1.z.number().optional().default(50).describe("Max results (default 50, max 200)"),
        offset: zod_1.z.number().optional().default(0).describe("Pagination offset"),
    }, async (args) => {
        const result = await TicketService.listTickets(args);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    });
    // Tool: Search Tickets
    server.tool("search_tickets", "Full-text search across ticket titles and descriptions", {
        query: zod_1.z.string().describe("Search query"),
        projectId: zod_1.z.number().optional().describe("Limit search to a specific project"),
        type: TypeEnum.optional().describe("Filter by type"),
        status: StatusEnum.optional().describe("Filter by status"),
        limit: zod_1.z.number().optional().default(20).describe("Max results (default 20)"),
        offset: zod_1.z.number().optional().default(0).describe("Pagination offset"),
    }, async (args) => {
        const result = await TicketService.searchTickets(args);
        return {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
    });
    // Tool: Get Ticket Details
    server.tool("get_ticket", "Get full details of a ticket including comments, sub-tasks, parent and dependencies", {
        id: zod_1.z.number().describe("The ID of the ticket"),
    }, async ({ id }) => {
        const ticket = await TicketService.getTicket({ id });
        if (!ticket) {
            return {
                isError: true,
                content: [{ type: "text", text: `Ticket with ID ${id} not found` }],
            };
        }
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(ticket, null, 2),
                },
            ],
        };
    });
    // Tool: Update Ticket
    server.tool("update_ticket", "Update a ticket's status, priority, type, refinementStatus, acceptanceCriteria, technicalNotes, parent, assignee, estimate or project", {
        id: zod_1.z.number().describe("The ID of the ticket"),
        title: zod_1.z.string().optional(),
        description: zod_1.z.string().optional(),
        status: StatusEnum.optional(),
        priority: PriorityEnum.optional(),
        type: TypeEnum.optional(),
        refinementStatus: RefinementStatusEnum.optional().describe("Move along refinement pipeline (use mark_agent_ready to gate-check AGENT_READY)"),
        acceptanceCriteria: zod_1.z.string().optional().describe("Markdown checklist defining done. Required before marking AGENT_READY."),
        technicalNotes: zod_1.z.string().optional().describe("Implementation hints from BA to coding agent"),
        parentId: zod_1.z.number().nullable().optional().describe("Set or change the parent ticket ID (null to remove)"),
        projectId: zod_1.z.number().optional().describe("Move to a different project"),
        assignee: zod_1.z.string().optional().describe("Assignee email or agent ID"),
        estimate: zod_1.z.number().optional().describe("Story points or hours estimate"),
    }, async (args) => {
        try {
            const ticket = await TicketService.updateTicket(args);
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(ticket, null, 2),
                    },
                ],
            };
        }
        catch (error) {
            return {
                isError: true,
                content: [{ type: "text", text: `Failed to update ticket ${args.id}: ${error}` }],
            };
        }
    });
    // Tool: Bulk Update Tickets
    server.tool("bulk_update_tickets", "Update multiple tickets at once (status, priority, assignee or project)", {
        ids: zod_1.z.array(zod_1.z.number()).describe("Array of ticket IDs to update"),
        status: StatusEnum.optional().describe("New status for all selected tickets"),
        priority: PriorityEnum.optional().describe("New priority for all selected tickets"),
        assignee: zod_1.z.string().optional().describe("New assignee for all selected tickets"),
        projectId: zod_1.z.number().optional().describe("Move all selected tickets to this project"),
    }, async (args) => {
        if (args.ids.length === 0) {
            return { isError: true, content: [{ type: "text", text: "No ticket IDs provided" }] };
        }
        const result = await TicketService.bulkUpdateTickets(args);
        return {
            content: [{ type: "text", text: `Updated ${result.count} ticket(s).` }],
        };
    });
    // Tool: Delete Ticket
    server.tool("delete_ticket", "Delete a ticket (its children will be unlinked, comments and dependencies removed)", {
        id: zod_1.z.number().describe("The ID of the ticket to delete"),
    }, async ({ id }) => {
        try {
            const ticket = await TicketService.deleteTicket({ id });
            return {
                content: [{ type: "text", text: `Ticket ${id} ("${ticket.title}") deleted successfully.` }],
            };
        }
        catch (error) {
            return {
                isError: true,
                content: [{ type: "text", text: `Failed to delete ticket ${id}: ${error}` }],
            };
        }
    });
    // ─── Comment Tools ────────────────────────────────────────────────────────────
    // Tool: Add Comment
    server.tool("add_comment", "Add a comment to a ticket", {
        ticketId: zod_1.z.number().describe("The ID of the ticket"),
        content: zod_1.z.string().describe("The comment text"),
        author: zod_1.z.string().optional().default("Agent").describe("Author name (default: Agent)"),
    }, async ({ ticketId, content, author }) => {
        const comment = await prisma_1.prisma.comment.create({
            data: {
                ticketId,
                content,
                author: author !== null && author !== void 0 ? author : "Agent",
            },
        });
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(comment, null, 2),
                },
            ],
        };
    });
    // Tool: List Comments
    server.tool("list_comments", "List all comments for a ticket in chronological order", {
        ticketId: zod_1.z.number().describe("The ID of the ticket"),
    }, async ({ ticketId }) => {
        const comments = await TicketService.listComments({ ticketId });
        return {
            content: [{ type: "text", text: JSON.stringify(comments, null, 2) }],
        };
    });
    // ─── Dependency Tools ─────────────────────────────────────────────────────────
    // Tool: Add Dependency
    server.tool("add_dependency", "Mark a ticket as blocked by another ticket (ticket is blocked until dependentOn is DONE)", {
        ticketId: zod_1.z.number().describe("The ID of the ticket that is blocked"),
        dependentOnId: zod_1.z.number().describe("The ID of the ticket that must be completed first"),
    }, async ({ ticketId, dependentOnId }) => {
        try {
            const dep = await TicketService.addDependency({ ticketId, dependentOnId });
            return {
                content: [{
                        type: "text",
                        text: `Dependency added: Ticket #${dep.ticket.id} ("${dep.ticket.title}") is now blocked by Ticket #${dep.dependentOn.id} ("${dep.dependentOn.title}")`,
                    }],
            };
        }
        catch (error) {
            return { isError: true, content: [{ type: "text", text: `Failed to add dependency: ${error}` }] };
        }
    });
    // Tool: Remove Dependency
    server.tool("remove_dependency", "Remove a blocking dependency between two tickets", {
        ticketId: zod_1.z.number().describe("The ID of the ticket that is blocked"),
        dependentOnId: zod_1.z.number().describe("The ID of the ticket that was blocking it"),
    }, async ({ ticketId, dependentOnId }) => {
        try {
            await TicketService.removeDependency({ ticketId, dependentOnId });
            return {
                content: [{
                        type: "text",
                        text: `Dependency removed: Ticket #${ticketId} is no longer blocked by Ticket #${dependentOnId}`,
                    }],
            };
        }
        catch (error) {
            return { isError: true, content: [{ type: "text", text: `Failed to remove dependency: ${error}` }] };
        }
    });
    // ─── Stats Tools ──────────────────────────────────────────────────────────────
    // Tool: Get Stats
    server.tool("get_stats", "Get summary statistics: ticket counts by status, type and priority, plus open blockers", {
        projectId: zod_1.z.number().optional().describe("Limit stats to a specific project (omit for global stats)"),
    }, async ({ projectId }) => {
        const stats = await TicketService.getStats({ projectId });
        return {
            content: [{ type: "text", text: JSON.stringify(stats, null, 2) }],
        };
    });
    // ─── Reflection Tools ─────────────────────────────────────────────────────────
    // Tool: Add Reflection
    server.tool("add_reflection", "Write a free-form analyst reflection or idea note. The primary thinking surface before ideas crystallise into tickets.", {
        content: zod_1.z.string().describe("Free-form markdown content — thoughts, observations, design notes"),
        author: zod_1.z.string().optional().default("analyst").describe("Who is writing this (default: analyst)"),
        sessionId: zod_1.z.string().optional().describe("Current session ID to anchor this reflection"),
        ticketId: zod_1.z.number().optional().describe("Link to an existing ticket if this thought relates to one"),
        projectId: zod_1.z.number().optional().describe("Project this reflection belongs to"),
        tags: zod_1.z.array(zod_1.z.string()).optional().describe("Short topic tags e.g. ['auth', 'performance']"),
    }, async (args) => {
        const reflection = await TicketService.addReflection(args);
        return {
            content: [{ type: "text", text: JSON.stringify(reflection, null, 2) }],
        };
    });
    // Tool: List Reflections
    server.tool("list_reflections", "List analyst reflections, optionally filtered by project, ticket, session or tags. Call at session start to load BA context.", {
        projectId: zod_1.z.number().optional().describe("Filter by project"),
        ticketId: zod_1.z.number().optional().describe("Filter by linked ticket"),
        sessionId: zod_1.z.string().optional().describe("Filter by session"),
        tags: zod_1.z.array(zod_1.z.string()).optional().describe("Filter by tags (any match)"),
        search: zod_1.z.string().optional().describe("Search within reflection content"),
        limit: zod_1.z.number().optional().default(50).describe("Max results (default 50)"),
        offset: zod_1.z.number().optional().default(0).describe("Pagination offset"),
    }, async (args) => {
        const result = await TicketService.listReflections(args);
        return {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
    });
    // Tool: Update Reflection
    server.tool("update_reflection", "Edit a reflection's content, tags, or link it to a ticket", {
        id: zod_1.z.number().describe("Reflection ID"),
        content: zod_1.z.string().optional().describe("New content"),
        tags: zod_1.z.array(zod_1.z.string()).optional().describe("Replace tags"),
        ticketId: zod_1.z.number().nullable().optional().describe("Link or unlink a ticket (null to remove)"),
    }, async (args) => {
        const reflection = await TicketService.updateReflection(args);
        return {
            content: [{ type: "text", text: JSON.stringify(reflection, null, 2) }],
        };
    });
    // Tool: Delete Reflection
    server.tool("delete_reflection", "Delete a reflection by ID", { id: zod_1.z.number().describe("Reflection ID to delete") }, async ({ id }) => {
        await TicketService.deleteReflection({ id });
        return {
            content: [{ type: "text", text: `Reflection ${id} deleted.` }],
        };
    });
    // ─── Session Tools ────────────────────────────────────────────────────────────
    // Tool: Start Session
    server.tool("start_session", "Start a new work session. Returns: current session ID, AGENT_READY ticket queue, and recent reflections. Call this at the beginning of every agent conversation to load cross-session context.", {
        projectId: zod_1.z.number().optional().describe("Scope session to a specific project"),
    }, async ({ projectId }) => {
        const result = await TicketService.startSession({ projectId });
        return {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
    });
    // Tool: End Session
    server.tool("end_session", "End the current session with a handoff summary. The summary will be available to the next agent via get_last_session.", {
        id: zod_1.z.string().describe("Session ID returned by start_session"),
        summary: zod_1.z.string().describe("Handoff note: what was done, what's in progress, what to pick up next"),
        activeTickets: zod_1.z.array(zod_1.z.number()).optional().describe("IDs of tickets still in-progress or being watched"),
    }, async (args) => {
        const session = await TicketService.endSession(args);
        return {
            content: [{ type: "text", text: JSON.stringify(session, null, 2) }],
        };
    });
    // Tool: Get Last Session
    server.tool("get_last_session", "Get the most recent completed session with its handoff summary and active tickets. Use this to answer 'where did we leave off?'", {
        projectId: zod_1.z.number().optional().describe("Scope to a specific project"),
    }, async ({ projectId }) => {
        const result = await TicketService.getLastSession({ projectId });
        if (!result) {
            return { content: [{ type: "text", text: "No previous sessions found." }] };
        }
        return {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
    });
    // ─── Agent Handoff Tools ──────────────────────────────────────────────────────
    // Tool: Get Agent Queue
    server.tool("get_agent_queue", "Get all AGENT_READY tickets ordered by priority — the coding agent's inbox. Each ticket includes acceptance criteria and linked reflections.", {
        projectId: zod_1.z.number().optional().describe("Scope to a specific project"),
    }, async ({ projectId }) => {
        const queue = await TicketService.getAgentQueue({ projectId });
        return {
            content: [{ type: "text", text: JSON.stringify(queue, null, 2) }],
        };
    });
    // Tool: Mark Agent Ready
    server.tool("mark_agent_ready", "Promote a ticket to AGENT_READY, making it visible in the agent queue. Requires acceptanceCriteria to be set — will error if missing.", {
        id: zod_1.z.number().describe("Ticket ID to promote"),
    }, async ({ id }) => {
        try {
            const ticket = await TicketService.markAgentReady({ id });
            return {
                content: [{ type: "text", text: JSON.stringify(ticket, null, 2) }],
            };
        }
        catch (error) {
            return {
                isError: true,
                content: [{ type: "text", text: `${error}` }],
            };
        }
    });
    // Tool: Claim Ticket
    server.tool("claim_ticket", "Claim an AGENT_READY ticket for implementation. Sets status to IN_PROGRESS and prevents other agents from picking it up.", {
        id: zod_1.z.number().describe("Ticket ID to claim"),
        agentId: zod_1.z.string().describe("Identifier for this agent (e.g. 'copilot', 'gemini-coder', 'claude-opus')"),
    }, async ({ id, agentId }) => {
        try {
            const ticket = await TicketService.claimTicket({ id, agentId });
            return {
                content: [{ type: "text", text: JSON.stringify(ticket, null, 2) }],
            };
        }
        catch (error) {
            return {
                isError: true,
                content: [{ type: "text", text: `${error}` }],
            };
        }
    });
    // ─── Label Tools ──────────────────────────────────────────────────────────────
    // Tool: List Labels
    server.tool("list_labels", "List all labels with their ticket counts", {}, async () => {
        const labels = await TicketService.listLabels();
        return {
            content: [{ type: "text", text: JSON.stringify(labels, null, 2) }],
        };
    });
    // Tool: Add Labels To Ticket
    server.tool("add_labels_to_ticket", "Add one or more labels to a ticket (creates labels if they don't exist)", {
        ticketId: zod_1.z.number().describe("Ticket ID"),
        labels: zod_1.z.array(zod_1.z.string()).describe("Label names to add e.g. ['auth', 'tech-debt']"),
    }, async ({ ticketId, labels }) => {
        const ticket = await TicketService.addLabelsToTicket({ ticketId, labels });
        return {
            content: [{ type: "text", text: JSON.stringify(ticket, null, 2) }],
        };
    });
    // Tool: Remove Labels From Ticket
    server.tool("remove_labels_from_ticket", "Remove one or more labels from a ticket", {
        ticketId: zod_1.z.number().describe("Ticket ID"),
        labels: zod_1.z.array(zod_1.z.string()).describe("Label names to remove"),
    }, async ({ ticketId, labels }) => {
        const ticket = await TicketService.removeLabelsFromTicket({ ticketId, labels });
        return {
            content: [{ type: "text", text: JSON.stringify(ticket, null, 2) }],
        };
    });
}
