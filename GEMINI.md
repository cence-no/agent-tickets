# Agent Tickets Project Summary

## Overview
**Agent Tickets** is a full-stack ticket management system designed to bridge the gap between human project management and AI agent workflows. It provides a modern Web UI for human users and a Model Context Protocol (MCP) interface for AI agents to autonomously manage tasks, create tickets, and track progress.

## Technology Stack
- **Frontend & Backend Framework:** [Next.js 15+](https://nextjs.org/) (App Router, React Server Components)
- **Language:** TypeScript
- **Database:** SQLite (via LibSQL)
- **ORM:** [Prisma](https://www.prisma.io/) (v7 with LibSQL adapter)
- **Styling:** Tailwind CSS
- **AI Interface:** [Model Context Protocol (MCP) SDK](https://github.com/modelcontextprotocol/sdk)
- **Runtime:** Node.js (Dockerized)

## Core Features

### 1. Multi-Project Management
- Organize work into distinct **Projects**, each with a unique Key (e.g., "WEB", "API").
- Dedicated Project Boards showing work queues and high-level Epics.

### 2. Hierarchical Task Management
- **Epics:** High-level features or goals.
- **User Stories:** Actionable units of work linked to Epics.
- **Tasks:** Granular implementation steps linked to Stories.
- **Bugs:** Issues tracking.
- **Visual Hierarchy:** Ticket details display parent breadcrumbs and lists of child items.

### 3. Workflows & Prioritization
- **Priority Queues:** Tickets are visually sorted by priority (Critical -> Low).
- **Status Tracking:** Workflow states (Open -> In Progress -> Done -> Closed).
- **Activity Feed:** Comment threads for collaboration between humans and agents.

### 4. Agent Interface (MCP)
The system exposes an MCP Server (via Server-Sent Events) that allows AI agents to perform the following actions:
- `create_project(name, key, description)`
- `list_projects()`
- `create_ticket(title, description, priority, type, parentId, projectId)`
- `list_tickets(status, priority, type, parentId, projectId)`
- `get_ticket(id)`: Returns details including sub-tasks (children) and parent context.
- `update_ticket(id, ...)`: Modify status, assignment, or hierarchy.
- `add_comment(ticketId, content)`

## Project Structure
```
agent-tickets/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Global Dashboard (All Projects)
│   ├── actions.ts          # Server Actions (CRUD logic)
│   ├── project/[id]/       # Project Board
│   └── ticket/[id]/        # Ticket Details & Edit Forms
├── lib/
│   ├── prisma.ts           # Database client instance
│   └── mcp-tools.ts        # MCP Tool definitions
├── prisma/
│   └── schema.prisma       # Database schema
├── mcp-sse-server.ts       # Express server for MCP (SSE)
├── mcp-server.ts           # CLI-based MCP server (stdio)
├── Dockerfile              # Container definition
└── docker-compose.yml      # Orchestration
```

## Setup & Running

### Option 1: NPM (Local)
Run both the Web UI (port 3000) and MCP Server (port 3001) concurrently:
```bash
cd agent-tickets
npm install
npx prisma migrate dev
npm run start:all
```

### Option 2: Docker
```bash
cd agent-tickets
docker-compose up --build
```

## Access Points
- **Web Interface:** `http://localhost:3000`
- **MCP Endpoint (SSE):** `http://localhost:3001/sse`

## Usage Guide
1.  **Create a Project:** Start by creating a project workspace (e.g., "Backend API").
2.  **Define Epics:** Create high-level Epics in the project.
3.  **Break Down Work:** Open an Epic and use the "Quick Add Child" form to add User Stories. Further break Stories into Tasks.
4.  **Connect Agent:** Configure your MCP client to connect to `http://localhost:3001/sse`. The agent can now read the ticket state, report bugs, or update task status autonomously.
