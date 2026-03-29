import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { registerTicketTools } from "./lib/mcp-tools";
import cors from "cors";

const app = express();
app.use(cors());

// Store transports to handle incoming messages
const transports = new Map<string, SSEServerTransport>();

app.get("/sse", async (req, res) => {
  console.log("New SSE connection");
  const transport = new SSEServerTransport("/messages", res);
  const server = new McpServer({
    name: "agent-tickets",
    version: "1.0.0",
  });
  
  registerTicketTools(server);

  // Clean up on close
  transport.onclose = () => {
    console.log("SSE connection closed", transport.sessionId);
    transports.delete(transport.sessionId);
  };

  transports.set(transport.sessionId, transport);
  
  await server.connect(transport);
});

app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId as string;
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
