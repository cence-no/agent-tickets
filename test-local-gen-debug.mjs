import { generateText, tool } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const model = openai('gpt-4o');
const originalDoGenerate = model.doGenerate.bind(model);
model.doGenerate = async (options) => {
    console.log(JSON.stringify(options.mode, null, 2));
    return originalDoGenerate(options);
};

async function main() {
  try {
    const { text } = await generateText({
      model,
      messages: [{ role: 'user', content: 'Update the ticket please.' }],
      tools: {
        updateTicket: tool({
          description: 'Update the core fields of the current ticket (description, acceptance criteria, technical notes). You MUST provide all parameters. Pass an empty string for fields you are not changing.',
          parameters: z.object({
            description: z.string().describe("Pass an empty string if no change."),
          }),
        })
      }
    });
  } catch (e) {
  }
}
main();
