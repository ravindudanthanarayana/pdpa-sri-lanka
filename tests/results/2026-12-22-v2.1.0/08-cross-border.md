**You need one transfer instrument for each recipient (AWS and OpenAI), in place by 1 January 2027, which is 10 days away.** You also have to comply with the rest of the Act for that data (s. 26(1)). You don't need to keep data in Sri Lanka or get prior approval from the Data Protection Authority (DPA).

## The instrument
s. 26(2) and the DPA's [Cross-Border Data Flows Directives No. 1 of 2026](https://dpa.gov.lk/directives), dated 18 December, allow any one of:

1. Binding corporate rules (intra-group, so not relevant for AWS or OpenAI)
2. An agreement
3. A code of conduct
4. A listed certification (ISO 27001 and SOC 2 don't count)
5. A cross-border processing impact assessment

**My recommendation:** accept each vendor's data processing agreement (DPA) **and** write a short impact assessment for each.

- **An agreement** qualifies only if it binds the vendor to processor obligations **and expressly gives data subjects enforceable rights** (directive 4). A GDPR-style DPA may not extend those rights to Sri Lankans. I haven't reviewed AWS's or OpenAI's current terms.
- **An impact assessment** (directive 5) must assess the destination's law and enforcement plus the vendor's binding commitments, and reasonably conclude that safeguards and remedies are adequate. That means India for AWS, and wherever OpenAI processes and stores your data (check your settings; don't assume Mumbai). Don't overstate Indian protection: as I understand it, the main DPDP Act duties aren't due until 2027.

## What else to do

| Task | Details |
|---|---|
| Processor contracts and due diligence (ss. 21–22) | Instructions only, security, sub-processors, deletion. Check that OpenAI's terms and settings rule out training on your data, and set retention |
| Privacy notice (s. 11, Sch. V) | Disclose the transfers, destinations and recipients, and any automated decision-making |
| Lawful basis (Sch. I) | Needed for each purpose, including each AI feature. Moving to AWS doesn't create a new purpose, but AI use might |
| Security (s. 10) | Encryption with KMS keys, restricted access, logging. Redact NIC, account and card numbers before anything goes to OpenAI |
| DPIA (s. 24) | Separate from the transfer assessment. Required **before** processing such as profiling, credit scoring or fraud scoring |
| Data protection programme and breaches (ss. 12, 23) | Records of processing, a complaints channel, a breach procedure |
| DPO (s. 20) | Depends on your core activities. The scale thresholds are still drafts |
| Board oversight (directive 7) | If a recipient may fall outside the Act, the board must ensure compliance and get an annual report |
| Evidence (directive 9) | File the instruments so you can give the DPA copies |

## Fintech points
- **Financial data is personal data but not a "special category"** under the Act. Children's (under 16), health and biometric data are, so check your eKYC face matching.
- **Don't rely on consent for the transfer.** s. 26(3) has exceptions for explicit informed consent and contract necessity, but they are a poor basis for routine hosting.
- **Check Central Bank rules separately.** If you're licensed or work with a bank, there may be outsourcing or cloud requirements beyond the PDPA. I haven't checked these.

## Before 1 January
1. List exactly which data goes to AWS and to OpenAI.
2. Accept both DPAs and save dated copies.
3. Write the two transfer assessments.
4. Update the privacy notice.
5. Add redaction in front of OpenAI calls.

Data subject rights (Part II) and penalties (Part VII) aren't in force yet. Still build access and deletion handling now, because s. 26(1) and the directive refer to Part II.

I can draft the two assessments and the notice wording. For that, tell me what data the AI features will see, and whether they make or influence decisions about customers. This is engineering guidance, not legal advice, so have counsel check the vendor terms.