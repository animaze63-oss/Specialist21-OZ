---
name: agent-orchestration-design
description: "Design multi-agent workflows for this team: pipeline stages, approval gates, handoff formats, RACI between agents, and routing rules."
metadata:
  roster-id: K19
---

# Agent orchestration & handoff design

Background: `docs/03-team-structure-workflow.md`, `docs/08-tools-and-technology.md`. Agents live in `.claude/agents/`, skills in `.claude/skills/`.

## Pipeline
Intake → Discovery → Audit → Position (**gate: client approval**) → Build (**gate: approval per asset type**) → Publish (**gate: compliance pass + approval**) → Convert → Measure → Refine.

## Handoff format (every agent output)
```
## Handoff
From: <agent>   To: <agent(s)>   Client/Project: <slug>
Task: ...
Inputs used: [files / sources]
Output: (artifact or link)
Assumptions & open questions:
Risks / compliance flags:
Status: draft | ready-for-review | approved
```

## Design rules
- One accountable agent per artifact (RACI). Others comment only.
- Every agent loads the Brand Platform before client work.
- Gates block progress until a human approves. Agents never self-approve.
- Publishing and outreach integrations default to **draft mode**.
- Keep handoffs structured so the next agent can check they are complete.
- Prefer parallel calls to independent experts, then one combining step.
