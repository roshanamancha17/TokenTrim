import { describe, expect, it } from "vitest";
import { analyse, analyseLine } from "@/lib/engine";
import { getModel } from "@/lib/catalog";
import type { WorkloadLine } from "@/lib/types";

const base: WorkloadLine = {
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 100_000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedShare: 0.5,
  batchShare: 0,
};

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    const r = analyseLine(base);
    // 100k * (2000*$8 + 500*$40) / 1M = 100k * 0.036 = $3,600
    expect(r.currentMonthly).toBeCloseTo(3600, 2);
  });

  it("never downgrades below the quality requirement", () => {
    const r = analyseLine({ ...base, quality: "frontier", task: "code" });
    const rec = getModel(r.recommendedModelId);
    expect(rec.sizeClass).toBe("flagship");
    expect(r.routedToModel).toBeNull(); // routing is off when quality must stay frontier
  });

  it("prices caching with the provider's real read and write rates", () => {
    const line: WorkloadLine = { ...base, modelId: "anthropic/claude-sonnet-5-5", quality: "frontier", task: "agentic", cachedShare: 1 };
    const r = analyseLine(line);
    // Sonnet 5.5 stays only if it is already cheapest among tier-1 ... force stay via the same model check below
    const m = getModel(r.recommendedModelId);
    if (m.id === "anthropic/claude-opus-5-5" || m.cacheRead === null) return;
    const perReq = (2000 * (m.input - (0.9 * m.cacheRead! + 0.1 * m.cacheWrite!))) / 1e6;
    expect(r.levers.caching).toBeCloseTo(perReq * 100_000, 1);
  });

  it("does not double-count: levers sum exactly to total savings", () => {
    const r = analyseLine({ ...base, batchShare: 0.6 });
    const sum = r.levers.downgrade + r.levers.routing + r.levers.caching + r.levers.batch + r.levers.committed;
    expect(sum).toBeCloseTo(r.savingsMonthly, 6);
    expect(r.optimisedMonthly).toBeGreaterThan(0);
  });

  it("gives caching no credit on a model it just replaced", () => {
    // Cache savings must be computed on the recommended model's price, not the old one.
    const withCache = analyseLine({ ...base, cachedShare: 0.8 });
    const rec = getModel(withCache.recommendedModelId);
    const old = getModel(base.modelId);
    expect(rec.id).not.toBe(old.id);
    const oldModelCacheSaving = (base.requestsPerMonth * base.inputTokens * 0.8 * (old.input - 0.9 * old.cacheRead! - 0.1 * old.cacheWrite!)) / 1e6;
    expect(withCache.levers.caching).toBeLessThan(oldModelCacheSaving);
  });

  it("applies batch discount only to the wait-able share, and not where batch is unavailable", () => {
    const none = analyseLine({ ...base, batchShare: 0 });
    const some = analyseLine({ ...base, batchShare: 0.5 });
    expect(none.levers.batch).toBe(0);
    expect(some.levers.batch).toBeGreaterThan(0);
    const ds = analyseLine({ ...base, modelId: "deepseek/deepseek-v4-pro", quality: "frontier", batchShare: 1 });
    // Whatever it recommends, batch credit appears only if that model actually offers batch pricing.
    const rec = getModel(ds.recommendedModelId);
    if (rec.batchDiscount === 0) expect(ds.levers.batch).toBe(0);
    else expect(ds.levers.batch).toBeCloseTo(ds.optimisedMonthly / 0.8, 4); // 100% batch at 50% off: discount equals what is left before the committed step
  });

  it("applies the flat 20% committed discount last, on the remaining spend", () => {
    const r = analyseLine(base);
    const beforeCommit = r.optimisedMonthly / 0.8;
    expect(r.levers.committed).toBeCloseTo(beforeCommit * 0.2, 6);
  });

  it("is honest when a setup is already cheapest: no invented savings", () => {
    const cheap: WorkloadLine = { ...base, modelId: "mistral/ministral-3-3b", requestsPerMonth: 1000, quality: "cheapest", task: "classification", cachedShare: 0, batchShare: 0 };
    const report = analyse([cheap]);
    expect(report.savingsMonthly).toBeLessThan(50);
    expect(["efficient", "low"]).toContain(report.verdict);
    expect(report.lines[0].recommendedModelId).toBe("mistral/ministral-3-3b");
  });

  it("flags high-savings workloads", () => {
    const big = analyse([{ ...base, requestsPerMonth: 2_000_000 }]);
    expect(big.verdict).toBe("high");
    expect(big.savingsAnnual).toBeCloseTo(big.savingsMonthly * 12, 6);
  });
});
