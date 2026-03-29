import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const updateTicketTool = tool(
  async (params) => {
    console.log("TOOL EXECUTED:", params);
    return JSON.stringify({ success: true, updatedFields: Object.keys(params) });
  },
  {
    name: "updateTicket",
    description: "Update the core fields of the current ticket.",
    schema: z.object({
      description: z.string().optional(),
      acceptanceCriteria: z.string().optional(),
      technicalNotes: z.string().optional(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    }),
  }
);

async function main() {
  const llm = new ChatOpenAI({
    modelName: "gpt-4o",
    temperature: 0,
    apiKey: process.env.OPENAI_API_KEY
  });

  const agent = createReactAgent({
    llm,
    tools: [updateTicketTool],
  });

  const result = await agent.invoke({
    messages: [
      new SystemMessage("You are a helpful assistant. Use the updateTicket tool to update the ticket's description."),
      new HumanMessage("Set the description to 'Test description'.")
    ],
  });

  console.log("FINAL MESSAGE:", result.messages[result.messages.length - 1].content);
}

main().catch(console.error);
