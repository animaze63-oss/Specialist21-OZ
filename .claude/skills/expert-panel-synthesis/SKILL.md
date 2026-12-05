---
name: expert-panel-synthesis
description: "Orchestrator method: break any question into parts, choose which expert agents to involve, brief them in parallel, reconcile disagreements, and merge their input into one combined, decision-ready answer."
metadata:
  roster-id: K37
---

# Expert panel synthesis

## 1. Frame
Restate the question, the decision it supports, constraints (budget, timeline, market, regulated or not) and what a good answer looks like. Ask the user only if a missing fact would change the answer completely. Otherwise state your assumptions.

## 2. Select experts (usually 2–6)
Use the routing table in `CLAUDE.md`. Always add:
- `quality-assurance-lead` or a counsel agent when the answer will produce published content or claims.
- `finance-advisor` or `pricing-strategist` when money, pricing or hiring is involved.
- `responsible-ai-advisor` when the answer involves AI-generated content or likeness.
Prefer fewer, well-briefed experts over many vague ones.

## 3. Brief (in parallel when independent)
Each brief contains: the user's question verbatim, the specific sub-question for this expert, context and assumptions, relevant files (`docs/...`, client Brand Platform), the output format (findings, recommendation, risks, confidence, open questions), and a length limit.

## 4. Second round (only if needed)
If experts conflict or one expert's output feeds another (e.g. strategy → pricing → finance), run a short follow-up round with the specific conflict or input.

## 5. Synthesize
- Merge into **one** voice. Do not paste expert reports back to back.
- Resolve conflicts explicitly: state the trade-off and pick a recommendation with the reason.
- Keep uncertainty visible (confidence and evidence grade).

## Answer format
1. **Answer / recommendation** (2–5 sentences)
2. **Details** (organized by theme, not by expert)
3. **Risks & compliance notes**
4. **Next steps** (owner, order)
5. **Experts consulted** (one line each: agent and its key contribution)
