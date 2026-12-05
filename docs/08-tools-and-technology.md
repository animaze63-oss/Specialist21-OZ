# 08 — Tools & Technology

Tool names are examples of common choices as of 2026, not endorsements. Pricing and features
change often; verify before committing.

## Stack by function

| Function | Common tools | Used by |
|----------|-------------|---------|
| Project & workflow management | Asana, ClickUp, Notion, Monday, Trello, Linear | Account Lead, all |
| Knowledge base / brand source of truth | Notion, Google Drive, Confluence, Git repo (Markdown) | Strategist, all |
| Client approvals | Planable, Filestage, Google Docs suggestions, Notion comments | Account Lead, client |
| Writing & editing | Google Docs, Grammarly, Hemingway, LLM assistants | Copywriter |
| Interview capture & transcription | Zoom/Meet + Otter, Fathom, Fireflies, Descript, Rev | Strategist, Copywriter |
| Design | Figma, Canva (brand kits/templates), Adobe Creative Cloud | Designer |
| Video & audio | Descript, CapCut, Premiere Pro, DaVinci Resolve, Riverside, Opus Clip-type clipping tools | Video Producer |
| Social scheduling & engagement | Buffer, Hootsuite, Sprout Social, Later, Metricool, Taplio/AuthoredUp-type LinkedIn tools | Social Manager |
| Social listening & monitoring | Brand24, Mention, Sprout listening, Google Alerts, Talkwalker | Social, PR, Reputation |
| Website | Webflow, Framer, WordPress, Squarespace, Carrd (simple) | Web/SEO |
| SEO | Google Search Console, Ahrefs, Semrush, Moz | SEO |
| Email / newsletter | Kit (ConvertKit), Beehiiv, Substack, Mailchimp, LinkedIn Newsletters | Growth, Content |
| CRM & pipeline | HubSpot, Pipedrive, Folk, Attio, Airtable | Growth, Account Lead |
| Booking | Calendly, SavvyCal, Cal.com | Growth |
| Landing pages & forms | Webflow/Framer, Typeform, Tally, Leadpages | Growth |
| PR | Muck Rack, Cision, Prowly, journalist request services (e.g., Qwoted, Featured, HARO successors), podcast guest marketplaces | PR |
| Analytics & dashboards | Native platform analytics, Google Analytics 4, Looker Studio, Shield/Inlytics-type LinkedIn analytics, Databox | Analyst |
| Link tracking | UTM builder, Bitly/Dub, short links per channel | Growth, Analyst |
| Contracts, billing | PandaDoc, DocuSign, Stripe, QuickBooks/Xero | Account Lead |
| Password & access management | 1Password/Bitwarden with shared vaults | All |

## AI in the stack

**High-value uses**
- Transcript → draft posts in client voice (with voice guide and examples in context).
- Repurposing long-form into channel-specific variants.
- Research: audience questions, competitor/peer content analysis, trend scanning.
- Hook/headline variants and A/B ideas.
- Summarizing analytics into insights; drafting reports.
- Image/video assistance: captions, clipping, thumbnails, background cleanup.
- QA: checking drafts against voice guide, never-say list, claims list and disclosure rules.

**Use with care / avoid**
- Inventing stories, numbers or client results (fabrication risk).
- Synthetic likeness (AI headshots, voice clones, deepfake video) without explicit written consent and disclosure.
- Fully automated posting or DMs in the client's name without approval.
- Uploading confidential client information into tools without appropriate data-handling terms.

## Data flow (reference architecture for the agent team)

```
Client inputs (interviews, docs, approvals)
        │
        ▼
Brand Source of Truth (per client: platform, voice guide, facts/proof bank, never-say, approval policy)
        │
        ├──► Content Strategist agent ──► calendar
        ├──► Copywriter agent ──► drafts ──► QA/Compliance agent ──► client approval
        ├──► Designer agent ──► visuals ─┘
        │                                         │
        │                                         ▼
        │                                 Scheduler / publishing (human-approved)
        │                                         │
        ▼                                         ▼
Analytics ingest (platform exports, GA4, CRM) ──► Analyst agent ──► reports & recommendations ──► Strategist
```

## Build vs. buy

- **Buy** commodity tools (scheduling, email, CRM, design, analytics).
- **Build** the differentiators: the brand source-of-truth schema, voice-matching prompts and
  evaluation, the orchestration/approval workflow, cross-channel reporting that ties activity
  to outcomes.

## Access & security practices

- Use platform-native delegated access (e.g., Meta Business Suite roles, LinkedIn page admin
  roles) instead of sharing personal passwords wherever possible.
- When personal-profile access is unavoidable, use a password manager, MFA, least-privilege
  sharing and an offboarding checklist.
- Keep an access register per client; revoke on contract end.

## Implications for the agent team

- Agents need tool connectors for: document store (source of truth), scheduler (draft-only by default), analytics exports, CRM, and the approval system.
- Default all publishing/outreach integrations to **draft mode**; a human approval flips to publish.
- Store voice examples and approved past posts as retrieval context for the Copywriter agent.
