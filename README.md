# Trimline: free LLM cost optimizer, by Meterline

Trimline lets an engineer or founder describe an LLM workload (in plain English or a form), then shows what they spend today, which cheaper models fit their quality bar, and how much prompt caching, batch pricing, routing and Meterline's committed capacity would save, with a shareable report link and an auto-generated social image. It is for teams whose API bill is growing and who have no time to compare models.

- **Live:** https://trimline-seven.vercel.app
- **Demo video:** TODO
- **Screenshots:** TODO (add 3+: home form with AI-guessed fields, results page, share card)

## Quick start
```bash
npm install
cp .env.example .env.local   # fill what you have; everything is optional
npm run dev                  # http://localhost:3000
npm test && npm run lint && npm run typecheck
```
Deploy: hosted on Vercel (any Next.js host works). Add the env vars, then run `supabase/schema.sql` in your Supabase project.

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | AI intake. Without it the form works manually. |
| `INTAKE_MODEL` | Intake model (default `claude-haiku-5-5`) |
| `LLM_DAILY_CALL_CAP` | Hard daily cap on intake calls (default 300) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Lead storage (server only) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report email |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs in emails and OG tags |

## Decisions
1. **LLM only for intake.** Cost math is deterministic so every number is auditable and testable.
2. **Stateless share URLs** (workload encoded in the id) over database-stored reports: zero infra to view a report, privacy by construction; costs longer URLs.
3. **Lever order: downgrade → routing → caching → batch → committed**, each applied to what the previous lever left, so savings never overlap.
4. **Honest verdicts:** under $50/month savings we say so and offer a price-drop signup instead of manufacturing a number.
5. **In-memory abuse limits** accepted for the MVP with a hard daily cap that fails safe to the manual form; Redis is the 10k/day upgrade.
6. **Gap:** no mid-tier open-weight model, because no Llama model has a public serverless price (see PRICING_SOURCES.md).

## Docs
ARCHITECTURE · DEVLOG · RETRO · TESTS · PRICING_SOURCES · MODEL_TIERS · PROMPTS · GTM · UNIT_ECONOMICS · CUSTOMER_CONVERSATIONS · USER_INTERVIEWS · LANDING_COPY · METRICS
