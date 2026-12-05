---
name: access-security
description: "Secure client accounts and data: delegated access, MFA, password vaults, access registers, platform-terms compliance for automation, and offboarding."
metadata:
  roster-id: K23
---

# Access & security management

## Rules
1. Use **platform-native delegated access** (Meta Business roles, LinkedIn page admin, Google account delegation, YouTube channel permissions) instead of shared passwords.
2. When personal-profile access is unavoidable: password manager shared vault, MFA on, least privilege, written client consent.
3. **Access register** per client: platform, access type, who has it, granted date, review date.
4. **No unapproved automation** of personal accounts. Scraping and auto-messaging tools can breach platform terms (e.g. LinkedIn) and get accounts restricted.
5. Do not put confidential client data into AI tools without suitable data-retention and processing terms. Redact first.
6. Review access quarterly.

## Offboarding (contract end or staff exit)
Revoke delegated roles → rotate shared passwords → remove from the vault → export and hand over assets → confirm in writing → update the register.

## Incident (suspected takeover or leak)
Lock the account and reset credentials → notify the client → check for unauthorized posts or messages → follow `reputation-crisis-playbook` if anything was publicly exposed → follow legal notice duties (see `privacy-data-handling`).
