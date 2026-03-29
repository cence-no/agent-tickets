import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const openai = createOpenAI({
  apiKey: "sk-dummy",
  fetch: async (url, options) => {
      console.log("PAYLOAD:", options.body);
      return {
          ok: false,
          status: 400,
          json: async () => ({error: {message: "dump"}})
      };
  }
});

async function main() {
  try {
    await generateText({
      model: openai('gpt-4o'),
      messages: [{ role: 'user', content: 'Update the ticket.' }],
      tools: {
        updateTicket: {
          type: 'function',
          description: 'Update the core fields.',
          parameters: {
            type: 'object',
            properties: {
              description: { type: 'string' }
            },
            required: ['description'],
            additionalProperties: false
          }
        }
      }
    });
  } catch (e) {
  }
}
main();
