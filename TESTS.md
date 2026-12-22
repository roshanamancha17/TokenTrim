# Tests

Run: `npm test` (Vitest). 17 tests, all in `tests/`.

## `tests/engine.test.ts` — cost engine (9)
1. computes current monthly cost from per-token prices (hand-calculated $3,600)
2. never downgrades below the quality requirement; routing is off for "must stay frontier"
3. prices caching with the provider's real read/write rates
4. **does not double-count: lever amounts sum exactly to total savings**
5. **gives caching no credit on a model it just replaced** (caching saving < the old model's would-be saving)
6. batch discount applies only to the wait-able share and only where the provider offers batch
7. committed 20% discount is applied last, on the remaining spend
8. honest when already cheap: no invented savings, verdict "efficient"/"low"
9. flags high-savings workloads (> $1,000/month) and annual = 12 × monthly

## `tests/intake.test.ts` — LLM output and input validation (8)
1. accepts well-formed output, including JSON wrapped in prose
2. rejects non-JSON output
3. rejects schema violations (bad enum, out-of-range share)
4. nulls hallucinated model ids and non-positive numbers
5. truncates user text to the max input length
6. share-URL codec round-trips a workload
7. tampered or malicious ids decode to null
8. lead schema rejects a filled honeypot and bad emails

CI (`.github/workflows/ci.yml`) runs lint, type-check and tests on every push to main.
