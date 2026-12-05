---
name: prompt-evaluation
description: "Write and improve agent and skill prompts, and build evaluations (voice match, factual accuracy, originality, compliance, regression tests) to measure agent quality."
metadata:
  roster-id: K20
---

# Prompt engineering & evaluation

## Writing prompts for agents and skills
- Lead with the role and the outcome. State what to do, not long rationales.
- Give the inputs, the output format and the quality bar explicitly.
- Name the hard rules (never fabricate, draft-only, approval gates).
- Keep SKILL.md under 500 lines. Move reference material to supporting files.
- Descriptions say what the agent or skill does and when to use it, key use case first.

## Evaluation set
For each agent or skill, write 5–20 test cases: input, expected properties, and failure conditions. Include edge cases (missing data, regulated client, request to fabricate).

## Scoring rubrics
- **Voice fidelity** (0–5, see `voice-matching`)
- **Factual grounding**: every claim traceable to a source or proof bank (pass/fail)
- **Compliance**: `prepublish-compliance-checklist` passes (pass/fail)
- **Originality**: no near-copies of others' content (pass/fail)
- **Usefulness**: answers the question and is actionable (0–5)

## Iteration loop
Run the evals → find failure patterns → change one thing in the prompt → re-run → keep the change if it scores better and nothing regresses. Log versions and scores.
