import { describe, expect, it } from "vitest";
import { parseIntake, buildUserPrompt, MAX_INTAKE_CHARS } from "@/lib/intake";
import { decodeReport, encodeReport } from "@/lib/codec";
import { leadSchema, workloadSchema } from "@/lib/schema";

const valid = {
  lines: [
    { label: "Support bot", modelId: "openai/gpt-6.3-astra", requestsPerMonth: 40000, inputTokens: 1500, outputTokens: 300, task: "chat", quality: "good_enough", cachedShare: 0.5, batchShare: 0, inferred: ["cachedShare"] },
  ],
};

describe("LLM intake validation", () => {
  it("accepts well-formed output, including JSON wrapped in prose", () => {
    const r = parseIntake("Here you go:\n" + JSON.stringify(valid));
    expect(r.ok).toBe(true);
  });

  it("rejects output that is not JSON", () => {
    expect(parseIntake("I could not understand that").ok).toBe(false);
    expect(parseIntake("{not json}").ok).toBe(false);
  });

  it("rejects output that violates the schema (bad enum, out-of-range share)", () => {
    const bad = { lines: [{ ...valid.lines[0], task: "poetry" }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
    const bad2 = { lines: [{ ...valid.lines[0], cachedShare: 7 }] };
    expect(parseIntake(JSON.stringify(bad2)).ok).toBe(false);
  });

  it("nulls hallucinated model ids and non-positive numbers instead of trusting them", () => {
    const r = parseIntake(JSON.stringify({ lines: [{ ...valid.lines[0], modelId: "openai/gpt-9000", requestsPerMonth: -5 }] }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].modelId).toBeNull();
      expect(r.lines[0].requestsPerMonth).toBeNull();
    }
  });

  it("truncates user text to the maximum input length before it reaches the model", () => {
    const p = buildUserPrompt("x".repeat(MAX_INTAKE_CHARS * 3));
    expect(p.length).toBeLessThan(MAX_INTAKE_CHARS + 40);
  });
});

describe("input validation and share codec", () => {
  const line = { modelId: "openai/gpt-6.3-astra", requestsPerMonth: 10, inputTokens: 10, outputTokens: 10, task: "chat", quality: "cheapest", cachedShare: 0, batchShare: 0 } as const;

  it("round-trips a workload through the share URL id", () => {
    expect(decodeReport(encodeReport([line]))).toEqual([line]);
  });

  it("returns null for tampered or malicious ids", () => {
    expect(decodeReport("not-base64!!")).toBeNull();
    expect(decodeReport(Buffer.from(JSON.stringify([{ ...line, requestsPerMonth: -1 }])).toString("base64url"))).toBeNull();
    expect(workloadSchema.safeParse([{ ...line, modelId: "evil" }]).success).toBe(false);
  });

  it("rejects a lead with the honeypot filled or a bad email", () => {
    expect(leadSchema.safeParse({ email: "a@b.co", reportId: "x", website: "http://spam" }).success).toBe(false);
    expect(leadSchema.safeParse({ email: "nope", reportId: "x" }).success).toBe(false);
    expect(leadSchema.safeParse({ email: "a@b.co", reportId: "x" }).success).toBe(true);
  });
});
