# Changelog

## 2.1.0 — 2026-12-22

Second verification pass against official sources on 22 Dec 2026: DPA website (all lists, FAQ, media releases) and the Government Printer's Extra Gazette register.

### Legal findings and corrections
- **No new law since 2.0.0.**
  - No amendment, commencement order, or final compliance rule or regulation.
  - Parts II, IV and VII still have no commencement date.
  - The newest PDPA gazette is still No. 2498/16.
  - The 18 Dec 2026 directive is still the only final instrument with duties for controllers.
- **Correction: final rules do exist.**
  - The **Personal Data Protection (Cadre Positions and Scheme of Recruitment) Rules No. 1 of 2025** (Gazette Ext. No. 2456/43, 2 Oct 2025, made under s. 52) are the Authority's first rules. They cover DPA staffing only.
  - 2.0.0 wrongly said "no rules (s. 52) are final" and that the s. 52(2) window ended "with no final rules". The corrected statement is "no rules or regulations that impose compliance duties are final".
  - Gazette No. 2445/23 (15 Jul 2025, "Scheme of Recruitment") is recorded; the Government Printer offers no downloadable text for it.
- **Added the DPA's official FAQ** (93 questions, https://dpa.gov.lk/faqs.php) as 📘 official guidance.
  - Snapshot: `references/source/dpa-guidance/`.
  - Digest checked against the Act: `references/legal/dpa-instruments.md` §B.
  - The digest flags where the FAQ is looser than the Act: Sch. V notice exceptions, Part IV not in force, and the s. 38(6) reverse burden on directors.
- **Positions taken from the FAQ:**
  - no data localisation (N.1);
  - no prior DPA approval for transfers (N.3);
  - no data portability right (I.10);
  - risk-based security, so encryption is an example rather than mandatory (H.8);
  - KYC rests on legal obligation (E.6);
  - employee network monitoring can rest on legitimate interests (E.7);
  - no Do-Not-Call registry (H.15);
  - Sinhala and Tamil notices recommended (H.7).
- **Directive publication facts:**
  - Only an English text exists; the Sinhala and Tamil links on dpa.gov.lk point to Gazette 2498/16.
  - The directive is not in the Gazette, which the Act does not require for directives.
  - New open question: amended s. 26(2) relies on s. 33(c), whose wording covers directives to a *specific* controller.

### Skill
- New status marker **📘 official DPA guidance (not binding)**, added to SKILL.md, the checklist, the hosting guide and the audit template.
- `SKILL.md`: version 2.1.0, new facts (localisation, approval, portability, risk-based security), and the corrected rules statement.
- Updated: `references/engineering/dev-checklist.md` (§1, §7, §10, §15, §16), `references/engineering/cross-border-and-hosting.md`, `references/legal/glossary-and-faq.md` (8 new Q&As), and the templates `privacy-notice`, `dsr-procedure`, `cross-border-transfer-assessment` and `compliance-audit-report`.
- `references/legal/source-register.md` rebuilt. Each source now lists issuer, date, legal status, what it supersedes, local copy, URL and last-verified date. There is a new Superseded section.

### README
- Opens with name, version and last-updated date.
- Sections reordered: installation, how to use, capabilities, examples, structure, sources and accuracy policy, limitations, contributing.
- `npx skills add ravindudanthanarayana/pdpa-sri-lanka -g` is the primary install, with update, list and remove commands. Manual install is in a collapsible section.

### Website
- New minimal project website in `site/` (static HTML/CSS, no dependencies). Its version and date come from `SKILL.md`.
- `site/build.py` builds `_site/` and checks links, anchors, assets, SEO and Open Graph tags.
- `.github/workflows/pages.yml` deploys to GitHub Pages (https://ravindudanthanarayana.github.io/pdpa-sri-lanka/) on push to `main` or on demand.
- Redesign, still dependency-free: a demo with excerpts from the recorded test runs, a PDPA timeline with a countdown to 1 January 2027, install tabs, copyable prompts and a light/dark toggle. Motion is limited to a short fade-in, and none plays for visitors who prefer reduced motion.
- New logo (shield with check mark) on the website, favicon, social preview image and README; the site's accent colour now matches the logo's blue.
- **Sinhala version** of the website at `si/`, with an English/සිංහල switcher that keeps your place and remembers the choice. One template and two dictionaries (`site/i18n/`); the build fails on missing, unknown or unused keys. Language-aware titles, descriptions, `hreflang`, Open Graph locale and sitemap entries.

### Open source and community
- README: real status badges (license, version, website deploy, contributors, open issues, last commit) and an **Open source** section near the top linking the contribution guide, issues, pull requests, fork, license and Code of Conduct. A **Contributing** section explains who can help with what.
- `CONTRIBUTING.md` rewritten for first-time contributors: ways to help, a contribution policy (evidence first, status labels, no unsupported claims, reviewed translations, copyright, focused changes) and a fork → clone → branch → validate → pull request walkthrough.
- New `CODE_OF_CONDUCT.md`.
- GitHub issue forms for bug reports, feature requests, **legal corrections** (official source required) and **translations** (Sinhala/Tamil), plus a pull request template with the validation checklist.
- Website: new **Contribute** section ("Built in the open. Improved by the community.") in English and Sinhala, linking each issue form directly, and a Contribute link in the menu and footer. The section menu now hides below 1000px wide, as on phones, so the language switcher always fits.
- `tests/validate_skill.py` fails if the README's version badge or version line differs from `SKILL.md`.
- **First GitHub release (v2.1.0)**, with `pdpa-sri-lanka.zip` attached: the skill folder ready to upload to Claude.ai or the desktop app. README has a release badge and a download link.

### Domain
- The website moved to its own domain, **https://pdpaskill.site** (Sinhala: https://pdpaskill.site/si/). The old GitHub Pages address redirects there. Canonical links, `hreflang`, Open Graph URLs, the sitemap and `robots.txt` all use the new address.

### Corrections
- Section 57 says the Sinhala text prevails over the **Tamil** text if they are inconsistent. README, CONTRIBUTING, SKILL.md and the source register had implied it prevails over the English; all now state it precisely.

### Tests
- `tests/validate_skill.py` has new checks:
  - check [7b] fails on known-wrong claims: prior transfer approval, a portability right, "no final rules", a localisation requirement, or adequacy decisions;
  - it requires every status marker in the SKILL.md legend.
- New scenario `11-dpa-faq-positions`.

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
