# Model tiers

Tier 1 = frontier-grade, 2 = strong, 3 = basic. Lower is better for the task. Encoded in `lib/tiers.ts`.

| Task | Flagship | Mid | Small |
|---|---|---|---|
| Classification / extraction | 1 | 1 | 2 |
| Summarisation | 1 | 2 | 2 |
| Chat | 1 | 2 | 3 |
| RAG / Q&A | 1 | 2 | 3 |
| Code generation | 1 | 2 | 3 |
| Agentic / multi-step | 1 | 2 | 3 |

Quality requirement → worst acceptable tier: "must stay frontier" = 1; "good enough" = 2; "cheapest that works" = 3, except code and agentic where the floor is 2.

## Evidence
Tiers are assigned by **size class within each provider's own lineup**, because each provider documents its own ladder:
- Providers' own model-selection guidance (flagship for hardest reasoning/agentic, small for high-volume classification, extraction and simple tasks): Anthropic https://platform.claude.com/docs/en/about-claude/pricing and models overview; OpenAI https://developers.openai.com/api/docs/pricing; Gemini https://aistudio.google.com/docs/pricing (Flash-Lite described as "optimized for high-volume agentic tasks, translation, and simple data processing").
- Cross-provider ordering sanity checks: Artificial Analysis https://artificialanalysis.ai/leaderboards/models, LMArena https://lmarena.ai/leaderboard, SWE-bench https://www.swebench.com (code/agentic).

## Where judgment was used (be upfront in your submission)
1. Small models are tier 2 on classification/summarisation: small models are routinely sufficient for narrow, well-specified tasks, but the sizing is a judgment, not a measured score.
2. Mid-tier models are tier 1 on classification only.
3. All flagships are tier 1 for every task, including cheap ones (Mistral Large 4, DeepSeek V4 Pro). That may overstate quality for some. Replace with measured per-task benchmark numbers for your final version.
4. ⚠ **TODO before submitting:** open the leaderboards above and add one concrete benchmark line per placement that you personally verified. This file currently cites sources for the *method* but does not include measured scores, because none were verified.
