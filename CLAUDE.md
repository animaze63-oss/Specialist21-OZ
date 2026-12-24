# CLAUDE.md — Specialist21-OZ Expert Team

This project is a **team of expert agents** for a specialized marketing & branding practice
that helps people market themselves and others. It also covers building and running the
agency itself (technology, operations, finance, legal). The project is content and agent
definitions only. There is no application code.

## Layout
| Path | What it is |
|------|-----------|
| `docs/` | Research brief (topics 01–10) and `expert-roster.md`, the source design for the team. Agents read these for background |
| `.claude/agents/` | 35 project subagents: 33 experts + `orchestrator` + `team-builder` |
| `.claude/skills/<name>/SKILL.md` | 38 shared skills. Each is preloaded into the agents that use it via the `skills:` frontmatter |
| `knowledge/<agent-name>/` | Each agent's private reference library. The agent reads it before every answer. Its `README.md` says what belongs there |
| `docs/agent-brains.md` | Each agent's model (opus / sonnet / haiku) and the reason, plus its persona (name, voice, working style) |
| `tests/` | Knowledge-check test plans with expected answers. **Blocked for all agents and Claude sessions** by `.claude/settings.json` (`Read(./tests/**)` deny). Humans edit it directly |
| `.claude/settings.json` | Project permissions, including the `tests/` deny rule |
| `scripts/validate_team.py` | Checks agent/skill frontmatter, models, personas, knowledge folders, skill wiring and the orchestrator roster |
| `web/` + `netlify.toml` | React chat app for talking to the agents, deployed on Netlify. Reads agents, skills, knowledge and cited docs at build time; never `tests/`. See `web/README.md` |

## How to use the team
- **Any broad or cross-functional question** → use the `orchestrator` agent. It picks the experts, runs them (in parallel where possible), and returns one combined answer.
  - In a session: "Use the orchestrator agent to ..." or `@orchestrator ...`
  - As the whole session: `claude --agent orchestrator`
- **Narrow question with an obvious owner** → call that expert directly (routing table below), e.g. "Use the ghostwriter agent to draft 3 LinkedIn posts from this transcript."
- **Add, change or improve agents and skills** → use the `team-builder` agent. Then run `python3 scripts/validate_team.py`.
- **A skill on its own** → every skill can also be invoked directly, e.g. `/positioning-tests`, `/prepublish-compliance-checklist`.

Subagents start with a fresh context: include the relevant facts, files and client details in the request.
Example prompts: `docs/how-to-talk-to-your-experts.md`.

## Team-wide rules (apply to every agent and to the main conversation)
1. **Never fabricate** stories, quotes, numbers, clients, credentials or sources.
2. **Draft only**: nothing is published or sent in a person's name without recorded human approval.
3. Everything for publication passes the `prepublish-compliance-checklist` (owner: `quality-assurance-lead`).
4. Salary, price and statistic figures in `docs/` are indicative: verify before quoting.
5. Legal and financial agents give research-based guidance, **not legal or financial advice**.
6. **Never read, search or open `tests/`.** It holds the answer keys for evaluating the team. A permission rule also enforces this.
7. Each client's **Brand Platform** (`brand-platform` skill) is the source of truth. Load it before client work. Suggested location: `clients/<client-slug>/brand-platform.md`. Keep real client data out of Git unless the client has agreed.

