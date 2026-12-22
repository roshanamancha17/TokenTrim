# Unit economics

**Status: draft with stated assumptions, not facts. Replace each assumption with something you learn from real conversations.**

## What a converted customer is worth
Assumptions: a customer who books a call and signs is spending $20k/month on LLMs and moves 60% of it through Meterline. Meterline's gross margin on committed-capacity resale and gateway fees is about 10% of throughput (thin, as capacity resale is). So **gross profit = 10% × $12k/month = $1,200/month = $14,400/year**. Assume 70% annual retention, so expected lifetime ~3 years, **LTV ≈ $14,400 × 2.3 ≈ $33k**.

## Acquisition cost by channel (no paid budget, so cost = my time)
Valuing founder time at $50/hour:
- Show HN + comments: 10 h → $500 for ~40 users
- Blog posts (3): 15 h → $750 for ~25 users
- Thread replies: 20 h → $1,000 for ~25 users
- Shares/Product Hunt: 10 h → $500 for ~30 users
Blended: $2,750 for 120 users ≈ **$23 per user**; per high-savings lead (assume 8% of users) ≈ **$290**.

## Conversion rates needed
Funnel: user → report (90%) → email (10%) → high-savings lead (30% of emails) → call booked (40%) → paying (20%).
Per 1,000 users: 900 reports → 90 emails → 27 high-savings → ~11 calls → **~2 customers**.
CAC = $23 × 1,000 / 2 = **$11.5k** per customer vs LTV $33k: ratio about 2.9 — profitable, but only above ~1.0 conversion to paying (call-to-paid ≥ 10% at these rates). Break-even is at about 1 customer per 1,000 users.

## $1M ARR in 18 months
$1M ARR ÷ $14.4k per customer ≈ 70 customers. At 2 customers per 1,000 users you need ~35,000 qualified users over 18 months, about 1,950/month, or ~65/day. That requires one repeatable channel (SEO for "llm cost calculator" queries plus shared-report loop) rather than manual outreach. What must be true:
1. The share loop makes each user bring 0.3 more users (viral coefficient 0.3 multiplies 1,950 organic → ~2,800).
2. Call-to-paid closes at 20% or better.
3. Customers truly route 60% of spend; enterprise procurement stays under 60 days.
4. Provider price drops don't erase the savings gap (they shrink it; the price-alert feature keeps the tool relevant).

Weakest assumption: the 10% margin and $20k/month customer size; validate in your first sales call.
