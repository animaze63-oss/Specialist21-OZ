# Tests

Agent knowledge checks: each one proves that an agent reads its `knowledge/<agent-name>/` folder,
uses the facts there correctly, refuses to invent missing facts, and answers in its persona.

| Agent | Fixture | Test plan | Last result |
|-------|---------|-----------|-------------|
| `creative-director` (Dante) | `knowledge/creative-director/clients/sample-maren-vale/visual-identity.md` | [creative-director.md](knowledge-checks/creative-director.md) | 2026-12-09: 6/6, no fabrication, persona correct |

Test plans live here, **outside** the knowledge folders, so agents don't see the expected answers.
Agents can still find them with Grep, so for strict runs move this folder out temporarily (see the findings in each plan).
Fixtures are fictional and safe to commit.
