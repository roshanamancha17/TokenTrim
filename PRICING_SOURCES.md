# Pricing sources

All prices are USD per 1M tokens, standard tier, checked 2026-12-15 by fetching the official page. Pages were read by an automated fetcher that sometimes summarised long tables, so **spot-check each line against the URL before submitting**. Items marked ⚠ need your manual check.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (redirect target of platform.openai.com/docs/pricing) — checked 2026-12-15. Short-context (<=272K) rates.
- GPT-6.3 Astra: input $8.00 / cached $0.40 / output $40.00 (batch $4 / $0.20 / $20)
- GPT-6.2 Sol: input $2.00 / cached $0.10 / output $10.00 (batch $1 / $0.05 / $5)
- GPT-6 Luna: input $0.10 / cached $0.01 / output $0.50 (batch $0.05 / $0.005 / $0.25)
- Batch discount is 50% (computed from the listed batch rates). OpenAI charges no cache-write fee, so the engine uses write = input price.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15.
- Claude Opus 5.5: input $4 / output $20 / 5-min cache write $5 / cache read $0.20
- Claude Sonnet 5.5: input $2 / output $10 / cache write $2.50 / cache read $0.10
- Claude Haiku 5.5 (prompts up to 100k tokens): input $0.10 / output $0.50 / cache write $0.125 / cache read $0.01
- Batch API: 50% off input and output; stacks with caching multipliers.
- ⚠ The page lists display names only; API ids in `lib/catalog.ts` are slugified display names.

## Google (Gemini)
Source: https://aistudio.google.com/docs/pricing (redirect from ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-15.
- Gemini 4 Carbon: input $4.00 / output $20.00 / caching read $0.20
- Gemini 3.8 Flash: input $0.75 / output $3.75 / caching $0.075 **through 2026-12-31**; $1.50 / $7.50 / $0.15 from 2027-01-01 ⚠ (update the catalog on 2027-01-01)
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 / caching $0.03
- Batch API: 50% reduction. Implicit caching has no write fee in the engine (page says Gemini 4 cache writes cost 1.25x from 2027-01-12 ⚠).

## Mistral
Source: https://docs.mistral.ai/inference/pricing — checked 2026-12-15.
- Mistral Large 4: input $0.7 / cached $0.07 / output $2.1
- Mistral Small 4: input $0.15 / output $0.6 (no cached price listed)
- Ministral 3 (3B): input $0.1 / output $0.1
- Batch: "reduces the price by 50%" (mistral.ai/pricing FAQ). ⚠ Per-model batch column was unreadable by the fetcher.
- Judgment: no "Mistral Medium" row exists on the page, so Mistral Small 4 stands in as the mid-tier.

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15. Peak-hour rates used (conservative; off-peak is half).
- DeepSeek V4 Pro: cache-hit $0.044 / cache-miss $1.32 / output $3.96
- DeepSeek V4.1 Flash (`deepseek-flash`): cache-hit $0.006 / cache-miss $0.30 / output $1.20
- No batch discount. ⚠ Column layout was inferred from text order.

## Open-weight on a hosted provider (Together AI)
Source: https://www.together.ai/pricing and https://docs.together.ai/docs/serverless-models — checked 2026-12-15.
- Muse Spark Open 816B (Meta, open weights): input $1.25 / cached $0.15 / output $4.25
- Muse Glimmer 30B (Meta, open weights): input $0.35 / cached $0.04 / output $1.50
- No batch discount listed.
- ⚠ Llama models are no longer listed with serverless prices on Together, and Groq shows "ContactSales" for Llama 3.x (https://console.groq.com/docs/models). No mid-tier open-weight model is offered by the catalog; this is a known gap against the brief, documented in README "Decisions".

## Meterline discount
Flat 20% off list price: assumption stated in the assignment brief, not a published price.
