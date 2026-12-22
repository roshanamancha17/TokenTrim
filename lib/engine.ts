import { MODELS, getModel } from "./catalog";
import { CACHE_HIT_RATE, COMMITTED_DISCOUNT, ROUTING_EASY_SHARE, maxTier, tierFor } from "./tiers";
import type { LeverKey, LineOption, LineResult, ModelInfo, ReportResult, WorkloadLine } from "./types";

const M = 1_000_000;

/** Cost of one request at list price with no levers. */
function requestCost(model: ModelInfo, inTok: number, outTok: number): number {
  return (inTok * model.input + outTok * model.output) / M;
}

/** Per-request saving from caching the repeated prefix (>= 0). */
function cacheSavingPerRequest(model: ModelInfo, inTok: number, cachedShare: number): number {
  if (model.cacheRead === null || model.cacheWrite === null) return 0;
  const cachedTok = inTok * cachedShare;
  const effective = CACHE_HIT_RATE * model.cacheRead + (1 - CACHE_HIT_RATE) * model.cacheWrite;
  return Math.max(0, (cachedTok * (model.input - effective)) / M);
}

interface Pipeline {
  model: ModelInfo;
  routedTo: ModelInfo | null;
  routedShare: number;
  levers: Record<LeverKey, number>;
  total: number;
}

/**
 * Lever order (each lever works on the cost left by the previous ones, so nothing is counted twice):
 *  1. downgrade  - swap the model; caching/batch on a replaced model would be fake savings
 *  2. routing    - send an easy share to the cheapest small model
 *  3. caching    - on the models that actually remain
 *  4. batch      - discount on whatever cost is left for the wait-able share
 *  5. committed  - Meterline's flat discount on the remainder
 */
function runPipeline(line: WorkloadLine, current: ModelInfo, target: ModelInfo, routeTarget: ModelInfo | null): Pipeline {
  const n = line.requestsPerMonth;
  const base = n * requestCost(current, line.inputTokens, line.outputTokens);
  const targetCost = n * requestCost(target, line.inputTokens, line.outputTokens);
  const downgrade = base - targetCost;

  let routedShare = 0;
  let routed: ModelInfo | null = null;
  if (line.quality !== "frontier" && routeTarget && routeTarget.id !== target.id) {
    const easy = ROUTING_EASY_SHARE[line.task];
    const perReqSaving = requestCost(target, line.inputTokens, line.outputTokens) - requestCost(routeTarget, line.inputTokens, line.outputTokens);
    if (easy > 0 && perReqSaving > 0) {
      routedShare = easy;
      routed = routeTarget;
    }
  }
  const routing = routed ? n * routedShare * (requestCost(target, line.inputTokens, line.outputTokens) - requestCost(routed, line.inputTokens, line.outputTokens)) : 0;

  const hardShare = 1 - routedShare;
  const caching =
    n * hardShare * cacheSavingPerRequest(target, line.inputTokens, line.cachedShare) +
    (routed ? n * routedShare * cacheSavingPerRequest(routed, line.inputTokens, line.cachedShare) : 0);

  const afterCache = targetCost - routing - caching;
  const batchDiscount = Math.min(target.batchDiscount, routed ? routed.batchDiscount : target.batchDiscount);
  const batch = afterCache * line.batchShare * batchDiscount;

  const afterBatch = afterCache - batch;
  const committed = afterBatch * COMMITTED_DISCOUNT;

  const levers: Record<LeverKey, number> = { downgrade, routing, caching, batch, committed };
  return { model: target, routedTo: routed, routedShare, levers, total: base - (downgrade + routing + caching + batch + committed) };
}

/** Cheapest model in the catalog that is acceptable for "easy" requests of this task. */
function cheapestEasyModel(line: WorkloadLine): ModelInfo {
  return [...MODELS].sort((a, b) => requestCost(a, line.inputTokens, line.outputTokens) - requestCost(b, line.inputTokens, line.outputTokens))[0];
}

