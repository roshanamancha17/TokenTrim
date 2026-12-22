import type { WorkloadLine } from "./types";
import { workloadSchema } from "./schema";

/** Report ids are the workload itself, encoded: stateless share links, no database needed to view a report. */
function toB64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeReport(lines: WorkloadLine[]): string {
  return toB64Url(JSON.stringify(lines));
}

/** Returns null for anything malformed or out of bounds. */
export function decodeReport(id: string): WorkloadLine[] | null {
  try {
    if (id.length > 4000) return null;
    const parsed = workloadSchema.safeParse(JSON.parse(fromB64Url(id)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
