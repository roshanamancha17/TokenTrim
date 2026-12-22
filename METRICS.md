# Metrics

## North Star: qualified reports per month
A *qualified report* is a report with at least $1,000/month of identified savings that was either emailed (lead captured) or shared and reopened. It measures the thing that creates revenue: an engineer with a big, inefficient bill who left a way to reach them. DAU is wrong here because people use this a few times a year, and raw visits or reports reward junk traffic.

## Three input metrics
1. **Report completion rate:** visitors who submit the form (hero clarity and intake quality). Target 35%+.
2. **Share-through rate:** reports that get at least one open from a new visitor (growth loop). Target 20%+.
3. **Lead conversion:** viewers of high-savings reports who leave an email (CTA quality). Target 12%+.

## Instrument first
Page view → intake used → intake fell back to manual (should be rare) → form submitted → report viewed → lead submitted → call box ticked. Add a `ref` query param on shared links to separate first-party and shared traffic. Log verdict (high/moderate/efficient) with each report. Track LLM cost per report so unit costs are visible.

## What would change direction
- Completion under 15% after the first 500 visitors: the form is too hard, rework intake rather than marketing.
- Fewer than 3% leave an email on high-savings reports after 100 such views: the pitch or trust is wrong; try showing a method summary before the ask.
- If 3 of the first 5 sales calls say the estimate was wrong by more than 30%, stop growth work and build the usage import before anything else.
- If share-through stays under 5% after 4 weeks, the loop isn't working: move effort to SEO and communities instead.
