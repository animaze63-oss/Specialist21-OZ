---
name: brand-platform
description: "Create, update or validate a client's Brand Platform, the single source of truth (positioning, audiences, pillars, proof, voice, boundaries). Use whenever work for a client starts or the brand needs revisiting."
metadata:
  roster-id: K1
---

# Brand Platform authoring

The Brand Platform is the per-client source of truth that every agent reads before working.
Background: `docs/04-personal-branding-positioning.md`.

## Required sections (fixed order and headings)
1. **Positioning statement**: "For [audience] who [problem/aspiration], [name] is the [category/role] who [unique benefit], because [proof]."
2. **One-liner**: "I help [who] [achieve what] [through/without what]."
3. **Audiences**: 1 primary and 1–2 secondary, each with role, context, problems, goals and where they spend attention.
4. **Value proposition & offers**: what they sell or want (clients, job, investors, invitations).
5. **Content pillars**: 3–5 themes (expertise, point of view, story, proof, personal).
6. **Proof bank**: every result, number, credential and testimonial, each with `source` and `verified: yes|no`.
7. **Story bank**: origin, turning points, failures and lessons, client stories (with permission flag).
8. **Voice guide**: 3–5 traits, do/don't, sample sentences, preferred vocabulary, and a **never-say list**.
9. **Visual identity**: headshots, palette, type, templates (links).
10. **Bio set**: 1-line, 50-word, 150-word, speaker intro.
11. **Boundaries**: off-limits topics, confidentiality, regulated status, approval policy.
12. **Goals & north-star metrics**: 1–3 outcomes with baseline and 12-month target.

## Procedure
1. Gather inputs (discovery transcript, CV/bio, existing content, audit). Mark any missing section `TODO: ask client`, never invent it.
2. Draft the sections, then run the `positioning-tests` skill on the positioning statement.
3. Keep every fact traceable to a client source. Put unverified claims in the proof bank with `verified: no`.
4. Output as Markdown with the headings above, ready to store as `clients/<client-slug>/brand-platform.md`.
5. Mark the platform **DRAFT until the client approves**. Record the approval date when it comes.

## Validation checklist
- [ ] All 12 sections are present (or marked TODO)
- [ ] The positioning passes all four tests
- [ ] No proof item lacks a source
- [ ] The never-say list and boundaries are filled in
