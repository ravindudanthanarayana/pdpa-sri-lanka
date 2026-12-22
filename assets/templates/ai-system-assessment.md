<!--
AI / LLM feature assessment — applies PDPA general provisions to an AI feature (the Act has no AI-specific chapter).
Hooks: ss. 5–7 (basis, purpose, minimisation), s. 8 (accuracy), s. 9 (retention), s. 10 (security), Sch. V 1(c),(g),(h),(m),
s. 18 (automated decisions — Part II 🟡), ss. 21–22 (vendor), s. 24 (DPIA, fresh on model/vendor change), s. 26 + 2026 Directive.
Guidance: references/ai/ai-and-emerging-tech.md. Attach to the DPIA if one is required. Not legal advice.
-->

# AI Feature Assessment — [FEATURE NAME]

| | |
|---|---|
| Owner | |
| Model / vendor / version | [e.g. vendor X, model Y pinned] |
| Hosting / region | |
| Date / version | |

## 1. Description
- What the feature does, for whom: [ ]
- Type: ☐ GenAI (summarise/draft/chat) ☐ Agent with tools ☐ RAG ☐ Classification/scoring ☐ Recommendation ☐ Biometric ☐ Training/fine-tuning ☐ Other

## 2. Data
| Input data | Personal? | Special category / child? | Needed for task? (s. 7) | Redacted before model? |
|---|---|---|---|---|
| | | | | |
- Outputs stored? Where? Treated as personal data? [ ]
- Prompt/response logging: ☐ none ☐ redacted, retention [N] days, access [roles]

## 3. Purpose & basis
- Purpose (s. 6): [ ] · Compatible with original collection purpose? ☐ Yes ☐ No → new basis + notice (Sch. V item 2)
- Lawful basis (Sch. I): [ ] · Sch. II condition (if special category): [ ]

## 4. Vendor & transfer
- Role of vendor: ☐ Processor ☐ Controller for own purposes (s. 22(2)) · Processor agreement: [link/date]
- Training on our data: ☐ Disabled/contractually excluded ☐ Enabled (justify + notice)
- Vendor data retention: [ ]
- Cross-border: country [ ] · instrument (2026 Directive): [agreement meeting dir. 4 / dir. 5 assessment link]

## 5. Automated decisions & profiling
- Does the system evaluate/profile people (s. 56 "profiling")? ☐ No ☐ Yes → DPIA required (s. 24(1)(a))
- Are decisions **solely** automated with irreversible & continuous impact on rights (s. 18)? ☐ No ☐ Yes → human review path: [ ], notice text Sch. V 1(m): [ ]
- Fairness testing across groups: [method, results]

## 6. Security & abuse (s. 10)
- [ ] Tools/retrieval scoped to the user/tenant (no superuser agent)
- [ ] Prompt-injection mitigations (tool allow-lists, confirmation for outbound sends, output filtering)
- [ ] Secrets not exposed to model context
- [ ] Rate limits; abuse monitoring

## 7. RAG / memory (if applicable)
- Index contents & minimisation: [ ] · Access filter in query: [ ] · `subject_id`/`source_id` for erasure: ☐ · Retention ≤ source: ☐

## 8. Rights readiness (s. 12(1)(h))
How we access / correct / delete a person's data in: inputs, logs, outputs, indexes, memory, training sets: [ ]

## 9. Transparency (s. 11, Sch. V)
Notice updated (version/section): [ ] · In-product AI disclosure: [ ]

## 10. Conclusion
Residual risks: [ ] · DPIA required? ☐ No ☐ Yes → link · Re-assess on model/vendor/method change (s. 24(4)).

Approved: ________ Date: ________
