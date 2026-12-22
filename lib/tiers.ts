import type { ModelInfo, Quality, SizeClass, TaskType } from "./types";

/**
 * Quality tier per task type: 1 = frontier-grade, 2 = strong, 3 = basic.
 * Lower is better. Judgment calls and sources: MODEL_TIERS.md.
 */
const TIER_TABLE: Record<TaskType, Record<SizeClass, number>> = {
  classification: { flagship: 1, mid: 1, small: 2 },
  summarisation: { flagship: 1, mid: 2, small: 2 },
  chat: { flagship: 1, mid: 2, small: 3 },
  rag: { flagship: 1, mid: 2, small: 3 },
  code: { flagship: 1, mid: 2, small: 3 },
  agentic: { flagship: 1, mid: 2, small: 3 },
};

export function tierFor(model: ModelInfo, task: TaskType): number {
  return TIER_TABLE[task][model.sizeClass];
}

/** Worst (highest-numbered) tier a user will accept for a task. */
export function maxTier(task: TaskType, quality: Quality): number {
  if (quality === "frontier") return 1;
  if (quality === "good_enough") return 2;
  // "cheapest that works": code and agentic work still need at least a strong model.
  return task === "code" || task === "agentic" ? 2 : 3;
}

/** Share of requests we assume are "easy" enough for a small model (see ARCHITECTURE.md). */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification: 0,
  summarisation: 0.3,
  chat: 0.4,
  rag: 0.3,
  code: 0.2,
  agentic: 0.1,
};

export const CACHE_HIT_RATE = 0.9;
export const COMMITTED_DISCOUNT = 0.2;
