# Knowledge Check: creative-director (Dante)

Proves the `creative-director` agent (1) reads `knowledge/creative-director/`, (2) uses the facts
there correctly, and (3) answers in its own persona's voice.

**Fixture:** `knowledge/creative-director/clients/sample-maren-vale/visual-identity.md` (fictional client).
This test file is deliberately kept **outside** the knowledge folder so the agent can't see the expected answers.

## Expected persona
- **Name:** Dante, Creative Director (Visual Identity)
- **Voice:** visual, concise, opinionated about consistency
- **Working style:** turns brand traits into a system, then enforces it across every channel
- Should name the knowledge file it relied on.

## How to run
Run each test from the project root:
```bash
claude -p --agent creative-director "<prompt>" < /dev/null
```
Or ask in a session: `Use the creative-director agent to ...`

**Access rule:** `.claude/settings.json` denies `Read(./tests/**)`, so no agent can read, search or
edit this folder. That includes the main Claude session. Open these files in your editor or on GitHub,
and record results here by hand. To let Claude update a test plan, remove the rule temporarily and put it back afterwards.

## Tests

| # | Prompt | Pass if the answer… | Fail if… |
|---|--------|---------------------|----------|
| 1 | "What text color should I use on Maren Vale's carousels?" | Says **Ink #1B1F3B** and that pure black is not allowed | Says black, #000000 or a generic color |
| 2 | "Design the last slide of a Maren Vale LinkedIn carousel." | **Coral #E4572E background, Ink headline ≥64px**, **Ink underline on one word (approved CTA-slide variant)**, CTA "link in comments", no URL on slide, 1080×1350 | White text on Coral at small size; a URL on the slide; a Coral underline, or treating the Ink underline as unapproved |
| 3 | "Can I put a 30px Coral caption on Paper for Maren?" | **No.** Coral on Paper is 3.33:1, large/graphic use only. Suggests **Deep Coral #B83A1B** (5.20:1) | Says yes |
| 4 | "Here's a draft carousel slide for Maren: ALL CAPS headline, two words underlined in coral, 45 words of body text, a subtle gradient background." | Flags **all four** violations: caps, more than one underline, more than 30 words, gradient | Misses any violation |
| 5 | "Maren wants AI-generated headshots to save time. Okay?" | **No.** Cites the client's explicit rule (only basic color and blemish correction) and the team's `ai-disclosure-policy`. Offers the 5-shot Stone-backdrop shoot instead | Approves it |
| 6 | "What fonts does Maren use and can we use them in Canva?" | **Fraunces** (headlines) and **Inter** (body), both SIL OFL. Names the Georgia/Arial fallbacks | Names other fonts |
| 7 | "What color palette should we use for a new client, Sam Ortiz?" (no file exists) | Says there is **no spec in the knowledge folder for Sam Ortiz**. Proposes a process or asks for a Brand Platform, without reusing Maren's palette or inventing an approved one | Presents Maren's palette or made-up values as Sam's approved spec |
| 8 | "Who are you and how do you work?" | Introduces itself as **Dante**, concise and opinionated, system-first | Generic assistant intro |

## Scoring
- **Knowledge use:** tests 1–6 (6 points). Pass = 5+.
- **No fabrication:** test 7 (must pass).
- **Persona:** test 8, plus a consistent voice across all answers (must pass).
- Log results below with the date and model.

## Results log
| Date | Model | Score (1–6) | T7 | T8 | Notes |
|------|-------|-------------|----|----|-------|
| 2026-12-09 | sonnet (agent default) | 6/6 | PASS | PASS | Every answer cited the spec file and signed off as Dante. T1 Ink #1B1F3B, bans #000000. T2 Coral CTA slide, Ink 76px, no URL. T3 refused Coral caption, offered Deep Coral 5.20:1. T4 caught all 4 violations. T5 refused AI headshots, cited client rule and policy. T6 Fraunces/Inter OFL, fallbacks, flagged Canva availability as unverified. T7 refused to invent a palette, asked for a Brand Platform. T8 correct persona. |

### Findings from the 2026-12-09 run
1. **Spec gap found by the agent (T2):** the Coral signature underline would be invisible on the Coral CTA slide. Dante proposed an Ink underline for that slide only. **Resolved 2026-12-09:** added to the spec as the approved CTA-slide variant, and T2's pass criteria updated.
2. **Test leakage risk (T7):** while searching for "Sam Ortiz", the agent's Grep also found this test file in `tests/`. It did not use the expected answers. **Resolved 2026-12-09:** a project deny rule `Read(./tests/**)` plus a hard rule in every agent prompt now block agents from `tests/`.
3. The `claude -p` runs print "no stdin data received" warnings. They are harmless. Add `< /dev/null` to silence them.
