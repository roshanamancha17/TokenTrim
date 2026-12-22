export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";
export type SizeClass = "flagship" | "mid" | "small";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export interface ModelInfo {
  id: string;
  provider: string;
  name: string;
  sizeClass: SizeClass;
  /** USD per 1M tokens, standard tier */
  input: number;
  output: number;
  /** USD per 1M cached input tokens on a cache hit; null = no caching offered */
  cacheRead: number | null;
  /** USD per 1M tokens to write the cache; equals `input` where the provider does not charge extra */
  cacheWrite: number | null;
  /** Fraction off for batch/async processing (0 = no batch offered) */
  batchDiscount: number;
  note?: string;
}

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0..1 share of input tokens that is a repeated prefix */
  cachedShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchShare: number;
}

export type LeverKey = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LineOption {
  modelId: string;
  name: string;
  provider: string;
  tier: number;
  optimisedMonthly: number;
  isCurrent: boolean;
  tradeoff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: string;
  currentMonthly: number;
  recommendedModelId: string;
  recommendedModel: string;
  routedToModel: string | null;
  routedShare: number;
  levers: Record<LeverKey, number>;
  optimisedMonthly: number;
  savingsMonthly: number;
  reason: string;
  options: LineOption[];
}

export interface ReportResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  savingsMonthly: number;
  savingsAnnual: number;
  levers: Record<LeverKey, number>;
  verdict: "high" | "moderate" | "low" | "efficient";
}
