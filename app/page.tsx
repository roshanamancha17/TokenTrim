import WorkloadForm from "@/components/WorkloadForm";
import { analyse } from "@/lib/engine";
import { usd } from "@/lib/format";
import type { WorkloadLine } from "@/lib/types";

const SAMPLE: { label: string; line: WorkloadLine }[] = [
  { label: "Support bot", line: { modelId: "openai/gpt-6.3-astra", requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 400, task: "chat", quality: "good_enough", cachedShare: 0.6, batchShare: 0 } },
  { label: "Ticket tagger", line: { modelId: "openai/gpt-6.3-astra", requestsPerMonth: 200000, inputTokens: 800, outputTokens: 50, task: "classification", quality: "cheapest", cachedShare: 0.3, batchShare: 1 } },
];

export default function Home() {
  const rep = analyse(SAMPLE.map((s) => s.line));
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Free · no login · 2 minutes</p>
          <h1>Your LLM bill has fat on it. <span className="cut">Trim</span> it.</h1>
          <p className="sub">Tell us what you run. We show the cheaper models that still do the job, the pricing levers you are missing, and exactly what each one saves, with sources.</p>
          <p><a className="btn" href="#form">Check my bill</a></p>
        </div>
        <aside className="receipt" aria-label="Example report">
          <span className="stamp">TRIMMED</span>
          <h4>Monthly API bill</h4>
          <div className="meta">sample workload, calculated by the same engine you will use</div>
          {rep.lines.map((l, i) => (
            <div className="li" key={i}>
              <span>{SAMPLE[i].label}<br />{l.currentModel} → {l.recommendedModel}</span>
              <s>{usd(l.currentMonthly)}</s>
              <b>{usd(l.optimisedMonthly)}</b>
            </div>
          ))}
          <div className="tot"><span>TOTAL / MONTH</span><span><s style={{ color: "var(--cut)" }}>{usd(rep.currentMonthly)}</s> {usd(rep.optimisedMonthly)}</span></div>
        </aside>
      </section>
      <h2 id="form">Your workload</h2>
      <WorkloadForm />
      <footer>Estimates use public list prices (PRICING_SOURCES.md). Always test a cheaper model on your own data before switching.</footer>
    </>
  );
}
