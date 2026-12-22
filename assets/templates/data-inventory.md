<!--
Records of processing — the "duly catalogued records" required by PDPA s. 12(1)(a)
to demonstrate how ss. 5–11 are implemented. Also feeds the privacy notice (s. 11), DPIA (s. 24),
and cross-border instruments (s. 26). Keep it in the repo (e.g. docs/privacy/data-inventory.md) and review it each release. Not legal advice.
-->

# Data Inventory — [SYSTEM NAME]

Owner: [NAME/ROLE] · Last reviewed: [DATE] · Controller: [ENTITY] · DPO: [NAME or N/A]
Our role: ☐ Controller ☐ Processor for [CLIENT] ☐ Joint controller with [ENTITY]

## A. Processing activities

| # | Activity / purpose (s. 6) | Data subjects | Personal data fields | Special category? (s. 56) | Lawful basis (Sch. I / II) | Source | Systems / tables | Access (roles) | Retention (s. 9) | Deletion method |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | User account management | Customers | name, email, phone | No | Contract Sch. I(b) | User | `users` (Postgres) | app, support | account life + 6 mo | nightly purge job |
| 2 | Identity verification | Customers | NIC no. | No | Legal obligation Sch. I(c) | User | `kyc.nic_enc` (field-encrypted) | compliance | 5 yrs (law X) | scheduled delete |
| 3 | Marketing SMS | Opted-in customers | phone, consent record | No | Consent Sch. I(a) + Sch. III | User | `consents`, SMS vendor | marketing | until withdrawn | unsubscribe → suppress |
| 4 | [Student progress tracking] | [Children <16] | [grades, attendance] | **Yes (child)** | [Parent consent Sch. II(a)] | [School] | [...] | [...] | [...] | [...] |

## B. Processors and sub-processors (ss. 21–22)

| Vendor | Service | Data shared | Region / country | Processor agreement signed? (date, link) | Transfer instrument (s. 26(2); 2026 Directive: agreement / BCRs / code / certification / dir. 5 assessment) | Breach-notice clause? |
|---|---|---|---|---|---|---|
| [Supabase] | DB + auth | all account data | [Singapore] | ☐ / [link] | Agreement (check dir. 4) + dir. 5 assessment | ☐ |
| [Resend] | email | email, name | [USA] | ☐ | | ☐ |
| [Anthropic/OpenAI] | AI features | [prompt contents] | [USA] | ☐ | | ☐ |

## C. Cross-border flows (s. 26)

| Flow | From → To | Data | Basis: s. 26(1)+(2) instrument, or s. 26(3) derogation | Cross-border assessment link |
|---|---|---|---|---|

## D. Security measures (s. 10)

- Encryption in transit: [TLS 1.2+]
- Encryption at rest: [managed DB encryption; field-level for NIC/health]
- Access control: [RBAC, MFA for admins, RLS policies]
- Logging & monitoring: [audit log of admin reads/exports; alerting]
- Pseudonymisation/anonymisation: [analytics uses hashed IDs]
- Backups: [frequency, retention N days, encrypted]

## E. DPIA register (s. 24)

| Activity | Trigger (24(1)(a)/(b)/(c), or risk score ≥10 📝) | DPIA date | Re-assessed after change? | Link |
|---|---|---|---|---|

## F. Programme items (s. 12)

- Complaints channel: [privacy@…] (s. 12(1)(f))
- Breach detection & runbook: [link] (s. 12(1)(f), s. 23)
- Rights-request process: [link] (s. 12(1)(h))
- Review cadence: [quarterly] (s. 12(1)(g))
- Privacy notice versions: [link]
