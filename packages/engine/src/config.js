"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigSchema = void 0;
const zod_1 = require("zod");
exports.ConfigSchema = zod_1.z.object({
    placesApiKey: zod_1.z.string().min(1, "Places API key is required"),
    llmApiKey: zod_1.z.string().min(1, "LLM API key is required"),
    llmProvider: zod_1.z.enum(['anthropic', 'openai', 'gemini']).default('anthropic'),
    supabaseUrl: zod_1.z.string().url("Must be a valid URL").min(1, "Supabase URL is required"),
    supabaseKey: zod_1.z.string().min(1, "Supabase key is required"),
    razorpayKeyId: zod_1.z.string().optional(),
    razorpayKeySecret: zod_1.z.string().optional(),
    serverPort: zod_1.z.number().default(4177),
});
