---
name: claims-proof-verification
description: "Verify that every number, result, credential, testimonial and factual claim in a draft is backed by a sourced item in the client's proof bank or a cited source."
metadata:
  roster-id: K25
---

# Claims & proof verification

## Procedure
1. Extract every checkable claim from the draft: numbers, percentages, outcomes, rankings, credentials, client names and logos, testimonials, superlatives ("first", "best", "leading"), and facts about third parties.
2. Match each claim to a proof-bank item (source + `verified: yes`) or a cited outside source.
3. Classify it:
   - **Verified**: matched and verified
   - **Unverified**: in the proof bank but `verified: no` → ask the client for evidence
   - **Unsupported**: no source → remove or rewrite
   - **Overstated**: the source supports a weaker claim → soften it to match the evidence
4. Check typicality. A result shown as typical must be typical, or the real typical result must be shown alongside it.
5. Check permission for client names, logos and testimonials.

## Output
`| Claim | Location | Source | Status | Fix |`, then `VERDICT: SUPPORTED | NEEDS FIXES`.

Never fill a gap with a plausible-sounding number.
