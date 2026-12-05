---
name: martech-integration
description: "Choose and connect the marketing tool stack (CRM, scheduler, email, analytics, approvals, booking) with UTM tracking and draft-only publishing."
metadata:
  roster-id: K21
---

# MarTech integration

Background: `docs/08-tools-and-technology.md`.

## Stack by function
Project/workflow · brand source of truth (docs or Git) · approvals · writing · transcription · design · video · scheduling · listening · website · SEO · email · CRM · booking · forms · PR databases · analytics/dashboards · link tracking · contracts/billing · password manager.

## Selection criteria
Covers the need · integrations/API · delegated access (no password sharing) · data-processing terms and AI-data policy · cost per seat or client · lock-in risk.

## Integration rules
- **Build vs. buy**: buy commodity tools. Build the source-of-truth schema, voice evaluation, orchestration and cross-channel reporting.
- Publishing and outreach connectors are **draft-only by default**. A human approval switches them to publish.
- **UTM convention**: `utm_source=<platform>&utm_medium=<organic|paid|email>&utm_campaign=<client>-<campaign>&utm_content=<asset-id>`.
- Map data: form → CRM (source fields) → email tool → analytics.
- Document each integration: purpose, owner, access method, data stored, offboarding steps.
