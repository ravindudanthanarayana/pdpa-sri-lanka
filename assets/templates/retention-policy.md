<!--
Data retention and deletion policy — PDPA s. 9 (retention limited to what is necessary; longer only for
archiving/research/statistics subject to s. 10), Sch. V 1(i) (tell people the period or criteria), s. 16 (erasure, Part II 🟡),
s. 22(1)(d) (processors delete/return), DRAFT DPMP Guidelines §3.1 (record who approved each period and why).
Implementation patterns: references/engineering/implementation-patterns.md §3. Not legal advice.
-->

# Data Retention & Deletion Policy — [ORGANISATION]

Version [ ] · Owner [ROLE] · Approved by [NAME, ROLE] on [DATE] · Review: annually or on new system/purpose

## 1. Principles
1. Personal data is kept in identifiable form only as long as necessary for its purpose (s. 9).
2. Every store of personal data has a period **or** documented criteria, and an **automated** enforcement mechanism.
3. At end of period: **delete** or **anonymise** (permanent removal of identifiers, s. 56). Pseudonymised data is still personal data.
4. Longer retention only where (a) a written law requires it, or (b) archiving in the public interest, research or statistics with s. 10 safeguards (s. 9 proviso).
5. Legal holds suspend deletion for specific records (documented, time-bound).

## 2. Retention schedule
| Data / record | System(s) | Purpose | Retention period or criteria | Legal/business justification | Approved by | End action | Mechanism |
|---|---|---|---|---|---|---|---|
| User account profile | `users` | Service | Account life + [30 days] | Contract; grace for reactivation | | Delete | pg_cron purge |
| Transaction / invoice records | `orders` | Accounting | [N] years | [Cite tax/accounting law — verify] | | Anonymise customer fields | Scheduled job |
| KYC documents (NIC copy) | Private bucket | Identity verification | [N] years after relationship ends | [Sector rule — verify] | | Delete | Lifecycle rule |
| OTP codes | `otp_codes` | Login | 1 day | Security | | Delete | TTL / cron |
| Application logs | Log platform | Ops & security | [30–90] days | Sch. I(h)(iv) security | | Delete | Platform retention |
| Audit logs (access to PII) | Audit store | Accountability, breach investigation | [1–2] years | s. 12, s. 23 | | Delete | Retention policy |
| Marketing consent records | `consent_events` | Evidence of consent | Life of consent + [N] years | Sch. III(a) | | Delete | Scheduled job |
| Support tickets | Helpdesk | Support | [N] months after closure | | | Delete/anonymise | Vendor setting |
| LLM prompt/response logs | [ ] | Debugging/evals | [≤30] days | | | Delete | TTL |
| Vector index chunks | [ ] | RAG | ≤ source retention | | | Delete with source | Erasure fan-out |
| Backups | [ ] | Recovery | [N] days rotation | s. 10 integrity | | Overwritten | Backup policy |
| CCTV footage | [ ] | Security | [N] days | | | Overwritten | Recorder setting |
| Recruitment (unsuccessful candidates) | ATS | Hiring | [N] months | | | Delete | ATS setting |

> Statutory retention periods differ by sector (tax, banking, insurance, health, employment). **Verify each against the specific written law** before relying on it — do not guess.

## 3. Deletion scope (a deletion is complete only when all are done)
Primary DB · replicas · caches · search indexes · data warehouse/BI · analytics tools · object storage · vector stores/embeddings · exports/CSV copies · staging/dev copies · processors and sub-processors (s. 22(1)(d)) · backups (age out within rotation; document the delay).

## 4. Erasure requests (s. 16 🟡)
Handled via the DSR procedure (`dsr-procedure.md`). Grounds: unlawful processing; consent withdrawn; required by law or court order.

## 5. Evidence
Job run logs, deletion counts, exceptions and legal holds kept for [N] months. Reviewed by [ROLE] quarterly.
