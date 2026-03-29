"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const sse_js_1 = require("@modelcontextprotocol/sdk/server/sse.js");
const mcp_tools_1 = require("./lib/mcp-tools");
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
// Store transports to handle incoming messages
const transports = new Map();
app.get("/sse", async (req, res) => {
    console.log("New SSE connection");
    const transport = new sse_js_1.SSEServerTransport("/messages", res);
    const server = new mcp_js_1.McpServer({
        name: "agent-tickets",
        version: "1.0.0",
    });
    (0, mcp_tools_1.registerTicketTools)(server);
    // Clean up on close
    transport.onclose = () => {
        console.log("SSE connection closed", transport.sessionId);
        transports.delete(transport.sessionId);
    };
    transports.set(transport.sessionId, transport);
    await server.connect(transport);
});
app.post("/messages", async (req, res) => {
    const sessionId = req.query.sessionId;
    const transport = transports.get(sessionId);
    if (!transport) {
        res.status(404).send("Session not found");
        return;
    }
    await transport.handlePostMessage(req, res);
});
// If running in standalone mode (e.g. Azure Container Apps), use the PORT env var.
// Otherwise (local dev with Next.js), use MCP_PORT or default to 3001.
const PORT = process.env.MCP_STANDALONE === 'true'
    ? (process.env.PORT || 8080)
    : (process.env.MCP_PORT || 3001);
app.listen(PORT, () => {
    console.log(`MCP SSE Server running on port ${PORT}`);
});
