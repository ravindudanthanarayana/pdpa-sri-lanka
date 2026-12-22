# PDPA → engineering checklist

Each legal duty is translated into concrete things to check in code, schemas, infrastructure and product. Use this file for code reviews (Workflow 1) and feature design (Workflow 2).

**Legend:** 🟢 in force from 1 Jan 2027 · 🟡 not yet in force (build now; it will be switched on by a future Gazette) · 📜 final DPA instrument · 📘 official DPA guidance (FAQ, circulars; not binding) · 📝 based on a DPA **draft** (direction of travel, not final) · 💡 engineering recommendation (good practice, not a legal requirement)

How to run a review with this checklist: `references/engineering/review-playbook.md`. Code for the fixes: `references/engineering/implementation-patterns.md`.

Severity used in review reports:
- **HIGH**: a likely breach of an in-force obligation, or a serious breach risk (special-category or child data exposed, no lawful basis, plaintext secrets or identifiers, PII sent to third parties without a contract).
- **MEDIUM**: missing control the Act expects (retention, notice, records, processor contract, DPIA trigger).
- **LOW**: hygiene and readiness (Part II flows, documentation, naming).

---

## 0. Scoping: does the PDPA apply? (s. 2, s. 56) 🟢

- [ ] Is any **personal data** processed? This means anything that identifies a person directly or indirectly: name, **NIC number**, passport, phone, email, address, **location**, IP address, device ID, cookie ID, online identifier, account or card number, photos, voice, biometrics, salary.
- [ ] Is processing in Sri Lanka, by a Sri Lankan person or company, or **offering services to / monitoring people in Sri Lanka** (even from abroad)? Then the PDPA applies.
- [ ] Purely personal or household use by an individual is exempt (s. 2(3)(a)). A hobby app with real users is **not** household use.
- [ ] Data about **deceased** people is covered ("data subject … alive or deceased"). Heirs can act for 10 years (s. 17(5)(d)).
- [ ] Classify each role: **controller** (decides why and how), **processor** (acts on a controller's written instructions), or joint controller. The freelancer, agency and SaaS vendor is usually a **processor**. If a processor uses the data for its own purposes, it becomes a controller for that processing (s. 22(2)).

## 1. Lawful basis (s. 5, Schedules I–IV) 🟢

- [ ] Every personal-data field and every processing purpose maps to one **Schedule I** basis: (a) consent, (b) contract, (c) legal obligation, (d) emergency, (e) public task, (f) legitimate interests.
- [ ] Prefer **contract** (b) for data strictly needed to deliver the service the user asked for. Don't use consent for what the service needs anyway (Sch. III(c) says consent tied to unnecessary data is not freely given).
- [ ] Legitimate interests (f) explicitly covers fraud prevention and network or information security, if strictly necessary (Sch. I(h)(iii)–(iv)). It is weaker where the person is a **child**.
- [ ] **Special categories** need a **Schedule II** condition: health, biometrics for unique ID, genetic data, race or ethnicity (including photos indicating it), political opinions, religious or philosophical beliefs, sex life or orientation, criminal data, **any data relating to a child (<16)**.
- [ ] Children's data: special category. Consent means **parent or guardian** consent (Sch. II(a)). Ask for age or date of birth only if needed; add a guardian-consent flow.
- [ ] KYC / customer due diligence data rests on **legal obligation** (c), not consent (📘 FAQ E.6). Employee network-security monitoring can rest on legitimate interests if it is proportionate and disclosed (📘 FAQ E.7).
- [ ] Code check: there is a `lawful_basis` / `purpose` record per processing activity (data inventory), not just "we have a privacy policy".

## 2. Consent done properly (Sch. III, s. 56 "consent") 🟢

- [ ] Consent is **freely given, specific, informed, unambiguous**, given by a written declaration or **affirmative action**. No pre-ticked boxes, no "by using this site you agree".
- [ ] Consent requests are **separate** from terms and conditions, in clear and plain language (Sch. III(b)).
- [ ] The service is not conditional on consenting to data it doesn't need (Sch. III(c)).
- [ ] Tell the user **before** consent that they can withdraw at any time (Sch. III(d)).
- [ ] **You can prove it** (Sch. III(a)): store `user_id, purpose, notice_version, granted_at, method, ip/user_agent (optional), withdrawn_at` in an append-only `consents` table (one row per purpose per grant).
- [ ] Withdrawal is as easy as giving consent, and it actually stops the processing (s. 14(1) 🟡, but needed for Sch. III(d) honesty now).
- [ ] Granular: one record per purpose (marketing SMS ≠ analytics ≠ sharing with partner).

## 3. Purpose specification and limitation (s. 6) 🟢

- [ ] Each dataset has a documented, **specific, explicit, legitimate** purpose.
- [ ] No "secondary use" without a compatible purpose: using signup data to train an ML model, selling or sharing with partners, reusing support tickets for marketing. If the purpose is new, give a new notice (Sch. V item 2) and get a new basis.
- [ ] Archiving, research and statistics are compatible only **with s. 10 safeguards** (s. 6(2)), e.g. pseudonymised analytics.

## 4. Data minimisation (s. 7) 🟢

- [ ] Every collected field is **adequate, relevant, proportionate** to the purpose. Challenge each form field: "what breaks if we don't collect this?"
- [ ] Common Sri Lankan over-collection: **NIC number** "just in case", full date of birth when only "18+" is needed, home address for a digital-only service, mother's maiden name, religion or ethnicity on generic forms, NIC copies or photos uploaded to buckets.
- [ ] Don't log full request bodies or PII. Mask phone, email and NIC in logs and analytics events.
- [ ] Prefer derived values: `is_adult` over DOB, district over full address, last 4 digits for display.
- [ ] Third-party SDKs (analytics, session replay, ads, crash reporting): configure them to not capture PII (mask inputs, disable IP collection where possible).

## 5. Accuracy (s. 8) 🟢

- [ ] Users can view and edit their profile data. Admins can correct records.
- [ ] Validation on input (NIC format, phone format) to prevent garbage.
- [ ] Stale data is refreshed or removed "without undue delay".

## 6. Retention limits (s. 9) 🟢

- [ ] Every table or bucket with personal data has a **retention period** (or criteria) written down, and it appears in the privacy notice (Sch. V 1(i)).
- [ ] An **automated deletion or anonymisation job** exists (cron, scheduled function, TTL index, S3 lifecycle rule).
- [ ] Backups: a defined backup retention so deleted data doesn't live forever in snapshots.
- [ ] Soft-delete is not deletion: `deleted_at` rows must eventually be purged or anonymised.
- [ ] Logs, analytics, data warehouses, staging copies and CSV exports have retention too.
- [ ] Legal retention duties (tax and accounting records, sector rules) are documented as the reason for keeping specific data longer.

## 7. Security: integrity and confidentiality (s. 10) 🟢

The Act names **encryption, pseudonymisation, anonymisation, access controls** as examples of "appropriate" measures. The DPA reads s. 10 as **risk-based**: no single control is mandatory everywhere (📘 FAQ H.8). Use the controls below for anything sensitive 💡.

- [ ] TLS everywhere. No personal data over plain HTTP.
- [ ] Encryption at rest (managed DB encryption) **plus** field-level encryption for high-risk fields: NIC/passport numbers, health, financial data, biometrics, children's data.
- [ ] Secrets (DB passwords, API keys) are not in the repo. Use env vars or a secret manager. Rotate any that leaked.
- [ ] **Access control:** least privilege, role-based. Admin panels are behind auth and MFA. **Supabase/Firebase: Row Level Security / security rules ON** for every table holding personal data. No public storage buckets for IDs or documents.
- [ ] No direct object references without ownership checks (IDOR), e.g. `/api/users/123` returning anyone's data.
- [ ] Audit logs: who accessed or exported personal data and when (also supports s. 12 and breach investigations).
- [ ] Pseudonymise analytics (hashed or salted IDs, keys kept separate). The draft breach rules 📝 treat properly encrypted or tokenised data with uncompromised keys as **presumed low risk**.
- [ ] Dev and staging use synthetic or anonymised data, not production dumps.
- [ ] Dependency and vulnerability scanning; patching.
- [ ] Rate limiting and bot protection on login, OTP and signup.

## 8. Transparency: privacy notice (s. 11, Schedule V) 🟢

At the point of collection, give **in writing or electronically, concise, transparent, intelligible, easily accessible**:

- [ ] (a) controller identity and contact (and representative)
- [ ] (b) DPO contact, if any
- [ ] (c) purposes **and legal basis**
- [ ] (d) the legitimate interest, if relying on Sch. I(f)
- [ ] (e) categories of data collected
- [ ] (f) right to withdraw consent and how, if consent-based
- [ ] (g) recipients and third parties (name the processors: hosting, email, SMS, payment, analytics, AI APIs)
- [ ] (h) **cross-border transfers** (where the servers are: Singapore, US, EU…)
- [ ] (i) retention period or criteria
- [ ] (j) Part II rights and how to exercise them 🟡 (state them now anyway)
- [ ] (k) right to complain to the Data Protection Authority
- [ ] (l) whether providing data is mandatory, and the consequences of not providing it
- [ ] (m) automated decision-making or profiling, with meaningful info on the logic, significance and consequences
- [ ] Data obtained **not** from the person (scraped, bought, referred, imported): also give the source, within **one month** or at first contact or first disclosure (Sch. V items 4–5).
- [ ] New purpose: new notice (Sch. V item 2).
- [ ] UX: a short notice at the form ("layered"), with a link to the full policy. Template: `assets/templates/privacy-notice.md`.

## 9. Accountability: Data Protection Management Programme (s. 12) 🟢

- [ ] **Records of processing** ("duly catalogued records", s. 12(1)(a)): a data inventory covering what data, why, basis, where stored, who has access, retention, processors, transfers. Template: `assets/templates/data-inventory.md`.
- [ ] Scaled to the organisation (s. 12(1)(b)). A 3-person startup needs a lightweight version, not nothing.
- [ ] DPIA-based safeguards (s. 12(1)(c)) — see §13.
- [ ] Owner assigned and governance (s. 12(1)(d)–(e)): someone is responsible; periodic review (s. 12(1)(g)).
- [ ] **Complaint channel** and **breach detection** mechanism (s. 12(1)(f)): a privacy@ email or form, plus monitoring and alerting.
- [ ] **Facilitates rights under ss. 13–16, 18** (s. 12(1)(h)): see §10.
- [ ] Note: s. 39(c) 🟡 lists "effectiveness of the data protection management programme" as a penalty factor, so a good programme reduces exposure.

## 10. Data subject rights machinery (Part II) 🟡 (switched on by a future Gazette; s. 12(1)(h) already expects it)

- [ ] **Access** (s. 13): export a user's data + Schedule V info. A "Download my data" button or admin export.
- [ ] **Withdraw consent / object** (s. 14): toggles that stop processing; objection handling for public-task or legitimate-interest processing.
- [ ] **Rectify / complete** (s. 15): edit flows; admin correction. If the data is under a legal hold, freeze it instead of editing.
- [ ] **Erase** (s. 16): delete or anonymise across DB, storage, search index, caches, analytics and processors; backups age out. Grounds: unlawful processing, consent withdrawn, or a legal or court order.
- [ ] **No portability right** exists in Part II (📘 FAQ I.10). A machine-readable export is optional 💡, but it doubles as the access-request (s. 13) export.
- [ ] **Automated decision review** (s. 18): human review path for solely-automated decisions with irreversible, continuous impact (credit scoring, automatic account bans, AI screening of job applicants).
- [ ] **Clock:** respond in writing **within one month**, extendable by two more months (max three) with notice before the first month ends (amended s. 17(1)–(1B)).
- [ ] **Free of charge** by default (amended s. 17(6)).
- [ ] Refusals: give reasons (unless legally prohibited), **record them** (s. 17(3)), and tell the person they can appeal to the Authority (s. 17(1C)).
- [ ] Identity verification before acting (s. 17(2)(g), (4)), without collecting excessive new data.
- [ ] Representatives: parent or guardian of a minor, court-appointed guardian, written authorisation, heir within 10 years (s. 17(5)). Store proof 📝 (draft appeals regs, reg 2).
- [ ] Track requests: `dsr_requests` table with type, received_at, due_at, status, decision, reasons, extended_at.

## 11. Data Protection Officer (s. 20) 🟢

- [ ] Required for: Ministries and government departments; or **core activities** involving regular and systematic **monitoring** at scale, **special-category processing** at scale, or risky categories set by DPA guidelines.
- [ ] 📝 Draft scale indicators: **≥25,000 data subjects** (now or within 12 months), **≥20 people processing**, volume, range of data items, geographic extent, frequency and permanence of monitoring. "Monitoring" includes geo-location tracking, metadata tracking and internet tracking or profiling.
- [ ] A DPO may be **outsourced** (s. 56 as amended). Groups can share one DPO.
- [ ] **Publish** the DPO's contact details and **tell the Authority** (s. 20(4)). Put them in the privacy notice (Sch. V 1(b)).

## 12. Processors, vendors and contracts (ss. 21–22) 🟢

As **controller** (your app uses vendors):
- [ ] Use only processors with appropriate security (s. 21(1)(a)).
- [ ] A **written contract / DPA** with every processor stating subject-matter, duration, nature and purpose, data types, categories of data subjects, and the controller's obligations (s. 21(1)(b)). Most cloud vendors offer a standard DPA. Accept or sign it and keep a copy.
- [ ] Vendor list: hosting (AWS, GCP, Azure, Supabase, Vercel, Firebase), email (SES, SendGrid, Resend), SMS gateways (Dialog, Mobitel, Notify.lk, Twilio), payments (PayHere, Stripe), analytics (GA, Mixpanel, PostHog), error tracking (Sentry), **LLM APIs** (Anthropic, OpenAI, Google), support (Intercom, Crisp).

As **processor** (freelancer, agency, B2B SaaS):
- [ ] Process **only on the controller's written instructions** (s. 22(1)(a)). Otherwise you become a controller (s. 22(2)).
- [ ] Staff and contractors bound by **confidentiality** (s. 22(1)(b)).
- [ ] Support the controller's **audits and inspections** (s. 22(1)(c)).
- [ ] **Delete or return** all data at the end of the engagement (s. 22(1)(d)). Build an offboarding and export path.
- [ ] Sub-processors get the same obligations, and you are liable for them (s. 22(3)–(4)). Keep a sub-processor list.
- [ ] Checklist template: `assets/templates/processor-agreement-checklist.md`.

## 13. DPIA (ss. 24–25) 🟢

- [ ] **Required before** processing that involves: (a) systematic and extensive evaluation, including **profiling**; (b) systematic monitoring of public spaces or telecom networks (CCTV analytics, network monitoring); (c) other activities the DPA designates by rules.
- [ ] 📝 Draft risk matrix: Probability × Impact **≥ 10** → do a PDPIA.
- [ ] Assess impact on every Part I obligation and every Part II right; list mitigations; get the DPO's help (s. 24(3)).
- [ ] **Redo** it when methodology, technology or process changes (s. 24(4)), e.g. switching to a new AI model or vendor, or adding face recognition.
- [ ] Mitigate before processing (s. 25(1)).
- [ ] Give it to the Authority **on written request** (amended s. 24(5)). Consult the Authority for s. 24(1) processing related to national security, public order or public health (s. 25(7)).
- [ ] Template: `assets/templates/dpia.md`.

## 14. Breach readiness (s. 23) 🟢 + 📝 draft rules

- [ ] Detection: logging, alerting and anomaly monitoring on auth, admin and export endpoints.
- [ ] **Runbook** with roles and a **72-hour** target to notify the Authority 📝 (where risk is not low). Notify affected users **at the same time** if risk is high.
- [ ] You can quickly answer: what data, how many people, since when, which systems, is it encrypted, are the keys safe.
- [ ] Processor contracts require vendors to tell you about breaches promptly (their breach is your breach 📝 r. 2(2)).
- [ ] Breach register kept even for low-risk incidents 📝 (r. 19).
- [ ] Template: `assets/templates/breach-runbook.md`.

## 15. Cross-border data flows (s. 26, as substituted 2025) 🟢 + 📜 Directives No. 1 of 2026

"Cross-border data flow" means moving personal data out of Sri Lanka for processing in another country. **Hosting on any foreign cloud region, or calling a foreign API with personal data, counts.**

- [ ] Allowed if you stay compliant with Part I, Part II and ss. 20–25 (s. 26(1)) **and** adopt one instrument from the 📜 2026 Directive (s. 26(2)): **BCRs, an agreement, a code of conduct, a scheduled certification** (Global CBPR, Europrivacy, accredited GDPR certification, or substantially similar), **or a cross-border processing impact assessment** (directive 2).
- [ ] An agreement, BCRs, code or certification must impose **written, binding, enforceable** processing obligations on the recipient **and expressly confer enforceable rights on data subjects** (directive 4).
- [ ] A cross-border processing impact assessment must assess the third country's law and enforcement **plus** the recipient's commitments, and reasonably conclude that the safeguards are appropriate (directive 5).
- [ ] Onward transfer to a recipient outside the Act's reach (s. 2(1)): **board oversight + annual report** (directive 7).
- [ ] Copies of instruments (and any annual reports) are **ready to give the DPA** (directive 9).
- [ ] Practical baseline: **vendor processor agreement signed**, checked against directive 4 + **a cross-border processing impact assessment per vendor and region** + **privacy notice discloses the transfer** (Sch. V 1(h)). Template: `assets/templates/cross-border-transfer-assessment.md`.
- [ ] **No localisation and no prior DPA approval** are required (📘 FAQ N.1, N.3). The instrument must exist **before** data moves.
- [ ] Derogations (s. 26(3)): explicit informed consent; contract necessity; legal claims; public interest; emergency; transit only. Don't rely on these as your main basis.
- [ ] Public authorities: check whether the Minister has prescribed restricted categories (s. 26(4)–(5)).
- [ ] See `references/engineering/cross-border-and-hosting.md`.

## 16. Marketing messages (s. 27) 🟡

- [ ] Promotional SMS, email, calls and push only with **consent** (Sch. III conditions).
- [ ] An opt-out mechanism **free of charge**, offered at collection **and in every message**.
- [ ] Identify the sender and the nature of the message.
- [ ] Watch for any DPA-mandated code or prefix for message categories (s. 27(5)).
- [ ] There is **no national Do-Not-Call registry** (📘 FAQ H.15). Keep your own suppression list, and check it before every campaign send.

## 17. Automated decisions, profiling and AI 🟢 / 🟡

- [ ] Profiling counts as "systematic and extensive evaluation". **DPIA needed** (s. 24(1)(a)) 🟢.
- [ ] Privacy notice explains automated decision-making and its logic and consequences (Sch. V 1(m)) 🟢.
- [ ] Human review path for solely-automated, high-impact decisions (s. 18) 🟡. Note the 2025 change: this covers rights under the **Constitution** too (e.g. equality and non-discrimination).
- [ ] Sending personal data to an LLM API means: the vendor is a **processor** (contract needed), it is a **cross-border** flow (s. 26 + 📜 2026 Directive), purpose limitation applies (no training on user data unless that's a disclosed, lawful purpose), and minimisation applies (redact NIC numbers, phone numbers and names in prompts where possible).
- [ ] RAG indexes, vector stores, agent memory, prompt and response logs, eval datasets and fine-tuning sets are **personal data stores**: inventory them, set retention, and make them erasable (ss. 9, 12(1)(a), 16 🟡).
- [ ] Full AI checklist (GenAI, agents, RAG, training, ADM, biometrics, children): `references/ai/ai-and-emerging-tech.md`.

## 18. Records to keep (evidence pack)

- Data inventory / records of processing (s. 12(1)(a))
- Consent records (Sch. III(a))
- Privacy notice versions with dates
- Processor contracts / DPAs and the sub-processor list (s. 21)
- DPIAs and reviews (s. 24)
- Transfer instruments and cross-border processing impact assessments (s. 26(2); 📜 2026 Directive, directives 2, 5, 9)
- Breach register and notifications (s. 23; draft r. 19)
- DSR log and refusal reasons (s. 17(3)) 🟡
- DPO appointment and Authority notification (s. 20(4))
- Training records (DPO duty s. 20(5)(c))
