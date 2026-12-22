/**
 * In-memory abuse protection. Fine for one instance; on serverless each instance has its own memory,
 * so the real guarantee is the hard daily cap plus the provider-side spend limit (see ARCHITECTURE.md).
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return true;
}

let capDay = "";
let capCount = 0;

/** Hard daily cap on LLM calls: 300 calls * ~$0.004 (Haiku-class, <=1.5k chars in, 1k tokens out) stays far under $5/day. */
export function takeLlmBudget(): boolean {
  const day = new Date().toISOString().slice(0, 10);
  if (day !== capDay) {
    capDay = day;
    capCount = 0;
  }
  const cap = Number(process.env.LLM_DAILY_CALL_CAP ?? 300);
  if (capCount >= cap) return false;
  capCount += 1;
  return true;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
