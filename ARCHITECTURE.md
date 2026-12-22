# Architecture

## System diagram
```mermaid
flowchart LR
  U[Visitor] -->|plain English| F[Next.js form]
  F -->|POST /api/intake| I[Intake route]
  I -->|rate limit, daily cap, 1500 char max| G[Guard]
  I -->|JSON prompt| L[(LLM API)]
  L -->|raw JSON| V[zod validation]
  V -->|valid| F
  V -.->|invalid / timeout / cap hit| M[Manual form fallback]
  F -->|reviewed workload| C[encodeReport]
  C --> R["/r/[id] server page"]
  R --> E[Deterministic cost engine]
  E --> R
  R --> OG["/r/[id]/opengraph-image"]
  R -->|email| LD[POST /api/lead]
  LD --> DB[(Supabase leads)]
  LD --> EM[Resend email]
```

## Data flow: plain English to final report
1. User types a description (max 1500 chars). `/api/intake` checks per-IP limit (6/hour) and the global daily call cap, then calls the LLM with a schema-constrained prompt.
2. Output is parsed and validated by zod (`parseIntake`). Unknown model ids and non-positive numbers become `null`. Anything invalid returns `{fallback:true}` and the UI shows the manual form with a message.
3. The UI shows the extracted values editable, with guessed fields highlighted. Nothing is calculated yet.
4. On submit the workload is validated again (`workloadSchema`) and encoded into the URL: `/r/<base64url(JSON)>`.
5. The report page decodes and re-validates the id, runs `analyse()` (pure functions in `lib/engine.ts`) on the server, and renders. The same function feeds the OG image and email.
6. Optional: lead form posts to `/api/lead`, stored in Supabase and emailed via Resend.

## Why this stack
- **Next.js (App Router) + TypeScript:** server components compute the report without shipping the engine to the client; `opengraph-image.tsx` gives dynamic OG images with no extra service; API routes keep the LLM key server-side. Vercel deploy is one click.
- **Stateless share URLs:** the report id *is* the workload, so shared pages work with no database, never leak email or company (they are never in the URL), and cost nothing to serve. Trade-off: long URLs and no edit history.
- **Supabase REST + Resend via `fetch`:** no SDKs, small bundle, easy to swap.
- **Plain CSS:** a small design system with no dependency.

## Keeping LLM cost and latency bounded
- LLM used only for intake; all math is deterministic.
- Small model (`claude-haiku-5-5`), temperature 0, `max_tokens` 1000, input capped at 1500 chars, 12 s timeout.
- Per-IP limit 6/hour; hard global cap `LLM_DAILY_CALL_CAP` (default 300 calls ≈ well under $2/day at ~$0.004/call, so the $5/day ceiling holds). When the cap is hit the route returns the manual-form fallback; the site stays fully usable. Also set a hard monthly spend limit in the provider console as the real backstop.
- Known limitation: counters are in memory, so on serverless each instance counts separately. Worst case = instances × cap, which is why the provider-side limit matters. For production use Redis (below).

## At 10,000 reports a day
- Move rate limiting and the daily cap to Upstash Redis (atomic `INCR` with expiry) so they are global.
- Engine is pure CPU (~microseconds per line), so reports cost nothing; cache OG images at the CDN (already immutable per id).
- Queue lead emails (outbox table + worker) so a Resend outage cannot block saving.
- Cache LLM intake results by hash of the normalised text.
- Move pricing to a versioned table with a nightly price-check job and alerts when pages change.
- Add bot protection (Turnstile) on the lead form.
