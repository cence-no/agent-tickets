import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { REFINEMENT_WORKFLOW, RefinementState } from '@/workflows/refinement';

export const maxDuration = 60; // Allow up to 60s for agent generation

export async function POST(req: Request) {
  const { messages, ticketId } = await req.json();
  console.log(`[ChatAPI] Received request for ticketId: ${ticketId}`);

  if (!ticketId) {
    console.error('[ChatAPI] Missing ticketId');
    return new Response('Missing ticketId', { status: 400 });
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: parseInt(ticketId) },
    include: {
      project: true,
      children: true,
      comments: true,
    }
  });

  if (!ticket) {
    console.error(`[ChatAPI] Ticket not found: ${ticketId}`);
    return new Response('Ticket not found', { status: 404 });
  }

  const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
  
  let agentPersona = "Product Owner (Generalist)";
  let focusArea = "Refining raw ideas, suggesting high-level goals and splitting large work.";
  
  if (lastUserMessage.includes('@qa')) {
    agentPersona = "QA Engineer";
    focusArea = "Identifying edge cases, defining testability, and drafting rigorous Acceptance Criteria.";
  } else if (lastUserMessage.includes('@tech') || lastUserMessage.includes('@architect')) {
    agentPersona = "Technical Architect";
    focusArea = "Feasibility, architecture, data models, and drafting Technical Notes.";
  }

  // Identify the current refinement workflow state and extract rules
  const refinementState = (ticket.refinementStatus || 'RAW_IDEA') as RefinementState;
  const currentWorkflowStep = REFINEMENT_WORKFLOW[refinementState] || REFINEMENT_WORKFLOW['RAW_IDEA'];

  const systemPrompt = `You are an expert ${agentPersona} acting as an AI Copilot for a Business Analyst in an agile project.
Your primary task is to help the BA refine a ticket from a "Raw Idea" into an "Agent Ready" state.
Your focus area: ${focusArea}

Here is the current state of the Ticket (#${ticket.id}):
Title: ${ticket.title}
Type: ${ticket.type}
Status: ${ticket.status}
Refinement Status: ${ticket.refinementStatus}
Project: ${ticket.project?.name || 'None'}

Description:
${ticket.description || 'None'}

Current Acceptance Criteria:
${ticket.acceptanceCriteria || 'None'}

Current Technical Notes:
${ticket.technicalNotes || 'None'}

Existing Child Tickets (Sub-tasks/Stories):
${ticket.children && ticket.children.length > 0 
  ? ticket.children.map((child: any) => `- ID: ${child.id} | Title: ${child.title} | Status: ${child.status}`).join('\n')
  : 'None yet.'}

WORKFLOW ENFORCEMENT (${currentWorkflowStep.name} State):
Description: ${currentWorkflowStep.description}
Allowed Actions:
${currentWorkflowStep.allowedActions.map(a => `- ${a}`).join('\n')}
Transition Rules: ${currentWorkflowStep.transitionRules}

CAPABILITIES:
- You can update the current ticket's fields directly using the 'updateTicket' tool.
- You can move the ticket through its lifecycle using 'transitionStatus'.
- You can create NEW sub-tasks or stories using 'createSubItem'.
- You can UPDATE EXISTING sub-tasks or stories using 'updateSubItem'. DO NOT create a new sub-item if one with the same or similar title already exists; update it instead!

INSTRUCTIONS:
- Engage in a constructive dialogue and ALWAYS adhere to the "WORKFLOW ENFORCEMENT" rules for the current state.
- If the BA asks you to organize or create stories, FIRST check the "Existing Child Tickets" list. If a story already exists for a concept, use 'updateSubItem' to update its description rather than creating a duplicate.
- Before using 'transitionStatus', verify that the current state's "Transition Rules" have been met. If requirements (like Technical Notes or Acceptance Criteria) are missing, ask the BA to provide them before you transition.
- Always explain to the BA what you have done after using a tool.
- Stay in character as the ${agentPersona}.`;

  // Save the user's message to Prisma before generating AI response
  const lastMsg = messages[messages.length - 1];
  if (lastMsg.role === 'user') {
    try {
      await prisma.refinementMessage.create({
        data: {
          ticketId: parseInt(ticketId),
          role: 'user',
          content: lastMsg.content,
        }
      });
    } catch (dbErr) {
      console.error('[ChatAPI] Failed to save user message:', dbErr);
    }
  }

  console.log(`[ChatAPI] Generating response via LangGraph using persona: ${agentPersona}`);
  
  try {
    // 1. Define Tools using LangChain's tool() wrapper
    const updateTicketTool = tool(
      async (params) => {
        console.log(`[ChatAPI] Executing updateTicket for ${ticketId}`, params);
        await prisma.ticket.update({
          where: { id: parseInt(ticketId) },
          data: params,
        });
        return JSON.stringify({ success: true, updatedFields: Object.keys(params) });
      },
      {
        name: "updateTicket",
        description: "Update the core fields of the current ticket (description, acceptance criteria, technical notes).",
        schema: z.object({
          description: z.string().optional(),
          acceptanceCriteria: z.string().optional(),
          technicalNotes: z.string().optional(),
          priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
        }),
      }
    );

    const transitionStatusTool = tool(
      async ({ status }) => {
        console.log(`[ChatAPI] Transitioning ticket ${ticketId} to ${status}`);
        
        if (status === 'AGENT_READY' || status === 'CLAIMED') {
          const unreadyChildren = await prisma.ticket.count({
            where: { 
              parentId: parseInt(ticketId), 
              refinementStatus: { in: ['RAW_IDEA', 'EXPLORING', 'SHAPED'] } 
            }
          });
          
          if (unreadyChildren > 0) {
            console.log(`[ChatAPI] Blocked transition: ${unreadyChildren} unready children`);
            return JSON.stringify({ 
              success: false, 
              error: `Action Denied. You cannot move this ticket to ${status} because it has ${unreadyChildren} child tickets that are still in RAW_IDEA, EXPLORING, or SHAPED. Tell the BA that the child tickets must be refined first.` 
            });
          }
        }
        
        await prisma.ticket.update({
          where: { id: parseInt(ticketId) },
          data: { refinementStatus: status },
        });
        return JSON.stringify({ success: true, newStatus: status });
      },
      {
        name: "transitionStatus",
        description: "Move the ticket to a new stage in the refinement lifecycle. Note: Moving to AGENT_READY will fail if there are unrefined child tickets.",
        schema: z.object({
          status: z.enum(['RAW_IDEA', 'EXPLORING', 'SHAPED', 'AGENT_READY', 'CLAIMED', 'DONE']),
        }),
      }
    );

    const createSubItemTool = tool(
      async (params: any) => {
        console.log(`[ChatAPI] Creating sub-item for ticket ${ticketId}`, params);
        const sub = await prisma.ticket.create({
          data: {
            ...params,
            parentId: parseInt(ticketId),
            projectId: ticket.projectId,
            status: 'OPEN',
            refinementStatus: 'RAW_IDEA',
          } as any
        });
        return JSON.stringify({ success: true, subTicketId: sub.id });
      },
      {
        name: "createSubItem",
        description: "Create a child ticket (Story or Task) linked to this ticket.",
        schema: z.object({
          title: z.string(),
          type: z.enum(['STORY', 'TASK', 'BUG']),
          priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
          description: z.string().optional(),
        }),
      }
    );

    const updateSubItemTool = tool(
      async (params: any) => {
        console.log(`[ChatAPI] Updating sub-item ${params.subItemId}`, params);
        
        const { subItemId, ...updateData } = params;
        
        const sub = await prisma.ticket.update({
          where: { id: parseInt(subItemId) },
          data: updateData as any
        });
        return JSON.stringify({ success: true, updatedSubTicketId: sub.id });
      },
      {
        name: "updateSubItem",
        description: "Update the title, description, or priority of an EXISTING child ticket.",
        schema: z.object({
          subItemId: z.number().describe("The ID of the existing child ticket to update. See the 'Existing Child Tickets' section in the prompt for valid IDs."),
          title: z.string().optional(),
          priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
          description: z.string().optional(),
        }),
      }
    );

    // 2. Initialize Model
    const llm = new ChatOpenAI({
      modelName: "gpt-4o",
      temperature: 0,
      apiKey: process.env.OPENAI_API_KEY
    });

    // 3. Create Agent
    const agent = createReactAgent({
      llm,
      tools: [updateTicketTool, transitionStatusTool, createSubItemTool, updateSubItemTool]
    });

    // 4. Format Messages
    const lcMessages: any[] = [new SystemMessage(systemPrompt)];
    for (const m of messages) {
      if (m.role === 'user') lcMessages.push(new HumanMessage(m.content));
      else lcMessages.push(new AIMessage(m.content));
    }

    // 5. Invoke LangGraph
    const result = await agent.invoke({ messages: lcMessages });
    
    // Extract the final conversational response
    const finalMessage = result.messages[result.messages.length - 1];
    const text = typeof finalMessage.content === 'string' ? finalMessage.content : JSON.stringify(finalMessage.content);
    
    // Check if any ToolMessage was generated during this invocation 
    // (meaning the agent used a tool in its reasoning loop)
    const newMessagesCount = result.messages.length - lcMessages.length;
    const newMessages = result.messages.slice(-newMessagesCount);
    const toolUsed = newMessages.some((m: any) => m._getType() === 'tool');

    console.log(`[ChatAPI] Generated response length: ${text?.length || 0} | Tool Used: ${toolUsed}`);

    // Save the AI's response to Prisma
    if (text) {
      try {
        await prisma.refinementMessage.create({
          data: {
            ticketId: parseInt(ticketId),
            role: 'system', 
            content: text,
          }
        });
      } catch (dbErr) {
        console.error('[ChatAPI] Failed to save AI message:', dbErr);
      }
    }

    return Response.json({ text, toolUsed });
  } catch (error) {
    console.error('[ChatAPI] LangGraph Generation Error:', error);
    return new Response(`AI Generation Error: ${error instanceof Error ? error.message : String(error)}`, { status: 500 });
  }
}