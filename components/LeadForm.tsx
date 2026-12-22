"use client";
import { useState } from "react";

export default function LeadForm({ reportId, highSavings }: { reportId: string; highSavings: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: f.get("email"),
        company: f.get("company") || undefined,
        role: f.get("role") || undefined,
        spendBand: f.get("spend") || undefined,
        wantsCall: f.get("call") === "on",
        website: f.get("website") || undefined,
        reportId,
      }),
    }).catch(() => null);
    const data = res ? ((await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null) : null;
    if (data?.ok) setState("done");
    else {
      setErr(data?.message ?? "Something went wrong. Try again.");
      setState("error");
    }
  }

  if (state === "done") return <p role="status">Saved. Check your inbox for the link{highSavings ? "; we will reach out to book your call" : ""}.</p>;
  return (
    <form onSubmit={submit} aria-label="Save this report">
      <div className="grid">
        <div><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div><label htmlFor="company">Company (optional)</label><input id="company" name="company" autoComplete="organization" /></div>
        <div><label htmlFor="role">Role (optional)</label><input id="role" name="role" /></div>
        <div>
          <label htmlFor="spend">Monthly LLM spend (optional)</label>
          <select id="spend" name="spend" defaultValue=""><option value="">Prefer not to say</option><option>&lt; $500</option><option>$500 - $5k</option><option>$5k - $25k</option><option>$25k+</option></select>
        </div>
      </div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {highSavings && <p><label style={{ display: "inline" }}><input type="checkbox" name="call" style={{ width: "auto" }} /> Yes, I want a call with Meterline about capturing this</label></p>}
      <p><button type="submit" disabled={state === "busy"}>{state === "busy" ? "Saving…" : "Email me this report"}</button></p>
      <div role="alert">{state === "error" && <p className="msg">{err}</p>}</div>
    </form>
  );
}
