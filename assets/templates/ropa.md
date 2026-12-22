<!--
Record of Processing Activities (ROPA) — organisation-level register of processing activities.
Supports PDPA s. 12(1)(a) "duly catalogued records" demonstrating implementation of ss. 5–11, and the
DRAFT DPA DPMP Guidelines (2024) §3.1 minimum records. One row per processing ACTIVITY (business purpose),
across all systems. For field/table-level detail of one system use data-inventory.md. Not legal advice.
-->

# Record of Processing Activities — [ORGANISATION]

Controller: [LEGAL NAME, ADDRESS] · DPO: [NAME, CONTACT] / N/A (s. 20) · Owner: [ROLE] · Version [ ] · Last reviewed [DATE] · Review cadence: [quarterly] (s. 12(1)(g))

## 1. Processing activities

| ID | Activity & purpose (s. 6) | Business owner | Data subjects | Personal data categories | Special categories / children (s. 56) | Lawful basis (Sch. I) + Sch. II condition | Consent evidence (Sch. III(a)) | Source (direct / other → Sch. V items 4–5) | Systems | Recipients & processors (s. 21) | Cross-border: country + instrument (s. 26; 2026 Directive) | Retention & who approved it (s. 9) | Security measures (s. 10) | DPIA? (s. 24) | Automated decisions / profiling (s. 18, Sch. V 1(m)) | Notice ref (s. 11) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PA-01 | Customer onboarding & account management | | Customers | identity, contact | No | Contract Sch. I(b) | n/a | Direct | App DB | Hosting | [SG – agreement] | Life of account + [N] mo · approved by [ ] | Encryption, RBAC | No | No | v[ ] §2 |
| PA-02 | Marketing communications | | Opted-in customers | contact, preferences | No | Consent Sch. I(a) | consent_events table | Direct | CRM, SMS gateway | [vendors] | | Until withdrawn | | No | Segmentation only | |
| PA-03 | Payroll & HR | | Employees | identity, bank, salary, health (sick leave) | **Yes (health)** | Legal obligation Sch. I(c) + Sch. II(b) employment | n/a | Direct | HRIS | Payroll vendor | | [statutory period] | | | No | Staff notice |
| PA-04 | Fraud detection | | Customers | device, IP, transaction | No | Legitimate interests Sch. I(f)/(h)(iii) | n/a | Direct | Risk engine | | | | | **Yes (profiling)** | Yes — review path | |

## 2. Minimisation reasoning (s. 7; draft DPMP §3.1)
| Activity | Fields collected | Why each is necessary | Alternatives rejected |
|---|---|---|---|

## 3. Accuracy processes (s. 8)
| Activity | How data is kept up to date | Frequency |
|---|---|---|

## 4. Legitimate-interest assessments (Sch. I(f))
| Activity | Interest pursued | Necessity | Balancing vs data subjects (extra weight if children) | Conclusion |
|---|---|---|---|---|

## 5. Change log
| Date | Change | By |
|---|---|---|
