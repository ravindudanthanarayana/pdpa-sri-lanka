# DPIA: automated tutor suspension (`tutor_ratings.ai_risk_flag`), LankaLearn

**Verdict: do not run automatic suspension in its current design.** Change it so the model only opens a case and a person decides. Part I and Part III of the PDPA, including the DPIA duty (s. 24), start on **1 January 2027**, 10 days from now.

**Status: draft, not ready to sign.** The only trace of this feature I found is the column and its comment (`db/schema.sql:33`). I found no model, nightly job, suspension logic or appeal path, so those parts are marked `[TODO]` or "assumed". Engineering guidance, not legal advice.

Markers: 🟢 in force from 1 Jan 2027 · 🟡 not yet in force · 📜 final DPA instrument · 📝 DPA draft · 💡 recommendation

## 0. Cover

| | |
|---|---|
| Controller | LankaLearn `[TODO: legal entity, address]` |
| Person responsible | `[TODO: name, email, phone]` |
| DPO | `[TODO]`. s. 24(3) 🟢 requires you to seek a DPO's assistance; the role can be outsourced (s. 56) |
| Date / version | 22 December 2026 / v0.1 |
| Trigger | s. 24(1)(a) 🟢: systematic and extensive evaluation, including profiling. Risk scores also exceed the 📝 draft threshold of 10 |

## 1. Background

- **Processing:** a nightly model sets `ai_risk_flag`, and a flagged tutor is suspended automatically.
- **Purpose:** `[TODO]`. "Risk" is undefined: child safety, fraud, or teaching quality? Each needs different inputs, thresholds and response times. s. 6 🟢 requires a specified, explicit purpose.
- **Intended benefit (assumed):** protecting students from unsafe or unsuitable tutors.
- **Owner, people consulted, processors, external experts:** `[TODO]`. Tutors and parents should be consulted 💡.

## 2. The processing

**Data**

| Data | Source | Note |
|---|---|---|
| `tutor_id`, `score`, `ai_risk_flag`, `created_at` | `db/schema.sql:28-35` | Evaluation of an identified tutor |
| `student_id` | same | Links each row to a child. Students are mostly 10–15 (`db/schema.sql:21`), and all data about under-16s is special category (s. 56) |
| Other model inputs | `[TODO]` | Chat messages, session notes and `learning_difficulty_notes` exist in the system; whether the model reads them is unknown |
| Suspension state, reasons, model version | **Not in the schema** | No record of why or when someone was suspended |

**Data subjects:** tutors and students. Numbers: `[TODO]`.

**Flow (assumed):** ratings are collected, the model runs nightly, the flag is written to a rating row, and the tutor is suspended.

**Open design questions**
- The flag sits on one tutor–student rating, but suspension applies to the whole tutor. Does a single `true` suspend?
- What does `NULL` mean?
- Does the flag ever clear, and who can reverse a suspension?
- Is the model in-house or a vendor's?

**Access, sharing and retention:** `[TODO]`. No retention period or deletion job was found for ratings.

**Location:** `infra/main.tf` places an RDS PostgreSQL instance in `ap-southeast-1` (Singapore). I assume it holds this table.

## 3. Part I obligations 🟢

| Obligation | Gap or risk | Required measure |
|---|---|---|
| s. 5 Lawful basis, tutor data | None recorded | Sch. I(b) contract or I(f) legitimate interests, with a written balancing test |
| s. 5 Lawful basis, child-linked data | Sch. II has no contract or legitimate-interests condition. No parental consent flow was found | Parent or guardian consent (Sch. II(a), Sch. III), or another Sch. II condition confirmed by counsel. Otherwise keep child-linked data out of the model |
| s. 6 Purpose | "Risk" undefined | Write the definition and prohibit other uses of the flag |
| s. 7 Minimisation | Inputs unknown | Allow-list the features. Exclude religion, NIC, address and learning-difficulty notes |
| s. 8 Accuracy | A model prediction is stored as a bare true/false fact | Store it as a prediction with reasons and model version; validate it; correct errors |
| s. 9 Retention | No limit | Set periods for flags and cases, for example 12 months after closure for dismissed ones 💡 |
| s. 10 Security | See below | Fix before relying on the flag |
| s. 11, Sch. V Transparency | No notice about automated decisions found; the signup form (`app/signup/page.tsx`) gives none | Sch. V 1(m): the logic, significance and consequences. Also purposes, basis, retention, recipients, transfers and the right to complain |
| s. 12 Management programme | No records, oversight or complaint route found | Record of processing, named owner, complaint channel, periodic model review |

**Security findings that affect this feature.** Anyone who can write to the database can suspend or reinstate a tutor.

- The database is publicly accessible and unencrypted, with a hard-coded password (`infra/main.tf`, `aws_db_instance.main`).
- Port 5432 is open to `0.0.0.0/0` (`infra/main.tf`, `aws_security_group_rule.db_open`), assuming that security group protects this database.
- `GET /users/:id` has no authentication and returns the whole user row (`src/routes/users.ts:25`).
- Full request bodies are logged and stored (`src/routes/users.ts:9-13`).

## 4. Data subject rights (Part II 🟡)

Part II is not yet in force, but s. 24(1) requires the DPIA to assess it, and s. 12(1)(h) 🟢 requires your programme to facilitate these rights.

