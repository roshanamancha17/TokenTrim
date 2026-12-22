import type { ModelInfo } from "./types";

/**
 * Prices are USD per 1M tokens. Every figure traces to PRICING_SOURCES.md
 * (checked 2026-12-15). Keep the two files in sync.
 */
export const MODELS: ModelInfo[] = [
  // OpenAI
  { id: "openai/gpt-6.3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", sizeClass: "flagship", input: 8, output: 40, cacheRead: 0.4, cacheWrite: 8, batchDiscount: 0.5 },
  { id: "openai/gpt-6.2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", sizeClass: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2, batchDiscount: 0.5 },
  { id: "openai/gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", sizeClass: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.1, batchDiscount: 0.5 },
  // Anthropic
  { id: "anthropic/claude-opus-5-5", provider: "Anthropic", name: "Claude Opus 5.5", sizeClass: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batchDiscount: 0.5 },
  { id: "anthropic/claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", sizeClass: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 },
  { id: "anthropic/claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", sizeClass: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchDiscount: 0.5, note: "Prompts up to 100k tokens" },
  // Google
  { id: "google/gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon", sizeClass: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 4, batchDiscount: 0.5 },
  { id: "google/gemini-3.8-flash", provider: "Google", name: "Gemini 3.8 Flash", sizeClass: "mid", input: 0.75, output: 3.75, cacheRead: 0.075, cacheWrite: 0.75, batchDiscount: 0.5, note: "Promo price to 2026-12-31; doubles from 2027-01-01" },
  { id: "google/gemini-3.5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", sizeClass: "small", input: 0.3, output: 2.5, cacheRead: 0.03, cacheWrite: 0.3, batchDiscount: 0.5 },
  // Mistral
  { id: "mistral/mistral-large-4", provider: "Mistral", name: "Mistral Large 4", sizeClass: "flagship", input: 0.7, output: 2.1, cacheRead: 0.07, cacheWrite: 0.7, batchDiscount: 0.5 },
  { id: "mistral/mistral-small-4", provider: "Mistral", name: "Mistral Small 4", sizeClass: "mid", input: 0.15, output: 0.6, cacheRead: null, cacheWrite: null, batchDiscount: 0.5 },
  { id: "mistral/ministral-3-3b", provider: "Mistral", name: "Ministral 3 (3B)", sizeClass: "small", input: 0.1, output: 0.1, cacheRead: null, cacheWrite: null, batchDiscount: 0.5 },
  // DeepSeek (peak-hour rates, the conservative case)
  { id: "deepseek/deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", sizeClass: "flagship", input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: 1.32, batchDiscount: 0, note: "Peak-hour price; off-peak is half" },
  { id: "deepseek/deepseek-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", sizeClass: "small", input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: 0.3, batchDiscount: 0, note: "Peak-hour price; off-peak is half" },
  // Open-weight, hosted on Together AI
  { id: "together/muse-spark-open", provider: "Together (open-weight Meta Muse)", name: "Muse Spark Open 816B", sizeClass: "flagship", input: 1.25, output: 4.25, cacheRead: 0.15, cacheWrite: 1.25, batchDiscount: 0 },
  { id: "together/muse-glimmer-30b", provider: "Together (open-weight Meta Muse)", name: "Muse Glimmer 30B", sizeClass: "small", input: 0.35, output: 1.5, cacheRead: 0.04, cacheWrite: 0.35, batchDiscount: 0 },
];

export const MODEL_BY_ID: Record<string, ModelInfo> = Object.fromEntries(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelInfo {
  const m = MODEL_BY_ID[id];
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}
