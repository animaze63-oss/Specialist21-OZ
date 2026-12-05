# How to Talk to Your Experts

A practical guide to asking the expert team questions in Claude Code. There are three ways in:

| You want… | Ask… | Who answers |
|-----------|------|-------------|
| One specialist's view on a narrow question | **One agent** directly | That expert only |
| Several specialists working together on a cross-functional question | **The orchestrator** | 2–6 experts it picks, combined into one answer |
| A full review across every discipline | **The whole team** (the orchestrator, told to cover every group) | One expert or more from every group, combined into one answer |

Agent names, and what each one is for, are in the routing table in [`CLAUDE.md`](../CLAUDE.md).

---

## 1. Ask one specific agent

Use this when the question clearly belongs to one discipline.

**Option A: name the agent in plain language**
```
Use the pricing-strategist agent to design three retainer tiers for LinkedIn
ghostwriting aimed at B2B founders. Our delivery cost is about $1,800 per client per month.
```

**Option B: @-mention it** (type `@`, then pick the agent from the list)
```
@"brand-strategist (agent)" Run the positioning tests on this statement:
"I help SaaS founders grow." Give me three sharper rewrites.
```

**Option C: run the whole session as that agent** (every message in the session goes to it)
```bash
claude --agent ghostwriter
```

**Option D: ask one question from the command line and print the answer**
```bash
claude -p --agent advertising-counsel "A client wants to repost a customer's LinkedIn praise as a testimonial on their website. What do we need to do?"
```

More single-agent examples:
- `Use the ghostwriter agent to turn this interview transcript into 3 LinkedIn posts in the client's voice: <paste transcript>`
- `Use the quality-assurance-lead agent to run the pre-publish checklist on this draft: <paste draft>`
- `Use the seo-search-specialist agent to audit what shows up when someone searches "Jane Example consultant Denver".`
- `Use the talent-hr-advisor agent to write a paid test task for hiring a ghostwriter.`

You can also run any **skill** directly without an agent, e.g. `/positioning-tests`, `/prepublish-compliance-checklist`, `/financial-modeling`.

---

## 2. Ask several experts to work together through the orchestrator

Name the orchestrator and describe the situation. It decides which experts to involve,
briefs them in parallel, settles disagreements between them, and returns **one** combined
answer with an "Experts consulted" list at the end. You do not have to name the experts.

### Example prompt 1: launching the agency's first offer
```
Use the orchestrator agent: I'm launching the agency next quarter with myself plus
two freelancers. Which client segment should we start with, what should the first
package include, how much should we charge, and what will it cost us to deliver?
I want a go/no-go recommendation with a 12-month break-even estimate.
```
**Likely experts:** agency-business-strategist, market-research-analyst, pricing-strategist,
finance-advisor, operations-director. These cover strategy, evidence, price, profit and capacity.

### Example prompt 2: a regulated client with a personal-brand goal
```
Use the orchestrator agent: A new client is a financial adviser (SEC-registered RIA)
who wants to become the go-to LinkedIn voice on retirement planning for doctors.
They want to share client success stories and run a webinar to capture leads.
Give me a 90-day plan we can safely deliver, including what we must NOT do.
```
**Likely experts:** brand-strategist, content-strategist, growth-conversion-strategist,
regulated-industry-advisor, advertising-counsel, privacy-counsel. These cover positioning,
content, the funnel, the SEC Marketing Rule, testimonials and consent for webinar leads.

### Example prompt 3: a reputation crisis
```
Use the orchestrator agent: One of our executive clients posted an opinion yesterday
that is getting a lot of backlash, a journalist has asked for comment, and we have
10 more posts scheduled this week. What do we do in the next 2 hours, the next
48 hours, and the next month?
```
**Likely experts:** reputation-crisis-advisor, client-success-lead, advertising-counsel,
pr-media-speaking-advisor, content-strategist. These cover the crisis playbook, client
communication, legal exposure, the journalist and the paused content queue.

### Example prompt 4: deciding how much AI to use
```
Use the orchestrator agent: We want to use AI to draft 80% of our clients' posts
and generate AI headshots and short avatar videos so clients don't have to film.
Is this a good idea? What would it do to quality, cost, legal risk and client trust,
and how should we set it up if we go ahead?
```
**Likely experts:** responsible-ai-advisor, ip-contracts-counsel, prompt-eval-engineer,
ghostwriter, finance-advisor, agent-systems-architect. These cover authenticity and labeling
rules, likeness consent, quality evals, voice, cost savings and workflow design.

### Tips for good orchestrator prompts
- **State the decision** you need to make ("go/no-go", "a 90-day plan", "what do we do in 2 hours").
- **Give the facts**: budget, timeline, client type, industry, market or country, and what is already decided. Subagents start fresh and only know what you tell them and what is in `docs/`.
- **Attach the material**: paste drafts or transcripts, or point to files, e.g. `clients/acme/brand-platform.md`.
- **Set the output shape** when it matters: "a one-page memo", "a table", "under 300 words".
- **Steer the team if you want to** (optional): "Make sure finance and legal weigh in", or "Keep it to at most 3 experts".

---

## 3. Ask the whole team

The orchestrator normally picks only the experts a question needs. To get a review across
every discipline, tell it to cover every group.

**In a session**
```
Use the orchestrator agent to convene the whole team (at least one expert from
each group: marketing & branding, firm strategy, technical, operations, finance,
legal & ethics). Question: Review our plan to offer "personal brand in a box" for
$1,500/month to 50 real-estate agents. What does each discipline see as the biggest
opportunity and the biggest risk, and what is the team's overall recommendation?
```

**As a dedicated team session** (every message goes to the orchestrator)
```bash
claude --agent orchestrator
```
Then ask your questions normally. Add "consult every group" to any question where you want full coverage.

**From the command line**
```bash
claude -p --agent orchestrator "Consult every group on the team. Question: what are the 5 biggest risks to this agency in its first year, and how do we reduce each one?"
```

**Make the orchestrator the project default** (optional). Add this to `.claude/settings.json` so every new session in this project starts as the orchestrator:
```json
{ "agent": "orchestrator" }
```

Whole-team reviews are slower and cost more because they run many experts. Use them for big
decisions such as strategy, launches, pricing changes, or a new service or market. Use a
single agent or a normal orchestrator question for day-to-day work.

---

## What to expect back

Orchestrator answers follow one format:
1. **Answer / recommendation**
2. **Details** (by theme)
3. **Risks & compliance notes**
4. **Next steps** (who does what, in what order)
5. **Experts consulted** (each agent and its key contribution)

Single-agent answers follow: answer → details → risks and open questions → confidence → handoffs to other experts.

Team-wide rules always apply. Experts never make up facts or numbers. Nothing is published
or sent without your approval. Legal and financial input is research-based guidance, not
professional advice.

## Changing the team
To add or improve an expert or skill, ask the meta agent:
```
Use the team-builder agent to add a "LinkedIn Ads specialist" expert with a paid-social skill, and wire it into the orchestrator.
```
