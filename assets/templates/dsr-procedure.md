<!--
Data subject request (DSR) procedure — PDPA Part II ss. 13–19 as amended 2025 (🟡 NOT yet in force as of 22 Dec 2026),
s. 12(1)(h) (programme must facilitate rights — 🟢 from 1 Jan 2027), s. 12(1)(f) (complaints), s. 11(b) (written decisions),
DRAFT Rights & Appeals Regulations (proof for representatives, appeal mechanics). Letters: dsr-response-letters.md.
Data model: references/engineering/implementation-patterns.md §5. Not legal advice.
-->

# Data Subject Request Procedure — [ORGANISATION]

Version [ ] · Owner [ROLE / DPO] · Approved [DATE]

## 1. Scope — request types
| Right | Section | What we do |
|---|---|---|
| Access + Schedule V information | s. 13 | Confirm processing; provide copy + Sch. V info |
| Withdraw consent | s. 14(1) | Stop consent-based processing; past processing stays lawful |
| Object / refrain from processing | s. 14(2) | For processing on Sch. I(e)/(f) or Sch. II(f) |
| Rectify / complete | s. 15 | Without undue delay; if under legal/court evidentiary hold → refrain from processing instead |
| Erase | s. 16 | Where unlawful, consent withdrawn, or required by law/court |
| Review automated decision | s. 18 | Human review of solely automated, irreversible & continuous impact decisions (s. 18(2) exceptions) |

## 2. Intake
- Channels: [privacy@…, in-app form, post to ADDRESS]. Requests are **written** (s. 13–16 "written request"; "written" includes electronic, s. 56).
- Log every request in the DSR register on receipt (`dsr_requests`): type, requester type, received date, **due date = +1 month**.
- Acknowledge within [2] working days.

## 3. Identity and authority (s. 17(4), (5))
- Verify proportionately (match account login, or ask for minimal extra info). Do not collect more than needed. Checks must not be excessive or designed to deter requests (📘 DPA FAQ I.11).
- Note: the PDPA has **no data portability right** (📘 FAQ I.10). Treat "send my data to another provider" as an access request (s. 13).
- Representatives (s. 17(5)) — proof (📝 draft regs reg 2): parent/guardian of minor → birth certificate or guardianship document; court-appointed guardian/administrator → court order; authorised agent → written authorisation; heir (within 10 years of death) → death certificate + proof of heirship.

## 4. Timeline (amended s. 17)
| Day | Action |
|---|---|
| 0 | Received & logged |
| ≤ 1 month | Written decision (grant / refuse with reasons) — s. 17(1) |
| Before 1 month expires | If more time needed: notify extension with reasons — s. 17(1B) |
| ≤ 3 months from receipt | Absolute maximum with extension — s. 17(1A) |

## 5. Fulfilment
- Search all systems listed in the data inventory (DB, storage, analytics, support, CRM, logs, vector stores, processors).
- Instruct processors to act (s. 22(1)); track their confirmations.
- Access responses: secure delivery (password-protected or authenticated download); redact third-party data (s. 17(2)(e)).

## 6. Refusal (s. 17(2))
Only on: (a) national security; (b) public order; (c) inquiry/investigation under written law; (d) crime prevention/prosecution; (e) rights and freedoms of others; (f) technical/operational feasibility*; (g) inability to verify identity*; (h) requirement to process under written law. *(f)/(g) subject to s. 17(4).
- Give reasons unless prohibited by law (s. 17(1)(b)); **record reasons** and provide to DPA on request (s. 17(3)); **inform of the right to appeal** to the Authority (s. 17(1C), s. 19).

## 7. Fees
Free of charge (s. 17(6)). Fees only under criteria set by Authority rules — none in force as of 22 Dec 2026.

## 8. Appeals (s. 19)
The data subject may appeal refusals to the DPA (form/period to be prescribed; 📝 draft: within 3 months). Keep the full file ready. Further appeal to Court of Appeal within 30 days of the Authority's decision (s. 19(5)).

## 9. Metrics & review
Monthly: requests by type, on-time rate, extensions, refusals by ground. Reviewed by [DPO] (s. 12(1)(g)).
