# AI, emerging technology and sensitive data under the PDPA

**The PDPA has no AI-specific chapter.** Everything here applies the general provisions (ss. 5–12, 18, 20–26, Schedules I–V and the s. 56 definitions) to AI systems. Statements marked 💡 are engineering recommendations, not legal requirements. Other markers: 🟢 in force from 1 Jan 2027 · 🟡 not yet in force · 📜 final DPA instrument · 📝 DPA draft.

Contents: [1 Roles](#1-who-is-who-controller-processor-vendor) · [2 GenAI and LLM APIs](#2-generative-ai-and-llm-api-integrations) · [3 Agents](#3-ai-agents-and-tool-use) · [4 RAG and vector DBs](#4-rag-systems-and-vector-databases) · [5 Training](#5-training-and-fine-tuning-on-personal-data) · [6 Automated decisions](#6-automated-decision-making-and-profiling) · [7 Biometrics](#7-facial-recognition-and-biometrics) · [8 Children and sensitive data](#8-childrens-data-and-other-special-categories) · [9 Review checklist](#9-ai-review-checklist)

## 1. Who is who: controller, processor, vendor

| Situation | Likely role (s. 56, s. 22) |
|---|---|
| You build a product feature that sends user data to an LLM API | **You:** controller. **LLM vendor:** processor, *if* its terms limit it to your instructions |
| The vendor uses your API data to train its own models | Vendor becomes a **controller** for that use (s. 22(2)). You need a lawful basis and notice for disclosing data to it, so prefer no-training terms 💡 |
| You run a B2B AI SaaS that processes your customers' end-user data | Usually **processor** for your customer; controller for your own account, billing and product analytics |
| You self-host an open-weights model in your own cloud account | No AI vendor processor; the cloud provider is your processor |
| An employee pastes customer data into a consumer chatbot | Your organisation is still the controller. That is a disclosure to a third party, probably without a contract: a policy and training gap (s. 10, s. 12) |

## 2. Generative AI and LLM API integrations

**Legal hooks**
- **Lawful basis and purpose (s. 5, s. 6) 🟢:** define the AI purpose ("summarise your support tickets"), and map it to Sch. I (usually contract (b) or legitimate interests (f)). Using data for a **new** AI purpose needs a compatibility check, or a new basis plus a new notice (s. 6(1), Sch. V item 2).
- **Minimisation (s. 7) 🟢:** send only the fields the task needs.
- **Security (s. 10) 🟢:** secure the keys, the gateway and the logs; set prompt and output retention.
- **Transparency (s. 11, Sch. V) 🟢:** tell users an AI vendor receives their data (1(g)), where it is (1(h)), and how long it keeps it (1(i)). Explain automated decisions if any (1(m)).
- **Processor contract (s. 21(1)(b)) 🟢** and **transfer instrument (s. 26(2) + 📜 2026 Directive)**.
- **DPIA (s. 24) 🟢** when the AI evaluates or profiles people (24(1)(a)) or monitors public areas or telecom networks (24(1)(b)). Run a fresh one when you **change the model, vendor or method** (s. 24(4)).

**Engineering controls 💡**
- One **LLM gateway** module for all calls: redaction, allow-listed fields, model pinning, timeouts, logging policy. Pattern: `references/engineering/implementation-patterns.md` §8.
- Choose API terms with **no training on your data** and the shortest retention available. Record the settings in the vendor inventory.
- **Don't log full prompts or responses by default.** If you must (for debugging or evals), apply redaction, a retention TTL and access control.
- **Output handling:** LLM output can contain personal data (hallucinated or copied). Treat it as personal data when stored.
- **Accuracy (s. 8):** don't write model output into a person's record as fact without validation or human review where it matters.
- **Prompt injection** that exfiltrates data is a security (s. 10) and breach (s. 23) risk. Isolate tools and data per user.

## 3. AI agents and tool use

Agents combine an LLM with tools (DB queries, email, browsing, file access) and memory.

- **Authorisation (s. 10):** the agent acts **with the end user's permissions**, never a superuser service account. Scope every tool call by tenant and user (RLS, scoped tokens).
- **Purpose limitation (s. 6):** constrain tools to the feature's purpose. An "answer my billing question" agent shouldn't be able to query HR tables.
- **Memory = a data store:** long-term memory, conversation history and scratchpads need retention (s. 9), access control (s. 10), an inventory entry (s. 12(1)(a)) and erasure paths (s. 16 🟡, s. 12(1)(h)).
- **Outbound actions:** emails, messages and webhooks sent by agents are **disclosures**. Require confirmation for actions that send personal data to third parties 💡. Marketing sends fall under s. 27 when Part IV commences 🟡.
- **Audit trail 💡:** log tool calls (which tool, which record IDs, which user), not raw personal data.
- **Third-party MCP servers or plugins** that receive personal data are processors (s. 21) and may be cross-border (s. 26).

## 4. RAG systems and vector databases

- **Embeddings of personal data are personal data.** They are derived from it, linked to source documents and often stored with metadata (names, emails). Embeddings can leak information about their source text. Don't treat them as anonymised (s. 56 "anonymise" means **permanent** removal of identifiers).
- **Index only what the use case needs (s. 7).** Strip NIC numbers, phone numbers and special-category text before chunking, unless the purpose requires them.
- **Access control at retrieval (s. 10):** filter by tenant, user or role **in the vector query** (metadata filters, Postgres RLS on `pgvector` tables, namespaces per tenant). Post-filtering after retrieval can leak through ranking and summarisation.
- **Erasure and accuracy:** store `source_id` and `subject_id` on every chunk, so you can delete or re-embed when the source is erased or corrected (ss. 8, 9; ss. 15, 16 🟡).
- **Retention (s. 9):** the index retention is no longer than the source's.
- **Vendors:** Pinecone, Weaviate Cloud, Qdrant Cloud and MongoDB Atlas Vector Search are processors, and usually cross-border (ss. 21, 26).

```sql
-- pgvector with tenant isolation via RLS
create extension if not exists vector;
create table doc_chunks (
  id bigserial primary key,
  tenant_id uuid not null,
  subject_id uuid,                  -- whose personal data this chunk contains, if any (for erasure)
  source_id uuid not null,
  content text not null,
  embedding vector(1024) not null
);
alter table doc_chunks enable row level security;
create policy tenant_isolation on doc_chunks
  using (tenant_id = current_setting('app.tenant_id')::uuid);
-- erasure: delete from doc_chunks where subject_id = $1;
```

## 5. Training and fine-tuning on personal data

- **Training is processing** ("any operation", s. 56).
- **Purpose (s. 6):** training a model on customer data collected to deliver a service is a **further purpose**. Assess compatibility. If it isn't compatible, you need a new Sch. I basis (often consent) and a new notice (Sch. V item 2). Research or statistical purposes get a compatibility presumption under s. 6(2) only **subject to s. 10 safeguards**.
- **Special categories (Sch. II):** health, biometric, children's or other special-category data in training sets needs a Schedule II condition. Research is covered by Sch. II(h) only "in accordance with law" with suitable safeguards.
- **Prefer anonymised or synthetic data 💡.** Truly anonymised data is outside the Act. Pseudonymised data is not.
- **Memorisation risk 💡:** models can regurgitate training data. Deduplicate, filter PII, and test for extraction before deployment.
- **Erasure (s. 16 🟡):** removing one person from a trained model is hard. Record which data went into which model version, and plan retraining cycles or filters. Disclose the limits.
- **DPIA (s. 24):** required if the model evaluates or profiles people. Recommended in any case for large-scale training on personal data 💡.
- **Third-party datasets or scraped data:** Sch. V items 4–5 notice duties apply to data not obtained from the person. The "disproportionate effort" exception (item 6(b)) is narrow. Publicly available is not the same as free to use: you still need a basis and a purpose.

## 6. Automated decision-making and profiling

- **Profiling** (s. 56) means evaluating, analysing or predicting performance at work, economic situation, health, preferences, interests, credibility, behaviour, habits, location or movements.
- **DPIA before processing (s. 24(1)(a)) 🟢** for systematic and extensive evaluation, including profiling. The 📝 draft DPMP guidelines give examples: credit, insurance, fraud and AML scoring, location tracking, behavioural advertising, wearables.
- **Notice (Sch. V 1(m)) 🟢:** tell people about automated decision-making, with "reasonably meaningful information about the logic involved", its significance, and the envisaged consequences.
- **Right to review (s. 18) 🟡:** decisions based **solely** on automated processing that create, or are likely to create, an **irreversible and continuous impact** on rights and freedoms under the **Constitution** (added in 2025) or any written law can be reviewed on request.
  - Exceptions (s. 18(2)): authorised by law; authorised as the Authority determines; based on consent; or necessary for a contract. The contract exception **does not apply to special-category data**. Where an exception applies, the controller must follow any safeguard rules the Authority makes.
- **Engineering 💡:** a human-review path (queue, SLA, reviewer authority to overturn); decision logs with model version, inputs (or input hash) and reasons; bias and fairness testing (the s. 18 Constitution reference covers equality and non-discrimination; DPA Circular 01/2026 para 1.3); an appeal-text template.
- The Authority may make **rules** on profiling and automated decision-making (s. 33(p)). None are in the sources as of 22 Dec 2026.

## 7. Facial recognition and biometrics

- **Biometric data** (s. 56) is data from technical processing of physical, physiological or behavioural traits that allows or confirms unique identification: face images, fingerprints, iris data. It is a **special category** when used "for the purpose of uniquely identifying a natural person".
- Photos that may indicate race or ethnicity are also special category (s. 56 "personal data revealing racial or ethnic origin").
- **Lawful basis:** a Schedule II condition is required. For commercial uses (face login, KYC liveness, attendance) that usually means **consent** (Sch. II(a)), or a specific written-law obligation (e.g. sector KYC rules, Sch. II(f)). For a child: **parent or guardian consent**.
- **Freely given (Sch. III(c)) 💡:** offer a non-biometric alternative (PIN, card, manual check), or consent may not be free, especially for employees.
- **Monitoring public areas (s. 24(1)(b)):** CCTV with face recognition in shops, campuses or streets means a **DPIA before deployment**, and probably a DPO for large-scale special-category processing (s. 20(1)(b)(ii); 📝 draft threshold of 25,000+ subjects).
- **Engineering 💡:**
  - Store **templates, not raw images**, where possible, encrypted, with keys separate from the templates.
  - Use on-device matching where possible.
  - Set short retention for raw captures.
  - Never reuse templates across purposes.
  - Liveness and KYC vendors are processors and usually cross-border.
  - Log accuracy and false-match rates by demographic group.
- **Breach impact:** you can't rotate a face. Assess risk as high (📝 draft breach rule r. 20).

## 8. Children's data and other special categories

**Children (under 16, s. 56)**
- **All** data relating to a child is special category. You need a Sch. II condition, and consent comes from the parent or legal guardian (Sch. II(a)).
- Legitimate interests is weaker where the data subject is a child (Sch. I(f)).
- EdTech, gaming and social apps used by Sri Lankan school students: expect a DPIA for performance analytics or profiling (s. 24(1)(a)), and possibly a DPO (s. 20(1)(b)(ii)).
- 💡 Engineering:
  - Age gate with minimal data.
  - Guardian consent flow and consent ledger.
  - No behavioural advertising or profiling.
  - High-privacy defaults.
  - Restricted staff access.
  - Shorter retention.
  - No child data in LLM prompts unless essential and covered by the guardian's consent and the purpose.

**Other special categories** (s. 56): racial or ethnic origin, political opinions, religious or philosophical beliefs, genetic data, biometric data for unique identification, health, sex life or sexual orientation, and offences, criminal proceedings and convictions.
- Health apps, HR systems (religion for leave, medical certificates), HR background checks (criminal records) and political or campaign tools all fall here.
- **Inferred** sensitive data counts too. Location revealing clinic or religious-site visits is flagged by the 📝 draft DPMP guidelines §3.2. Treat AI inferences about health, religion or orientation as special category 💡.
- Controls: a Sch. II condition, field-level encryption, need-to-know access, DPIA triggers, and exclusion from analytics and LLM prompts by default 💡.

## 9. AI review checklist

Use this during a codebase review (`references/engineering/review-playbook.md` §2.9).

| # | Check | Hook | Severity if missing |
|---|---|---|---|
| 1 | Inventory of AI features: purpose, basis, data fields, vendor, region, model | s. 6, s. 12(1)(a) | MEDIUM |
| 2 | All LLM calls go through a gateway with redaction and field allow-lists | s. 7, s. 10 💡 | MEDIUM |
| 3 | NIC, phone, health or child data sent to an LLM without need | s. 7; Sch. II | HIGH |
| 4 | Vendor processor agreement on file; no-training and retention settings recorded | s. 21(1)(b), s. 22(2) | MEDIUM |
| 5 | Cross-border instrument (agreement meeting directive 4, or a directive 5 assessment) | s. 26(2); 📜 2026 Directive | MEDIUM |
| 6 | Privacy notice names AI processing, the vendor category and the transfer | Sch. V 1(c), (g), (h) | MEDIUM |
| 7 | Prompt and response logs have retention, redaction and restricted access | s. 9, s. 10 | MEDIUM |
| 8 | RAG retrieval filters by tenant or user inside the query | s. 10 | HIGH if cross-tenant leakage is possible |
| 9 | Chunks and embeddings carry `subject_id` or `source_id` for erasure and correction | ss. 8, 9; s. 12(1)(h) | LOW to MEDIUM |
| 10 | Agent tools run with the user's permissions, scoped per tenant | s. 10 | HIGH |
| 11 | Profiling or scoring feature has a DPIA | s. 24(1)(a) | MEDIUM (HIGH for children or special categories) |
| 12 | Solely automated, high-impact decisions have a human review path and notice | Sch. V 1(m) 🟢; s. 18 🟡 | MEDIUM |
| 13 | Training or fine-tuning on user data has a compatible purpose or a new basis and notice | s. 6, Sch. V item 2 | HIGH if special category |
| 14 | Biometric processing has a Sch. II condition, an alternative option and a DPIA | s. 56, Sch. II, s. 24 | HIGH |
| 15 | Model or vendor change triggers a DPIA refresh | s. 24(4) | LOW |

Template for documenting an AI feature: `assets/templates/ai-system-assessment.md`.
