# Glossary (with GDPR / India DPDP equivalents) and common developer questions

## Glossary

| PDPA term (s. 56) | Plain meaning | GDPR | India DPDP |
|---|---|---|---|
| Personal data | Anything that can identify a person directly or indirectly (name, ID number, financial data, location, online identifier, or physical, genetic, economic, cultural or social factors) | Personal data | Digital personal data (DPDP covers digital only; PDPA covers all forms) |
| Data subject | The person the data is about, **alive or deceased** | Data subject | Data principal |
| Controller | Decides the purposes and means of processing | Controller | Data fiduciary |
| Processor | A separate entity processing on the controller's behalf (not employees or internal departments) | Processor | Data processor |
| Joint controllers | Two or more controllers deciding jointly (s. 21(2)) | Joint controllers | — |
| Sub processor | A processor engaged by a processor (s. 22(3)) | Sub-processor | — |
| Special categories | Race or ethnicity (incl. photos indicating it), political opinions, religious or philosophical beliefs, genetic data, biometrics for unique ID, health, sex life or orientation, criminal data, **any data relating to a child** | Special categories (+ Art. 10 criminal) | — (children handled separately) |
| Child | Under **16** | Under 16 by default (13–16 by member state) | Under 18 |
| Consent | Freely given, specific, informed, unambiguous; written declaration or affirmative action | Same idea | Free, specific, informed, unconditional, unambiguous, clear affirmative action |
| Profiling | Evaluating, analysing or predicting work performance, economic situation, health, preferences, interests, credibility, behaviour, habits, location or movements | Profiling | — |
| Pseudonymisation | Data can't identify someone without separately kept extra info | Same | — |
| Anonymise | **Permanent** removal of identifiers so the data no longer relates to an identifiable person | Anonymisation | — |
| Personal data breach | Accidental or unlawful destruction, loss, alteration, unauthorised disclosure or access | Same | Personal data breach |
| Cross-border data flow | Moving personal data out of Sri Lanka for processing in another country | International transfer | Transfer outside India |
| Cross-border processing impact assessment | The sender's assessment of the third country's law and enforcement plus the recipient's binding commitments (2026 Directive, directive 5) | Transfer impact assessment (TIA) | — |
| Automated processing | Processing that involves no manual processing (s. 56) | Solely automated processing (Art. 22) | — |
| Biometric data | Data from technical processing of physical, physiological or behavioural traits that allows or confirms unique identification (face images, fingerprints, iris) (s. 56) | Biometric data | — |
| Data Protection Management Programme | Internal controls and records to demonstrate compliance (s. 12) | Accountability (Art. 5(2), 24, 30) | — |
| PDPIA / DPIA | Personal data protection impact assessment (s. 24) | DPIA | DPIA (for Significant Data Fiduciaries) |
| DPO | Data Protection Officer (s. 20); can be outsourced | DPO | DPO (Significant Data Fiduciaries) |
| Data Protection Authority (DPA) | Sri Lanka's regulator, BMICH Colombo 07, info@dpa.gov.lk, dpa.gov.lk. ("DPA" in this skill means the Authority; a contract with a processor is called a *processor agreement* or *data processing agreement*.) | Supervisory authority | Data Protection Board |
| Public authority | Ministry, department, Provincial Council, local authority (2025: **excludes** public corporations and Companies Act companies) | Public authority | State |

## Common developer questions

Each answer cites the section(s). Check `references/legal/commencement-status.md` before saying anything is "required" today.

**Can I store NIC numbers?**
Yes, if you have a lawful basis (s. 5) and the NIC is actually necessary for the purpose (s. 7: adequate, relevant, proportionate). It is an "identification number" (personal data). It is not a special category by itself. Store it encrypted at the field level (s. 10), mask it in UIs and logs, and set retention (s. 9). Don't collect it "just in case". If you only need to dedupe users, store a keyed hash.

