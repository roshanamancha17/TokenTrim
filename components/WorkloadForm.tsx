"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/lib/catalog";
import { QUALITY_LABELS, TASK_LABELS, type Quality, type TaskType, type WorkloadLine } from "@/lib/types";
import { encodeReport } from "@/lib/codec";
import { workloadSchema } from "@/lib/schema";
import type { IntakeLine } from "@/lib/intake";

interface FormLine { modelId: string; requests: string; input: string; output: string; task: TaskType; quality: Quality; cachedPct: string; batchPct: string; inferred: string[] }
const blank = (): FormLine => ({ modelId: "openai/gpt-6.3-astra", requests: "", input: "", output: "", task: "chat", quality: "good_enough", cachedPct: "0", batchPct: "0", inferred: [] });
const KEY = "trimline.form.v1";

export default function WorkloadForm() {
  const router = useRouter();
  const [lines, setLines] = useState<FormLine[]>([blank()]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const p = JSON.parse(saved) as { lines?: FormLine[]; text?: string };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring persisted form state after hydration
        if (p.lines?.length) setLines(p.lines);
        if (p.text) setText(p.text);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ lines, text }));
  }, [lines, text, loaded]);

  const set = (i: number, patch: Partial<FormLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch, inferred: l.inferred.filter((f) => !(f in patch)) } : l)));

  async function extract() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
      const data = (await res.json()) as { ok: boolean; message?: string; lines?: IntakeLine[] };
      if (!data.ok || !data.lines) {
        setMsg(data.message ?? "AI intake failed. Fill the form by hand.");
      } else {
        setLines(
          data.lines.map((l) => ({
            modelId: l.modelId ?? "openai/gpt-6.3-astra",
            requests: l.requestsPerMonth?.toString() ?? "",
            input: l.inputTokens?.toString() ?? "",
            output: l.outputTokens?.toString() ?? "",
            task: l.task ?? "chat",
            quality: l.quality ?? "good_enough",
            cachedPct: String(Math.round((l.cachedShare ?? 0) * 100)),
            batchPct: String(Math.round((l.batchShare ?? 0) * 100)),
            inferred: [
              ...l.inferred,
              ...(["modelId", "requestsPerMonth", "inputTokens", "outputTokens", "task", "quality"] as const).filter((k) => l[k] === null),
            ],
          })),
        );
        setMsg("We filled in what we could. Fields marked “guessed” are estimates: please check every line before calculating.");
      }
    } catch {
      setMsg("Could not reach AI intake. Fill the form by hand.");
    }
    setBusy(false);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload: WorkloadLine[] = lines.map((l) => ({
      modelId: l.modelId,
      requestsPerMonth: Math.round(Number(l.requests)),
      inputTokens: Math.round(Number(l.input)),
      outputTokens: Math.round(Number(l.output)),
      task: l.task,
      quality: l.quality,
      cachedShare: Number(l.cachedPct) / 100,
      batchShare: Number(l.batchPct) / 100,
    }));
    const ok = workloadSchema.safeParse(payload);
    if (!ok.success) return setMsg("Please fill requests, input tokens and output tokens on every line (whole numbers above zero), and keep shares between 0 and 100.");
    router.push(`/r/${encodeReport(ok.data)}`);
  }

  const guessed = (l: FormLine, f: string) => l.inferred.includes(f);
  const providers = Array.from(new Set(MODELS.map((m) => m.provider)));

  return (
    <form onSubmit={submit} aria-label="LLM workload">
      <section className="card">
        <label htmlFor="desc">Describe your workload in plain English (optional)</label>
        <textarea id="desc" rows={3} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)} placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
        <p style={{ margin: "10px 0 0" }}>
          <button type="button" className="ghost" onClick={extract} disabled={busy || text.trim().length < 10}>{busy ? "Reading…" : "Fill the form from my description"}</button>
        </p>
        <p className="sub" style={{ fontSize: ".85rem" }}>The AI only fills the form. All costs are calculated by plain code. Your text is not stored.</p>
      </section>
      <div role="status" aria-live="polite">{msg && <p className="msg">{msg}</p>}</div>

      {lines.map((l, i) => (
        <fieldset key={i} className="card" style={{ border: "1px solid var(--line)" }}>
          <legend>Workload line {i + 1}</legend>
          <div className="grid">
            <div className={guessed(l, "modelId") ? "inferred" : ""}>
              <label htmlFor={`m${i}`}>Current model {guessed(l, "modelId") && <span className="tag">guessed</span>}</label>
              <select id={`m${i}`} value={l.modelId} onChange={(e) => set(i, { modelId: e.target.value })}>
                {providers.map((p) => (
                  <optgroup key={p} label={p}>
                    {MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            <Num id={`r${i}`} label="Requests per month" v={l.requests} g={guessed(l, "requestsPerMonth")} on={(v) => set(i, { requests: v })} />
            <Num id={`i${i}`} label="Avg input tokens / request" v={l.input} g={guessed(l, "inputTokens")} on={(v) => set(i, { input: v })} />
            <Num id={`o${i}`} label="Avg output tokens / request" v={l.output} g={guessed(l, "outputTokens")} on={(v) => set(i, { output: v })} />
            <div className={guessed(l, "task") ? "inferred" : ""}>
              <label htmlFor={`t${i}`}>Task {guessed(l, "task") && <span className="tag">guessed</span>}</label>
              <select id={`t${i}`} value={l.task} onChange={(e) => set(i, { task: e.target.value as TaskType })}>
                {Object.entries(TASK_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className={guessed(l, "quality") ? "inferred" : ""}>
              <label htmlFor={`q${i}`}>Quality requirement {guessed(l, "quality") && <span className="tag">guessed</span>}</label>
              <select id={`q${i}`} value={l.quality} onChange={(e) => set(i, { quality: e.target.value as Quality })}>
                {Object.entries(QUALITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <Num id={`c${i}`} label="% of input that is a repeated prefix" v={l.cachedPct} g={guessed(l, "cachedShare")} on={(v) => set(i, { cachedPct: v })} />
            <Num id={`b${i}`} label="% of requests that can wait 24h" v={l.batchPct} g={guessed(l, "batchShare")} on={(v) => set(i, { batchPct: v })} />
          </div>
          {lines.length > 1 && <p><button type="button" className="ghost" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>Remove this line</button></p>}
        </fieldset>
      ))}
      <p>
        {lines.length < 10 && <button type="button" className="ghost" onClick={() => setLines((ls) => [...ls, blank()])}>+ Add another workload line</button>}{" "}
        <button type="submit">Show my savings</button>
      </p>
    </form>
  );
}

function Num({ id, label, v, g, on }: { id: string; label: string; v: string; g: boolean; on: (v: string) => void }) {
  return (
    <div className={g ? "inferred" : ""}>
      <label htmlFor={id}>{label} {g && <span className="tag">guessed</span>}</label>
      <input id={id} inputMode="numeric" type="number" min={0} value={v} onChange={(e) => on(e.target.value)} />
    </div>
  );
}
