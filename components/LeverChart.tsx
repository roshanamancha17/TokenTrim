import { usd } from "@/lib/format";
import type { LeverKey } from "@/lib/types";

const NAMES: Record<LeverKey, string> = { downgrade: "Model downgrade", routing: "Routing", caching: "Prompt caching", batch: "Batch pricing", committed: "Meterline committed (20%)" };

export default function LeverChart({ levers }: { levers: Record<LeverKey, number> }) {
  const keys = Object.keys(NAMES) as LeverKey[];
  const max = Math.max(...keys.map((k) => levers[k]), 1);
  return (
    <figure style={{ margin: 0 }} aria-label="Monthly savings by lever">
      {keys.map((k) => (
        <div className="row" key={k}>
          <span>{NAMES[k]}</span>
          <div className={k === "committed" ? "bar m" : "bar"} style={{ width: `${(levers[k] / max) * 100}%` }} role="img" aria-label={`${NAMES[k]}: ${usd(levers[k])} per month`} />
          <strong>{usd(levers[k])}</strong>
        </div>
      ))}
    </figure>
  );
}
