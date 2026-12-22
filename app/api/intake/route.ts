import { NextResponse } from "next/server";
import { z } from "zod";
import { buildSystemPrompt, buildUserPrompt, MAX_INTAKE_CHARS, parseIntake } from "@/lib/intake";
import { clientIp, rateLimit, takeLlmBudget } from "@/lib/guard";

export const runtime = "nodejs";
const body = z.object({ text: z.string().min(10).max(MAX_INTAKE_CHARS) });

/** Every failure returns {ok:false, fallback:true, message}: the client then shows the manual form. */
function fallback(message: string, status = 200) {
  return NextResponse.json({ ok: false, fallback: true, message }, { status });
}

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fallback(`Please describe your workload in 10 to ${MAX_INTAKE_CHARS} characters, or fill the form by hand.`, 400);
  if (!rateLimit(`intake:${clientIp(req)}`, 6, 60 * 60 * 1000)) return fallback("Too many AI requests from your network this hour. The manual form works fine.", 429);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fallback("AI intake is switched off right now. Fill the form by hand.");
  if (!takeLlmBudget()) return fallback("AI intake hit today's usage limit. Fill the form by hand, or try tomorrow.");

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.INTAKE_MODEL ?? "claude-haiku-5-5",
        max_tokens: 1000,
        temperature: 0,
        system: buildSystemPrompt(),
        messages: [{ role: "user", content: buildUserPrompt(parsed.data.text) }],
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return fallback("The AI service had a problem. Fill the form by hand.");
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = data.content?.find((c) => c.type === "text")?.text ?? "";
    const result = parseIntake(text);
    if (!result.ok) return fallback("The AI answer did not look right, so we ignored it. Fill the form by hand.");
    return NextResponse.json({ ok: true, lines: result.lines });
  } catch {
    return fallback("The AI service timed out. Fill the form by hand.");
  }
}
