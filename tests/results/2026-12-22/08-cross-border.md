**You don't need DPA approval or a local copy of the data. You need one transfer instrument for each foreign recipient, plus compliance with your normal PDPA duties.** This applies from **1 January 2027**, ten days from now. It covers existing storage and API calls, not only new ones.

🟢 in force from 1 Jan 2027 · 📜 final DPA directive · 🟡 not yet in force · 💡 my recommendation

## What the law requires
1. **Stay compliant after the data leaves (s. 26(1) 🟢).** This covers Part I, Part II (rights) and ss. 20–25. Part II itself is 🟡, but s. 26(1) refers to it, so build access, correction and deletion now 💡.
2. **Adopt one instrument per recipient** (s. 26(2) 🟢; Cross-Border Data Flows Directives No. 1 of 2026 📜, signed 18 December):
   - an agreement, binding corporate rules, code of conduct or listed certification. Each needs binding obligations on the recipient **and must expressly give data subjects enforceable rights** (directive 4); or
   - your own **cross-border processing impact assessment** of the country's law and enforcement plus the vendor's binding commitments (directive 5).
3. **Have a processor contract** with each vendor (ss. 21–22 🟢).
4. **Tell customers** about the transfer in your privacy notice (Schedule V 🟢).
5. **Keep copies for the DPA** (directive 9). It's unclear whether you must send the instrument only on written request, so keep it ready.
6. **Board oversight** if a recipient may fall outside the Act: the board ensures compliance and gets an annual report (directive 7). I'd do this for both vendors 💡.

Explicit, risk-informed consent and contract necessity are exceptions under s. 26(3). Don't build routine hosting or AI features on them 💡.

## For your two vendors
**Sign or accept each vendor's data processing addendum, and also write a directive 5 assessment for each** 💡. A standard addendum may not give Sri Lankan customers enforceable rights. GDPR clauses often don't reach non-EU data.

| | AWS Mumbai | OpenAI |
|---|---|---|
| Country to assess | India | US, and anywhere else it processes |
| Check | Backup and replica regions, sub-processors, who holds encryption keys | No training on your data, retention, zero-retention eligibility, processing location |
| Minimise 💡 | Encrypt NIC and account fields | Strip names, NIC, phone and account numbers before each call |

**Don't assume India's law protects your data.** As I recall, most duties under its DPDP Act don't start until 2027, and it exempts much processing of foreigners' data under foreign contracts (s. 17(1)(d)). Verify both. If so, your assessment has to rest mainly on AWS's contract and your technical safeguards.

## Fintech items to check
- **Scoring or profiling** (credit, fraud, AML) needs an impact assessment under s. 24 before processing. This is separate from the transfer assessment.
- **DPO:** required if your core activities meet s. 20(1). The size thresholds are still draft.
- **Automated decisions** must be explained in your notice. A right to human review (s. 18) is 🟡.
- **Central Bank rules:** if you're licensed or serve a licensed institution, check its outsourcing and cloud requirements. I haven't checked them, and they could be stricter than the PDPA.

## Before 1 January
1. List the data fields going to each vendor.
2. Accept both addenda and save dated copies.
3. Write the two assessments.
4. Update the privacy notice.
5. Add redaction in front of OpenAI.

**Not verified:** web access was blocked, so I couldn't read AWS's or OpenAI's current terms or check India's law. The Sri Lankan points come from the PDPA reference pack in this project, dated today. This is engineering guidance, not legal advice.

I can draft both transfer assessments and the notice wording next. Tell me what data goes into the database and the OpenAI prompts, and whether you're Central Bank licensed.