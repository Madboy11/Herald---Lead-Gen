import { z } from 'zod';

export const ConfigSchema = z.object({
  llmApiKey: z.string().min(1, "LLM API key is required"),
  llmProvider: z.enum(['anthropic', 'openai', 'gemini', 'openrouter']).default('anthropic'),
  razorpayKeyId: z.string().optional(),
  razorpayKeySecret: z.string().optional(),
  serverPort: z.number().default(4177),
});

export type Config = z.infer<typeof ConfigSchema>;
