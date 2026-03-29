import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

const schema = z.object({
  description: z.string().describe("Pass an empty string if no change."),
  acceptanceCriteria: z.string().describe("Pass an empty string if no change."),
  technicalNotes: z.string().describe("Pass an empty string if no change."),
  priority: z.string().describe("Pass an empty string if no change."),
});

console.log(JSON.stringify(zodToJsonSchema(schema), null, 2));
