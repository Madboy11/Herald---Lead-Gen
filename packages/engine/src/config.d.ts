import { z } from 'zod';
export declare const ConfigSchema: z.ZodObject<{
    placesApiKey: z.ZodString;
    llmApiKey: z.ZodString;
    llmProvider: z.ZodDefault<z.ZodEnum<{
        anthropic: "anthropic";
        gemini: "gemini";
        openai: "openai";
    }>>;
    supabaseUrl: z.ZodString;
    supabaseKey: z.ZodString;
    razorpayKeyId: z.ZodOptional<z.ZodString>;
    razorpayKeySecret: z.ZodOptional<z.ZodString>;
    serverPort: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export type Config = z.infer<typeof ConfigSchema>;
