import { ImageResponse } from "next/og";
import { decodeReport } from "@/lib/codec";
import { analyse } from "@/lib/engine";
import { usd } from "@/lib/format";

export const alt = "LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lines = decodeReport(id);
  const r = lines ? analyse(lines) : null;
  const flat = !r || r.savingsMonthly < 50;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f3eee3", color: "#16130e", padding: 56, fontFamily: "serif", border: "14px solid #16130e" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, letterSpacing: 4 }}>
          <div style={{ display: "flex", background: "#16130e", color: "#f3eee3", padding: "4px 14px" }}>TRIMLINE</div>
          <div style={{ display: "flex" }}>LLM BILL CHECK</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, color: "#5d564a" }}>{flat ? "Verdict" : "You could keep"}</div>
          <div style={{ display: "flex", fontSize: flat ? 110 : 168, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>{flat ? "Already lean" : `${usd(r!.savingsAnnual)}/yr`}</div>
          {r && (
            <div style={{ display: "flex", fontSize: 40, marginTop: 18 }}>
              <div style={{ display: "flex", color: "#c9301b", textDecoration: "line-through" }}>{`${usd(r.currentMonthly)}/mo`}</div>
              <div style={{ display: "flex", margin: "0 18px" }}>to</div>
              <div style={{ display: "flex", background: "#e9b949", padding: "0 14px" }}>{`${usd(r.optimisedMonthly)}/mo`}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#5d564a" }}>Check your own LLM bill, free.</div>
      </div>
    ),
    size,
  );
}
