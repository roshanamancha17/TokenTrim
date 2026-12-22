import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/schema";
import { decodeReport } from "@/lib/codec";
import { analyse } from "@/lib/engine";
import { clientIp, rateLimit } from "@/lib/guard";

export const runtime = "nodejs";
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function POST(req: Request) {
  if (!rateLimit(`lead:${clientIp(req)}`, 5, 60 * 60 * 1000)) return NextResponse.json({ ok: false, message: "Too many requests. Try again later." }, { status: 429 });
  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, message: "Please check your email address." }, { status: 400 });
  const lead = parsed.data;
  const lines = decodeReport(lead.reportId);
  if (!lines) return NextResponse.json({ ok: false, message: "Report not found." }, { status: 400 });
  const savings = analyse(lines).savingsMonthly;
  const url = `${site()}/r/${lead.reportId}`;

  let stored = false;
  const { SUPABASE_URL, SUPABASE_SERVICE_KEY, RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (SUPABASE_URL && SUPABASE_SERVICE_KEY) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, "content-type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email: lead.email, company: lead.company ?? null, role: lead.role ?? null, spend_band: lead.spendBand ?? null, report_id: lead.reportId, monthly_savings: Math.round(savings), wants_call: lead.wantsCall ?? false }),
    }).catch(() => null);
    stored = !!r?.ok;
  }

  let emailed = false;
  if (RESEND_API_KEY && EMAIL_FROM) {
    const money = `$${Math.round(savings).toLocaleString("en-US")}`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: lead.email,
        subject: `Your Trimline report: ${money}/month potential savings`,
        text: `Your saved LLM cost report is here:\n${url}\n\nPotential savings: ${money} per month.\nThese are estimates from public list prices. Verify with your own evals before switching models.`,
      }),
    }).catch(() => null);
    emailed = !!r?.ok;
  }
  return NextResponse.json({ ok: true, stored, emailed });
}