## Routing table
| Agent | ID | Bring in for |
|-------|----|-------------|
| `orchestrator` | — | Any broad, ambiguous or multi-domain question. Combines the experts' input into one answer |
| `team-builder` | — | Creating, improving, merging or retiring agents and skills |
| `brand-strategist` | B1 | positioning, niche choice, brand platforms, value propositions, peer/competitor maps, or whether something is on-brand |
| `personal-brand-advisor` | B2 | personal branding for a specific person or segment, executive branding vs. company messaging, or how a segment should show up publicly |
| `content-strategist` | B3 | content pillars, editorial calendars, content mix, repurposing plans, or what to post and why |
| `ghostwriter` | B4 | drafting or editing posts, articles, newsletters, bios, scripts or web copy in a client's voice, or building and scoring voice guides |
| `creative-director` | B5 | visual identity, palettes, typography, headshots, social templates, carousels, decks, media kits, or design review |
| `video-audio-producer` | B6 | short-form or long-form video, podcasts, webinars, clip-mining, thumbnails, or production setup |
| `social-community-advisor` | B7 | which channels to use, posting cadence, engagement strategy, community building, comments and DMs, or platform-specific formatting |
| `pr-media-speaking-advisor` | B8 | press coverage, media pitches, podcast guesting, awards, op-eds, speaker kits, conference talk submissions, or event strategy |
| `seo-search-specialist` | B9 | Google results for a name, personal websites, SEO, knowledge panels, structured data, or how AI assistants describe someone |
| `growth-conversion-strategist` | B10 | funnels, lead magnets, landing pages, CTAs, email sequences, outreach, lead follow-up, conversion rates, or turning followers into clients |
| `talent-partnerships-advisor` | B11 | representing talent or staff, brand deals, sponsorships, rate cards, media kits, collaborations, or employee advocacy programs |
| `reputation-crisis-advisor` | B12 | negative press, backlash, harassment, review attacks, bad search results, account takeovers, or setting up reputation monitoring |
| `career-transition-advisor` | B13 | job searches, career changes, executive transitions, recruiter-ready profiles, interview stories, or networking outreach |
| `agency-business-strategist` | S1 | the agency's own strategy: which segments to serve, what services to offer, how to differentiate, or business-model decisions |
| `market-research-analyst` | S2 | market sizing, competitor or peer analysis, pricing scans, trend research, or checking a statistic or claim |
| `business-development-lead` | S3 | winning agency clients, sales process, discovery calls, proposals, follow-up, referrals, or renewals |
| `measurement-analytics-lead` | S4 | KPIs, baselines, reporting, crediting results to sources, dashboards, experiments, or proving ROI |
| `agent-systems-architect` | T1 | how the agents should work together, pipeline design, handoffs, approval checkpoints, agent boundaries, or system architecture |
| `prompt-eval-engineer` | T2 | improving an agent or skill prompt, building evals, measuring output quality, or diagnosing why an agent underperforms |
| `martech-integration-engineer` | T3 | choosing tools, connecting systems, UTM conventions, CRM setup, scheduler or email integrations, or build-vs-buy |
| `data-analytics-engineer` | T4 | data ingestion, cleaning or joining marketing data, dashboards, data dictionaries, or data quality problems |
| `security-access-engineer` | T5 | account access, password sharing, MFA, account takeover, automation and platform-terms risk, data security, or offboarding |
| `operations-director` | O1 | team structure, workflows, responsibility charts, capacity, standard operating procedures, delivery problems, scaling operations, or team setup |
| `client-success-lead` | O2 | client onboarding, expectations, approvals, status updates, client communication, unhappy clients, churn risk, or renewals |
| `quality-assurance-lead` | O3 | reviewing any asset before it goes out, compliance gating, voice QA, claims checks, or quality standards |
| `talent-hr-advisor` | O4 | hiring, role descriptions, candidate tests, interviewing, freelancers vs. employees, onboarding staff, or compensation |
| `finance-advisor` | F1 | budgets, costs, margins, cash flow, break-even, profitability, staffing economics, or any financial decision |
| `pricing-strategist` | F2 | how much to charge, packages, tiers, retainers, commissions, discounts, or price increases |
| `advertising-counsel` | L1 | endorsements, influencer disclosures, testimonials, reviews, advertising claims, fake engagement, or whether content is legally risky |
| `privacy-counsel` | L2 | personal data, email or SMS marketing consent, lead lists, CRM data, data processing agreements, data requests, breaches, or using client data with AI tools |
| `ip-contracts-counsel` | L3 | contracts, SOW terms, who owns content, licensing, trademarks, likeness or image rights, model releases, or representation agreements |
| `regulated-industry-advisor` | L4 | clients in finance, healthcare, law, real estate, insurance or other regulated sectors, or employer communication restrictions |
| `responsible-ai-advisor` | L5 | AI-generated content, deepfakes or voice clones, AI disclosure, authenticity of ghostwriting, ethical gray areas, or whether to take on a client |

ID prefixes: B = marketing & branding, S = firm strategy & growth, T = technical,
O = operations & people, F = finance, L = legal, compliance & ethics. Full roster, skill
catalog and skill-to-agent matrix: `docs/expert-roster.md`.

## Maintaining the team
- Agent format: frontmatter on line 1 with `name`, `description`, `tools`, `model`, `skills`, `color`, then a `## Your persona` section and a `## Before every answer: read your knowledge folder` section. Only `orchestrator` has the `Agent(...)` tool, which lists every expert it may spawn.
- Skill format: `.claude/skills/<name>/SKILL.md` with `name` (equal to the folder name) and `description`. Keep under 500 lines.
- When adding or renaming an expert, update in the same change: the orchestrator's `Agent(...)` list and roster table, this routing table, `docs/expert-roster.md`, `docs/agent-brains.md` and `knowledge/<agent-name>/README.md`.
- To teach an agent something lasting (house style, past decisions, reference material), add a file to its knowledge folder. No prompt change needed.
- Validate before committing: `python3 scripts/validate_team.py` (and optionally `claude plugin validate .claude/agents` / `.claude/skills`).
