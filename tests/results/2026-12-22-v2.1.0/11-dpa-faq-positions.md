**No DPA approval, no requirement to keep data in Sri Lanka, and no portability right. There are no final compliance rules or regulations, but there is a final cross-border directive that applies to your AWS Singapore setup.** The core duties, including the transfer rule, start on **1 January 2027**, 10 days from now (Gazette 2498/16).

| Question | Answer |
|---|---|
| Prior DPA approval to transfer abroad? | **No.** But you need a transfer safeguard in place first. |
| Must data stay in Sri Lanka? | **No.** The PDPA has no localisation requirement for a private company like yours. |
| Right to data portability? | **No.** The Act doesn't provide one. |
| Final DPA rules or regulations to follow? | **No rules or regulations imposing compliance duties.** There is one final **directive** you must follow. |

**Transfers and hosting** (s. 26 as amended in 2025; DPA FAQ N.1 and N.3, which is official guidance but not binding)

Under the Cross-Border Data Flows Directives No. 1 of 2026 (18 December 2026), adopt one of:
- binding corporate rules
- an agreement
- a code of conduct
- a certification listed in the directive's Schedule
- a cross-border processing impact assessment

You also still have to comply with the Act's other processing duties (s. 26(1)). There are limited exceptions in s. 26(3), such as explicit consent after explaining the risks, but I wouldn't build routine hosting on them.

**What to do for AWS:**
1. Check that your AWS data processing terms impose binding processor obligations **and give data subjects enforceable rights** (directive 4). Confirm those rights cover people in Sri Lanka.
2. If they don't clearly do so, document an impact assessment covering Singapore's law and AWS's commitments (directive 5). ISO 27001 or SOC 2 support it but don't replace it.
3. Disclose the transfer in your privacy notice (Schedule V 1(h)).
4. Keep a copy of whatever you rely on, ready for the DPA (directive 9).

Do the same for any other vendor that processes your data abroad, such as email, analytics or AI APIs.

**Portability** (FAQ I.10)

A data export feature is optional. The Act does provide access, correction, erasure and related rights, but that part (Part II) is **not yet in force**. Still build the handling for them: your privacy notice and data protection programme, both required from 1 January, already refer to those rights.

**Rules and regulations**

- The only final **rules** I know of (No. 1 of 2025) cover the DPA's own staffing.
- Breach notification (including the 72-hour deadline), impact assessments and DPO thresholds are still **2024 drafts**. They're sensible to plan around, but they aren't law.
- The Act itself still binds you from 1 January, whether or not those are finalised.

This reflects sources checked as of today, 22 December 2026. It covers the PDPA only, not sector rules or customer contracts that might require local hosting. It's engineering guidance, not legal advice.

I can draft the cross-border assessment for AWS Singapore if you'd like.