function tradeoff(opt: ModelInfo, current: ModelInfo, tier: number): string {
  if (opt.id === current.id) return "No migration work; keeps your current behaviour.";
  const parts: string[] = [];
  if (opt.provider !== current.provider) parts.push("new provider: new SDK, prompt re-tests, data terms to review");
  else parts.push("same provider: swap the model name and re-run your evals");
  if (tier >= 3) parts.push("basic tier for this task, so expect weaker answers on hard cases");
  else if (tier === 2) parts.push("strong tier, but may trail frontier models on the hardest inputs");
  if (opt.note) parts.push(opt.note.toLowerCase());
  return parts.join("; ") + ".";
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const allowed = maxTier(line.task, line.quality);
  const route = cheapestEasyModel(line);

  const candidates = MODELS.filter((m) => m.id === current.id || tierFor(m, line.task) <= allowed);
  const scored = candidates.map((m) => ({ m, p: runPipeline(line, current, m, route), tier: tierFor(m, line.task) }));
  scored.sort((a, b) => a.p.total - b.p.total || (a.m.id === current.id ? -1 : 1));

  // Prefer staying put unless a switch saves a meaningful amount (>3% of current spend).
  const currentCost = line.requestsPerMonth * requestCost(current, line.inputTokens, line.outputTokens);
  const stay = scored.find((s) => s.m.id === current.id)!;
  let best = scored[0];
  if (best.m.id !== current.id && stay.p.total - best.p.total < currentCost * 0.03) best = stay;

  const options: LineOption[] = [best, ...scored.filter((s) => s !== best)].slice(0, 3).map((s) => ({
    modelId: s.m.id,
    name: s.m.name,
    provider: s.m.provider,
    tier: s.tier,
    optimisedMonthly: s.p.total,
    isCurrent: s.m.id === current.id,
    tradeoff: tradeoff(s.m, current, s.tier),
  }));

  const p = best.p;
  const savings = currentCost - p.total;
  return {
    line,
    currentModel: current.name,
    currentMonthly: currentCost,
    recommendedModelId: best.m.id,
    recommendedModel: best.m.name,
    routedToModel: p.routedTo?.name ?? null,
    routedShare: p.routedShare,
    levers: p.levers,
    optimisedMonthly: p.total,
    savingsMonthly: savings,
    reason: buildReason(line, current, best.m, p, savings),
    options,
  };
}

function buildReason(line: WorkloadLine, current: ModelInfo, target: ModelInfo, p: Pipeline, savings: number): string {
  if (savings < 1) return "Already close to the cheapest setup that meets your quality bar.";
  const bits: string[] = [];
  if (target.id !== current.id) bits.push(`move to ${target.name}`);
  if (p.routedTo) bits.push(`route ${Math.round(p.routedShare * 100)}% of easy requests to ${p.routedTo.name}`);
  if (p.levers.caching > 0.5) bits.push("cache the repeated prefix");
  if (p.levers.batch > 0.5) bits.push("batch the requests that can wait");
  if (bits.length === 0) bits.push("take Meterline's committed-capacity discount");
  const s = bits.join(", ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

export function analyse(lines: WorkloadLine[]): ReportResult {
  const results = lines.map(analyseLine);
  const levers: Record<LeverKey, number> = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  let current = 0;
  let optimised = 0;
  for (const r of results) {
    current += r.currentMonthly;
    optimised += r.optimisedMonthly;
    (Object.keys(levers) as LeverKey[]).forEach((k) => (levers[k] += r.levers[k]));
  }
  const savings = current - optimised;
  const pct = current > 0 ? savings / current : 0;
  const verdict: ReportResult["verdict"] =
    savings >= 1000 ? "high" : savings < 50 ? (pct < 0.05 ? "efficient" : "low") : "moderate";
  return { lines: results, currentMonthly: current, optimisedMonthly: optimised, savingsMonthly: savings, savingsAnnual: savings * 12, levers, verdict };
}
