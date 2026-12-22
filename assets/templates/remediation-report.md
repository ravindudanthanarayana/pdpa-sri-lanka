<!--
Developer remediation report — turns review findings into an engineering backlog (tickets/PRs).
Audience: engineers. Each item must be independently actionable, cite evidence, and say how to verify the fix.
Code patterns: references/engineering/implementation-patterns.md. Not legal advice.
-->

# PDPA Remediation Plan — [REPO / SERVICE]

Generated from review on [DATE] · Commit [SHA] · Reviewer [ ]

## Summary
| Severity | Count | Est. effort |
|---|---|---|
| HIGH | | |
| MEDIUM | | |
| LOW | | |

## Backlog (most severe first)

### [R-01] [HIGH] [Short title, e.g. "NIC stored in plaintext in customers.nic"]
- **Evidence:** `db/migrations/0003_customers.sql:12`, read in `src/kyc/service.ts:48`
- **Why it matters:** s. 10 (integrity & confidentiality) 🟢; NIC is an identification number (s. 56 personal data); exposure enables identity fraud.
- **Fix:**
  1. Add `nic_enc text`, `nic_lookup char(64)` columns (new migration).
  2. Backfill via script using `encryptField` / `lookupHash` (implementation-patterns §2).
  3. Switch reads/writes; mask in UI (`maskNic`).
  4. Drop plaintext column after verification.
- **Acceptance criteria / tests:** no plaintext NIC in DB dump (`select count(*) from customers where nic is not null` = 0 after drop); unit test for encrypt/decrypt round trip; uniqueness enforced on `nic_lookup`.
- **Effort:** [S/M/L] · **Owner:** [ ] · **Ticket:** [ ]

### [R-02] [MEDIUM] ...

## Quick wins (< 1 hour each)
- [ ] e.g. set `sendDefaultPii: false` in Sentry init (`src/sentry.ts:5`)
- [ ] e.g. remove `defaultChecked` from marketing consent checkbox (`app/signup/page.tsx:88`)

## Non-code follow-ups (for DPO / legal / ops)
- [ ] Accept/sign vendor processor agreements; complete cross-border assessments (`assets/templates/cross-border-transfer-assessment.md`)
- [ ] Update privacy notice sections [ ] (Sch. V)
- [ ] DPIA for [feature] (s. 24)

## Verification checklist after remediation
- [ ] Re-run review searches (`references/engineering/review-playbook.md` §1) — no regressions
- [ ] Tests green; migrations applied in staging
- [ ] Data inventory and ROPA updated