| Right | Current gap | Measure |
|---|---|---|
| s. 13 Access | A tutor cannot see the flag or reasons | Case view and export, protecting other people's identities |
| s. 14 Withdraw / object | No route | Objection channel; handle a parent's withdrawal of consent in model inputs |
| s. 15 Rectify | Wrong ratings cannot be contested | Dispute process, then re-score |
| s. 16 Erase | No deletion path | Delete inputs and derived flags where s. 16 applies |
| s. 18 Review | No human review | Human review with power to overturn |
| s. 19 Appeal | No refusal notice | State the right to appeal to the Authority |

**On s. 18:** it covers solely automated decisions with an "irreversible and continuous impact" on rights under the Constitution or written law. An indefinite suspension that costs someone their income could meet that test. The contract exception (s. 18(2)(d)) does not apply to special category data, so do not rely on it if child-linked data drives the decision.

## 5. Risks of harm

Probability × impact, each 1–5, using the 📝 draft matrix. These scores are my judgement, not measurements: I have no accuracy data. Residual scores assume every measure in section 8 is in place.

| # | Risk | P × I | Mitigation | Residual |
|---|---|---|---|---|
| R1 | Wrongful suspension: lost income and work | 4×4 = **16 Very high** | Human decides; reasons; appeal | 2×4 = 8 Medium |
| R2 | Reputational damage from being labelled a "risk" | 3×4 = **12 High** | Restricted access; neutral wording; no disclosure before a decision | 2×4 = 8 Medium |
| R3 | Bias against tutors by language, religion, ethnicity, gender, disability or region, including through proxies | 3×4 = **12 High** | Feature allow-list; error rates compared across groups | 2×4 = 8 Medium |
| R4 | Manipulation: a retaliatory or coordinated low rating triggers suspension | 4×4 = **16 Very high** | Minimum evidence threshold; one rating never suffices; anomaly checks | 2×4 = 8 Medium |
| R5 | No way to understand or challenge the decision | 5×4 = **20 Extreme** | Notice, reasons, review and appeal | 2×3 = 6 Medium |
| R6 | Tampering or exposure through the security gaps above | 4×4 = **16 Very high** | Close the database, encrypt, rotate credentials, authorise and audit writes | 2×4 = 8 Medium |
| R7 | Children's data used without a valid condition | 4×4 = **16 Very high** | Parental consent or exclude the data | 2×4 = 8 Medium |
| R8 | A risky tutor is missed, or review delays action | 3×5 = **15 Very high** | Separate safeguarding report route; urgent review target; do not rely on the model alone | 2×5 = 10 High |

R8 is why removing automation is not enough by itself: the review queue must be staffed. It stays High and needs explicit sign-off.

## 6. Cross-border transfer (s. 26 🟢)

| Recipient | Country | Data | Instrument | Status |
|---|---|---|---|---|
| AWS (assumed host) | Singapore | Ratings, flags, linked users and students | `[TODO]` one under 📜 Directives No. 1 of 2026, such as an agreement meeting directive 4 (binding obligations and enforceable data-subject rights) or a directive 5 assessment | Not evidenced |
| Model vendor, if any | `[TODO]` | `[TODO]` | Same, plus a processor contract (s. 21(1)(b)) | Unknown |

## 7. Consultation with the Authority (s. 25(7))

Not required on the facts known: this is not processing for national security, public order or public health. Keep this DPIA ready to produce on written request (s. 24(5)).

## 8. Conclusion and required measures

**Residual risk is not acceptable today.** s. 25(1) 🟢 requires mitigation before processing where the DPIA indicates a likely risk of harm.

**Before 1 January 2027**
1. Turn off automatic suspension. The model opens a case; a trained reviewer with authority to overturn it decides.
2. Review every tutor currently suspended by the flag.
3. Close public database access and rotate the password.
4. Define "risk", fix the input list, and settle the lawful basis for child-linked data. Exclude that data until you have.
5. Publish the automated-processing notice and an appeal channel.
6. Put the transfer instrument in place and get DPO advice.

A starting migration (proposed, not applied):

```sql
create table tutor_risk_cases (
  id              bigserial primary key,
  tutor_id        uuid not null references users(id),
  model_version   text not null,
  reason_codes    text[] not null,
  status          text not null default 'pending'
                  check (status in ('pending','upheld','dismissed')),
  reviewer_id     uuid references users(id),
  decision_reason text,
  decided_at      timestamptz,
  notified_at     timestamptz,
  created_at      timestamptz not null default now(),
  check (status = 'pending'
         or (reviewer_id is not null and decision_reason is not null and decided_at is not null))
);
```

Suspension code should act only on an `upheld` case, never on `ai_risk_flag`. A reviewer who simply approves every flag is not meaningful review, so track the overturn rate 💡.

**Before relying on the model long term 💡:** validate false-positive and false-negative rates, test for group bias, set review time targets, and monitor drift.

**Review trigger:** any change in method, technology or process requires a fresh DPIA (s. 24(4)); also review every six months 💡.

| Sign-off | Name | Date | Signature |
|---|---|---|---|
| Responsible officer | | | |
| DPO advice | | | |
| R8 residual risk accepted by | | | |

**To finish this draft, I need:** the model and suspension code (it may be in another repository), what "risk" means, the model's inputs, whether it is already live, and how many tutors it has suspended.