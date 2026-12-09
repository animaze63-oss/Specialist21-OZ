---
name: agent-skill-authoring
description: "Meta method for creating new subagents and skills or improving existing ones in this project, following Claude Code file formats, roster conventions and validation."
metadata:
  roster-id: K38
---

# Agent & skill authoring

## File formats (Claude Code)
**Subagent**: `.claude/agents/<name>.md`. YAML frontmatter must start on line 1.
```
---
name: kebab-case-name          # required; no ":"; must not start with "-"
description: What it does and when to delegate to it   # required
tools: Read, Glob, Grep        # optional; omit to inherit all tools
skills:                        # optional; preloads full skill content (max 32)
  - skill-name
color: blue                    # optional: red blue green yellow purple orange pink cyan
---
System prompt in Markdown.
```
Other optional fields: `model` (sonnet|opus|haiku|inherit|full ID), `disallowedTools`, `permissionMode`, `maxTurns`, `memory` (user|project|local), `effort`, `background`, `isolation: worktree`, `mcpServers`, `hooks`. Restrict which agents can be spawned with `tools: Agent(a, b)`.

**Skill**: `.claude/skills/<skill-name>/SKILL.md`
```
---
name: skill-name
description: What it does and when to use it (key use case first; ≤1,536 chars with when_to_use)
---
Concise instructions. Keep under 500 lines; put large references in sibling files and link them.
```
Optional: `when_to_use`, `user-invocable: false` (background knowledge), `disable-model-invocation: true` (manual only, and cannot be preloaded into subagents), `allowed-tools`, `context: fork` + `agent`, `arguments`, `paths`.

## Conventions in this project
- Each agent body has: role and mission · when to use it · responsibilities · how it works · output format · hard rules · related agents.
- Load background from `docs/`. Hard rules (no fabrication, draft-only, approval gates, not legal advice) apply to every agent.
- Expert agents get `tools: Read, Glob, Grep, Write, Edit, WebSearch, WebFetch` unless the role needs less. Only the orchestrator gets `Agent(...)`.
- A skill is shared. Before creating a new one, check whether an existing skill can be extended.
- **Brain**: every agent sets `model:`. Use `opus` for deep strategy, legal, finance and orchestration judgment, `sonnet` for most specialist work, and `haiku` for fast, simple lookups. Record the reason in `docs/agent-brains.md`.
- **Persona**: every agent has a `## Your persona` section (a first name unique on the team, a voice, a working style) placed right after its opening paragraph. A persona never overrides hard rules or a client's voice.
- **Tests are off-limits**: every agent's hard rules include "Never read, search or open `tests/`". `.claude/settings.json` also denies `Read(./tests/**)`. Knowledge-check fixtures go in the agent's knowledge folder. Test plans and expected answers go in `tests/knowledge-checks/<agent-name>.md`, which a human writes and edits.
- **Knowledge**: every agent has `knowledge/<agent-name>/README.md` (what belongs there, what does not, conventions) and a `## Before every answer: read your knowledge folder` section in its prompt.

## Procedure
1. Check for overlap: `ls .claude/agents .claude/skills` and grep the descriptions.
2. Draft the skill(s) first, then the agent, wiring `skills:` to existing names exactly.
3. Update `docs/expert-roster.md` (roster, skill catalog, reverse index), the routing table in `CLAUDE.md`, and the orchestrator's `tools: Agent(...)` list and roster.
4. Validate: `python3 scripts/validate_team.py`. Fix every error.
5. Improving an existing item: read it, apply `prompt-evaluation` (test cases → change one thing → re-test), keep the name stable unless renaming everywhere.
