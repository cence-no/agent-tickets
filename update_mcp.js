import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

async function main() {
  const transport = new SSEClientTransport(new URL("https://agent-tickets-service-42pkvgpgba-lz.a.run.app/sse"));
  const client = new Client({ name: "cli-client", version: "1.0.0" }, { capabilities: {} });
  
  await client.connect(transport);
  
  const ids = [80, 43, 79, 78, 44, 81];
  console.log("Moving tickets to SHAPED...");
  
  for (const id of ids) {
    try {
      const result = await client.callTool({
        name: "update_ticket",
        arguments: { id: id, refinementStatus: "SHAPED" }
      });
      console.log(`Successfully moved ticket #${id} to SHAPED`);
    } catch (e) {
      console.error(`Failed to update ticket #${id}:`, e.message);
    }
  }
  
  await transport.close();
}
main().catch(console.error);