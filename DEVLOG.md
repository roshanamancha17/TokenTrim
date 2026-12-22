# Build log

> **You must write these entries yourself, from what you actually did each day.** The reviewers compare this file with `git log`, and honest entries score higher than padded ones. Claude Code produced the initial code in one session; do not describe that as six days of work. Use the exact format below for all 6 days.

## Day 1 — 2026-12-15
**Hours worked:** TODO (your own hours)
**Shipped today:** With Claude Code (AI): read the brief, checked provider pricing, built the Next.js app, cost engine, 17 tests, CI workflow and draft docs, plus an interview outreach kit.
**Learned:** TODO (your words)
**Stuck on:** No public serverless Llama price on Groq or Together; no commits made yet.
**Tomorrow:** TODO

## Day 2 — 2026-12-21
**Hours worked:** TODO (your own hours)
**Shipped today:** With Claude Code (AI): deployed to Vercel (https://trimline-seven.vercel.app).
**Learned:** A first deploy to Netlify sat behind a team login and returned 401 to visitors, so I moved to Vercel.
**Stuck on:** Customer conversations not yet held.
**Tomorrow:** TODO

> Add an entry for every other day of your six-day window from what you really did. A day with no work is "Hours worked: 0" plus the reason.

## Assumptions recorded (from the brief: "write it in BUILD_LOG.md and move on")
- Open-weight model: Llama has no public serverless price on Groq/Together on 2026-12-15, so Meta Muse models on Together are used (flagship + small only).
- Mistral "mid" = Mistral Small 4 (no Medium row on pricing page).
- DeepSeek priced at peak-hour rates (conservative).
- Gemini 3.8 Flash promo price expires 2026-12-31.
- Report ids encode the workload (stateless share links).
- Routing split per task is an assumption (see `lib/tiers.ts`, `ROUTING_EASY_SHARE`), cache hit rate 90%.
