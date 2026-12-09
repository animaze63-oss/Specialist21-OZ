# Tests

Agent knowledge checks: each one proves that an agent reads its `knowledge/<agent-name>/` folder,
uses the facts there correctly, refuses to invent missing facts, and answers in its persona.

| Agent | Fixture | Test plan | Last result |
|-------|---------|-----------|-------------|
| `creative-director` (Dante) | `knowledge/creative-director/clients/sample-maren-vale/visual-identity.md` | [creative-director.md](knowledge-checks/creative-director.md) | 2026-12-09: 6/6, no fabrication, persona correct |

Test plans live here, **outside** the knowledge folders, so agents don't see the expected answers.
**Agents are blocked from this folder.** `.claude/settings.json` denies `Read(./tests/**)`, which stops Read, Grep, Glob, Edit and Write on these files. Every agent prompt also has a hard rule against reading or searching `tests/`. The rule also covers the main Claude session, so read and update these files in your editor or on GitHub.
Fixtures are fictional and safe to commit.
