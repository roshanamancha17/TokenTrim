# Retro

> Answer each question in 150–400 words, **in your own words, from your own experience**. The reviewers read these closely and they cannot be generated honestly for you. Notes on what is true so far are given as prompts.

## 1. The hardest bug you hit, and how you found it
Factual notes from the AI-assisted build (rewrite in your own words, 150-400 words): a test asserted that a DeepSeek workload got no batch savings, but it got $94.15. The first suspicion was the engine applying a discount DeepSeek does not offer. In fact the engine had switched the recommendation to a cheaper model that does offer batch pricing, so the test's premise was wrong. The first rewrite of the assertion also used a wrong upper bound and failed again. Working through the lever order (batch saving equals the remaining pre-commitment spend when 100% is batched at 50% off) gave the correct check.

## 2. A decision you reversed during the week
TODO.

## 3. How your intake prompt evolved
TODO. Test real inputs ("GPT-4-class", "200k tickets nightly", an injection attempt) against the live endpoint and record what broke. See PROMPTS.md.

## 4. How you used AI coding tools
Facts to build on (rewrite in your own words and add what you did and checked yourself): Claude Code (Sonnet 5.5) generated the initial scaffold, engine, tests and drafts of every Markdown file in one session. Pricing pages were read by a fetch subagent that sometimes summarised long tables. Things the tool could not do for you: customer interviews, benchmark verification, deployment, daily build-log entries.

## 5. Self-rating (1–10) with one sentence each
Discipline: TODO · Code quality: TODO · Design sense: TODO · Problem-solving: TODO · Product thinking: TODO