**Do I need consent for everything?**
No. Consent is one of six Schedule I bases. Most core app data runs on **contract** (Sch. I(b)). Security and anti-fraud can use **legitimate interests** (Sch. I(f), (h)(iii)–(iv)). Use consent for optional things: marketing, optional analytics or tracking, sharing with partners, and special-category data where no other Schedule II condition fits.

**Is a cookie or analytics ID personal data?**
An "online identifier" is listed explicitly in the definition of personal data (s. 56). Analytics that tracks individuals across sessions is processing personal data, and internet tracking or profiling is "monitoring" under the 📝 draft DPO regulations.

**My users are school students. What changes?**
Data relating to a **child (<16)** is a **special category** (s. 56). You need a Schedule II condition, and if relying on consent, it must be **parent or guardian consent** (Sch. II(a)). Legitimate interests is weaker where the person is a child (Sch. I(f)). Expect a DPIA if you profile students' performance (s. 24(1)(a)). Large-scale child-data processing may need a DPO (s. 20(1)(b)(ii)).

**What about data of people who have died?**
Still covered ("alive or deceased", s. 56). Heirs can exercise rights for 10 years after death (s. 17(5)(d)) once Part II is in force.

**I host on AWS Singapore / Supabase / Vercel. Is that illegal now?**
No. The 2025 amendment allows cross-border flows if you stay compliant (s. 26(1)) and adopt one of the instruments in the **final Cross-Border Data Flows Directives No. 1 of 2026** (s. 26(2)): BCRs, an agreement, a code of conduct, a scheduled certification, or a cross-border processing impact assessment. In practice: accept or sign the vendor's DPA, check it against directive 4 (binding processor obligations, plus enforceable rights for data subjects), write a cross-border processing impact assessment (directive 5) where the DPA may fall short, keep copies ready for the DPA (directive 9), and disclose the transfer in the privacy notice (Sch. V 1(h)). See `references/engineering/cross-border-and-hosting.md`.

**Is there a final rule on which transfer instruments count?**
Yes. 📜 Directives No. 1 of 2026 (18 Dec 2026) replaces the 2024 draft. Board resolutions are no longer an instrument, and the draft's 3-year delay is gone. See `references/legal/dpa-instruments.md` §A.

**Can I send user data to an LLM API (OpenAI, Anthropic, Gemini)?**
Yes, if the purpose is lawful and disclosed (ss. 5, 6, Sch. V 1(c), (g), (h)), you send only what the task needs (s. 7), the vendor is bound as a processor by contract (s. 21(1)(b)), and the cross-border instrument is in place (s. 26(2) + the 2026 Directive). Check the vendor's training and retention terms; using data for the vendor's own training would make it a controller for that use (s. 22(2)). See `references/ai/ai-and-emerging-tech.md`.

**Can I train or fine-tune a model on my users' data?**
Only for a purpose that is compatible with the one you collected for, or that has a new basis and notice (s. 6(1), Sch. V item 2). Training is "processing". Anonymised data (permanent removal of identifiers, s. 56) is outside the Act; pseudonymised data is not. Expect a DPIA if the model evaluates or profiles people (s. 24(1)(a)). See `references/ai/ai-and-emerging-tech.md` §5.

**Is face recognition allowed?**
Biometric data used to uniquely identify a person is a **special category** (s. 56). You need a Schedule II condition, usually explicit consent (Sch. II(a)), or parent consent for a child. Monitoring publicly accessible areas requires a DPIA before you start (s. 24(1)(b)). Offer a non-biometric alternative so consent is free (Sch. III(c)) 💡.

**I'm a freelancer building a system for a client. Who is responsible?**
Usually the client is the **controller** and you are the **processor** while you host or operate it (s. 56, s. 22). If you only write code and hand it over, never touching live data, you may not be processing at all. As processor you must act on written instructions, keep staff confidential, allow audits, and delete or return data at the end (s. 22(1)). Put this in your contract (s. 21(1)(b)).

**Do I need a DPO?**
Only in the s. 20(1) cases: Ministries and departments; core activities with large-scale regular and systematic monitoring; large-scale special-category processing; or risky categories set by DPA guidelines. 📝 Draft indicators: ≥25,000 data subjects or ≥20 people processing. It can be outsourced.

