---
name: prepublish-compliance-checklist
description: "Mandatory pre-publish gate for any content, outreach or asset going out in a client's name. Runs the checklist from docs/10-risks.md and blocks publishing on any failure."
metadata:
  roster-id: K24
---

# Pre-publish compliance checklist

Run on every asset before it goes to the client for final approval or gets scheduled.
Background: `docs/10-risks.md`. Any **FAIL** blocks publishing.

| # | Check | Result |
|---|-------|--------|
| 1 | Content comes from client-provided facts; no invented stories, quotes or numbers | PASS/FAIL |
| 2 | Every claim, result or credential has a verified source in the proof bank (`claims-proof-verification`) | PASS/FAIL |
| 3 | Testimonials are real, permissioned and representative | PASS/FAIL/N/A |
| 4 | Material connections and paid partnerships are disclosed clearly (`disclosure-endorsement-rules`) | PASS/FAIL/N/A |
| 5 | No regulated-industry rule breached; client compliance sign-off recorded if regulated (`regulated-industry-rules`) | PASS/FAIL/N/A |
| 6 | No confidential or personal data exposed (`privacy-data-handling`) | PASS/FAIL |
| 7 | Images, music, fonts and quotes are licensed or attributed (`contracts-ip-likeness`) | PASS/FAIL |
| 8 | No synthetic likeness or voice without written consent and disclosure (`ai-disclosure-policy`) | PASS/FAIL/N/A |
| 9 | Platform AI-labeling requirements met | PASS/FAIL/N/A |
| 10 | Matches the voice guide; avoids the never-say list and off-limits topics | PASS/FAIL |
| 11 | Sensitivity check on opinion pieces (could it be misread or start a pile-on?) | PASS/FLAG |
| 12 | Client approval recorded (or covered by the agreed approval policy) | PASS/FAIL |

## Output
The table, then: `VERDICT: CLEAR | BLOCKED`, the reasons for any FAIL/FLAG, and the exact fixes. This is research-based guidance, not legal advice. Escalate unclear legal questions to the counsel agents and a human lawyer.
