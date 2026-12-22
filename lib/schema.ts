import { z } from "zod";
import { MODEL_BY_ID } from "./catalog";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

export const lineSchema = z.object({
  modelId: z.string().refine((id) => id in MODEL_BY_ID, "Unknown model"),
  requestsPerMonth: z.number().int().min(1).max(5_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(500_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
});

export const workloadSchema = z.array(lineSchema).min(1).max(10);

export const leadSchema = z.object({
  email: z.string().email().max(200),
  company: z.string().max(120).optional(),
  role: z.string().max(120).optional(),
  spendBand: z.string().max(40).optional(),
  reportId: z.string().min(1).max(4000),
  wantsCall: z.boolean().optional(),
  website: z.string().max(0).optional(), // honeypot: real users leave it empty
});
