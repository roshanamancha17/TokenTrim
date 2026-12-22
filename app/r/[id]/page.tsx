import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { decodeReport } from "@/lib/codec";
import { analyse } from "@/lib/engine";
import { usd } from "@/lib/format";
import { TASK_LABELS } from "@/lib/types";
import LeverChart from "@/components/LeverChart";
import LeadForm from "@/components/LeadForm";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lines = decodeReport(id);
  if (!lines) return { title: "Report not found" };
  const r = analyse(lines);
  const title = r.savingsMonthly >= 50 ? `Could save ${usd(r.savingsAnnual)}/year on LLM costs` : "An already-efficient LLM setup";
  const description = `Current spend ${usd(r.currentMonthly)}/month, optimised ${usd(r.optimisedMonthly)}/month. Check your own bill with Trimline.`;
  return { title, description, openGraph: { title, description, type: "article" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function Report({ params }: Props) {
  const { id } = await params;
  const lines = decodeReport(id);
  if (!lines) notFound();
  const r = analyse(lines);
  const high = r.verdict === "high";
  const flat = r.verdict === "efficient" || r.verdict === "low";

  return (
    <>
      <p className="eyebrow"><Link href="/">&larr; Check another bill</Link></p>
      <h1 className="verdict">{flat ? <>Already <span className="hi">lean</span>.</> : <>You could keep <span className="hi">{usd(r.savingsAnnual)}</span> a year.</>}</h1>
      <section className="ba" aria-label="Headline numbers">
        <div className="stat"><div className="k">You pay now</div><div className="big"><s>{usd(r.currentMonthly)}</s><small> /mo</small></div></div>
        <div className="stat"><div className="k">After trimming</div><div className="big">{usd(r.optimisedMonthly)}<small> /mo</small></div></div>
        <div className="stat hl"><div className="k">Saved per year</div><div className="big">{usd(r.savingsAnnual)}</div></div>
      </section>

      {r.currentMonthly > 0 && r.savingsMonthly / r.currentMonthly > 0.8 && (
        <div className="card" role="note">
          <strong>That is a very large gap.</strong> It usually means a top-tier model is doing an easy job, but it can also mean the inputs are off. Compare &ldquo;You pay now&rdquo; with your actual invoice, and test the cheaper model on about 50 of your real prompts before trusting it.
        </div>
      )}
      {flat && (
        <div className="card">
          <p>We would rather be honest than invent savings: at {usd(r.savingsMonthly)} a month, the effort of switching is not worth it yet. Prices move often.</p>
          <p><a className="btn" href="#save">Tell me when prices drop for my stack</a></p>
        </div>
      )}
      {high && (
        <div className="callout">
          <h2>This is worth a call with Meterline</h2>
          <p>At this volume, committed capacity plus our routing gateway captures more than the self-serve levers below. The 20% committed discount alone is {usd(r.levers.committed)} a month.</p>
          <p><a className="btn" href="#save">Save report and book a call</a></p>
        </div>
      )}

      <h2>Where the savings come from</h2>
      <div className="card"><LeverChart levers={r.levers} /></div>
      <p className="sub" style={{ fontSize: ".85rem" }}>Order applied: model downgrade, then routing, then caching, then batch, then Meterline&rsquo;s flat 20% on what is left. Each step works on the cost the previous one left, so nothing is counted twice.</p>

      <h2>Before you trust this number</h2>
      <section className="card" aria-label="How to read this report">
        <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
          <li><strong>Check the starting point.</strong> &ldquo;You pay now&rdquo; should be close to your real invoice. If it is not, correct the token counts and recalculate.</li>
          <li><strong>Prices</strong> come from each provider&rsquo;s public pricing page, last checked 15 December 2026. Sources and dates: PRICING_SOURCES.md.</li>
          <li><strong>&ldquo;Good enough&rdquo;</strong> is a rule, not a test on your data: each model gets a quality tier per task type from its size class (MODEL_TIERS.md). Run your own prompts before switching.</li>
          <li><strong>Not included:</strong> engineering time, prompt rewrites and evaluation cost. Net savings will be lower.</li>
          <li><strong>Who we are:</strong> Meterline sells committed model capacity. The 20% line is Meterline&rsquo;s own offer, shown in gold, separate from the savings you can get on your own.</li>
          <li><strong>Your data:</strong> your numbers live only in this page&rsquo;s link. We keep your email only if you ask us to save the report.</li>
        </ul>
      </section>

      <h2>Line by line</h2>
      {r.lines.map((l, i) => (
        <section className="card" key={i} aria-label={`Line ${i + 1}`}>
          <h3 style={{ marginTop: 0 }}>{TASK_LABELS[l.line.task]}: {l.currentModel} <span aria-hidden>&rarr;</span> {l.recommendedModel}</h3>
          <p>{usd(l.currentMonthly)}/mo now &rarr; <strong>{usd(l.optimisedMonthly)}/mo</strong> (saves {usd(l.savingsMonthly)}). {l.reason}</p>
          {l.routedToModel && <p className="sub" style={{ fontSize: ".85rem" }}>Routing assumes {Math.round(l.routedShare * 100)}% of {TASK_LABELS[l.line.task].toLowerCase()} requests are easy enough for {l.routedToModel}; adjust after measuring your own traffic.</p>}
          <table>
            <caption className="hp">Top three options</caption>
            <thead><tr><th>Option</th><th>Optimised / mo</th><th>Tier</th><th>Trade-off</th></tr></thead>
            <tbody>
              {l.options.map((o) => (
                <tr key={o.modelId}>
                  <td>{o.name}{o.isCurrent ? " (current)" : ""}<br /><small>{o.provider}</small></td>
                  <td>{usd(o.optimisedMonthly)}</td>
                  <td>{o.tier}</td>
                  <td>{o.tradeoff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      <h2 id="save">{flat ? "Get a heads-up when prices drop" : "Save this report"}</h2>
      <div className="card"><LeadForm reportId={id} highSavings={high} /></div>
      <p className="sub" style={{ fontSize: ".85rem" }}>Share link: this page&rsquo;s URL contains only models and volumes, never your email or company.</p>
      <footer>Estimates from public list prices, tier 1 = frontier-grade, 3 = basic. Test on your own data before switching. Sources: PRICING_SOURCES.md, MODEL_TIERS.md.</footer>
    </>
  );
}