**What is the breach-notification deadline?**
s. 23 says the DPA will set it by rules. The 📝 **draft** rules say **72 hours** (where feasible) for breaches that aren't low-risk, with users told at the same time if the risk is high. Design for 72 hours.

**Can I charge users for data requests?**
No by default. Amended s. 17(6) makes requests free. Fees only under criteria the DPA sets by rules.

**How fast must I answer a data request?**
One month, extendable by two more months (three months total), with notice before the first month ends (amended s. 17(1)–(1B)). Part II is not yet in force, but build for this.

**What are the fines?**
s. 38 (Part VII, **not yet in force**): up to **Rs. 10 million per non-compliance** with a DPA directive, doubled for repeat non-compliance, and directors and officers can be personally liable unless they show due diligence. Already in force (Part V): the DPA can inquire and issue binding directives to stop, fix, or **pay compensation** (s. 35).

**Does the PDPA apply to a foreign company?**
Yes, if it offers goods or services to people in Sri Lanka, or specifically monitors their behaviour in Sri Lanka (s. 2(1)(b)(iii)–(iv)).

**Is a PDPA-compliant privacy policy enough?**
No. The Act requires actual controls: lawful basis per purpose, minimisation, retention enforcement, security, records, processor contracts, DPIAs, and breach handling. The policy is just s. 11.

### From the DPA's official FAQ (📘 guidance, checked against the Act)

The DPA publishes 93 FAQs at https://dpa.gov.lk/faqs.php. The full digest, with every point checked against the Act, is in `references/legal/dpa-instruments.md` §B. The questions developers ask most:

**Do we have to store data in Sri Lanka?**
No. The Act has no data-localisation requirement (FAQ N.1). Local storage alone also does not meet the s. 10 security duty (N.2). Clients in regulated sectors may still impose their own localisation rules.

**Do we need DPA approval before sending data abroad?**
No prior approval (FAQ N.3). But from 1 Jan 2027 you need an instrument under 📜 Directives No. 1 of 2026, or a s. 26(3) exception, **before** the transfer.

**Must we offer data portability (export in a machine-readable format)?**
Not under the PDPA. Part II has no portability right (FAQ I.10). An export feature is still good practice 💡, and it makes access requests (s. 13 🟡) easy to answer.

**Is encryption legally mandatory?**
Not in every case. s. 10 requires "appropriate" technical and organisational measures and lists encryption and pseudonymisation as examples; the DPA reads this as risk-based (FAQ H.8). For NIC numbers, health, biometric, financial or children's data, encryption is the expected control 💡. Encrypted data is also central to the 📝 draft breach rules' low-risk test.

**Do we need consent to keep KYC records?**
No. Data you must collect for KYC or customer due diligence rests on the legal-obligation basis (Sch. I), not consent (FAQ E.6). Notice, minimisation, purpose limitation and security still apply.

**Can we monitor employees' network use?**
For network security, yes, on legitimate interests, if the monitoring is necessary, proportionate and disclosed to staff, and not reused for unrelated purposes (FAQ E.7). Systematic monitoring at scale may require a DPO and a DPIA (ss. 20, 24).

**Is there a national Do-Not-Call list?**
No (FAQ H.15). Keep your own suppression list of opt-outs. Part IV (s. 27, marketing messages) is 🟡 not yet in force, but the DPA expects prior consent and an opt-out in every message (H.13).

**Can directors be personally liable?**
Yes, once Part VII is in force (🟡). Under s. 38(6), every director and responsible officer is liable for a penalty **unless they prove** they did not know of the failure or exercised all due care and diligence. That reverse burden is stricter than the FAQ's wording (O.4). Keep evidence of board oversight of the DPMP.

**Do we need to submit our DPIA to the DPA?**
Not routinely. Give it to the Authority when it asks in writing (amended s. 24(5); FAQ L.5). Prior consultation is needed only for national security, public order or public health processing (s. 25(7); FAQ L.6).
