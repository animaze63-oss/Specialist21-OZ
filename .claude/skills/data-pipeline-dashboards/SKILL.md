---
name: data-pipeline-dashboards
description: "Ingest platform exports, web analytics and CRM data, clean and join them, and build dashboards and the outcome log."
metadata:
  roster-id: K22
---

# Data pipeline & dashboards

## Sources
Native platform analytics exports (LinkedIn, Instagram, YouTube, TikTok), GA4, Search Console, email tool, CRM, booking tool, the manual outcome log.

## Pipeline
1. **Ingest** on a schedule (weekly). Store raw files untouched with their date.
2. **Clean**: standardize dates and time zones, channel names and asset IDs. Remove duplicates.
3. **Join** on asset ID and UTM campaign, and on lead email/ID for CRM (handle personal data per `privacy-data-handling`).
4. **Model**: the three-tier KPI tables (output, engagement, outcome) per client and month.
5. **Validate**: totals match the platform UI within tolerance. Flag gaps in the data.

## Dashboards
- Client dashboard: north stars, leading indicators, top content, outcome log.
- Agency dashboard: clients, delivery vs. plan, approval turnaround, margin per client, churn risk.

## Rules
Keep the least personal data needed and keep access controlled. Document metric definitions in one data dictionary.
