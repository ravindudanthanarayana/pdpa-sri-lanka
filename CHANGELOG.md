# Changelog

## 2.0.0 — 2026-12-22

### Legal updates
- Added the **final Personal Data Protection (Instruments for Cross-Border Data Flows) Directives No. 1 of 2026** (18 Dec 2026), with a verbatim text extraction. Cross-border guidance, the checklist, templates and FAQ now follow it. The 2024 draft directive is marked superseded.
- Added two DPA drafts that were previously missing: the **DPMP Guidelines (Working Draft 1.0)** and the **public-authority data-categories directive** (flagged as overtaken by amended s. 26).
- Commencement status re-verified against the DPA's Gazette, Directive, Draft and Circular pages on 22 Dec 2026, with no new commencement order. Noted that the 36-month window in s. 52(2) for the first rules has passed.
- Fixed a citation: the "Cloud first" wording is in DPA Circular 01/2026 para 1.3, not para 4.6.
- New `references/legal/source-register.md` lists every source with its date, status and verified official URL.

### Skill architecture
- `SKILL.md` rewritten as a router: eight ground rules, seven workflows (new: transfers and vendors; AI and sensitive data), and a reference map naming which file to load for each task. Added a status marker system (🟢 🟡 📜 📝 💡) that separates law from recommendations.
- References reorganised into `legal/`, `engineering/` and `ai/`.

### New references
- `engineering/review-playbook.md`: review method for schemas, REST and GraphQL, frontend and consent, auth, retention, cloud, processors, AI and logging, with search patterns and severity rules.
- `engineering/implementation-patterns.md`: consent ledger, field encryption and NIC keyed hash, retention jobs, log redaction, DSR pipeline, authorisation, guardian consent, LLM gateway, breach readiness.
- `engineering/cross-border-and-hosting.md`: rewritten, with AWS, Azure, GCP, Vercel, Supabase, PostgreSQL and MongoDB playbooks.
- `ai/ai-and-emerging-tech.md`: GenAI, agents, RAG and vector DBs, training, automated decisions, biometrics, children and special categories, plus a review checklist.

### Templates
- New: ROPA, consent management standard, retention policy, DSR procedure, cross-border processing impact assessment, AI feature assessment, compliance audit report, developer remediation plan.
- Updated for the 2026 directive: DPIA, privacy notice, processor checklist (now with vendor assessment), data inventory, DSR letters, breach runbook.

### Project
- README rewritten. Installation no longer depends on any third-party repository.
- `npx skills add` documented and tested (skills CLI 1.12.x): a local-folder install, project and global flags, `list`, `remove`, and a ZIP command for Claude.ai. The CLI names the folder `pdpa-sri-lanka` automatically.
- Added `CONTRIBUTING.md`, `tests/validate_skill.py`, scenario tests with recorded results, and `examples/sample-app` fixtures.

## 1.0.0
- Initial release (MIT). Copyright notice retained in `LICENSE` as the license requires.
