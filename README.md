# PDPA Sri Lanka Agent Skill

**Version 2.1.0** · **Last updated: 22 December 2026** · Legal status checked against official sources on that date

An open [Agent Skill](https://agentskills.io/specification) for Claude Code and other AI coding agents. It turns Sri Lanka's **Personal Data Protection Act, No. 9 of 2022** (as amended by **Act No. 22 of 2025**) into concrete engineering work:
- reviews of code, schemas, APIs, cloud setups and AI features;
- compliance documents;
- answers with section citations, each marked with whether the rule is in force.

> [!IMPORTANT]
> **Where the law stands (22 Dec 2026):**
> - **In force from 1 January 2027** (Gazette No. 2498/16): ss. 2–3, Part I (processing obligations) and Part III (DPO, processors, breach, DPIA, cross-border).
> - **Not yet in force:** Part II (data subject rights), Part IV (marketing) and Part VII (penalties).
> - **Cross-border transfers:** governed by the **final** DPA directive, Cross-Border Data Flows Directives No. 1 of 2026 (18 Dec 2026).
> - **Breach, DPIA, DPO and fee rules:** still **drafts**, so not law.
>
> Details: [`references/legal/commencement-status.md`](references/legal/commencement-status.md).

## Installation

**Claude Code, all projects (recommended):**

```sh
npx skills add ravindudanthanarayana/pdpa-sri-lanka -g
```

When prompted, pick **Claude Code** and any other agents you use. To skip the prompts: `npx skills add ravindudanthanarayana/pdpa-sri-lanka -g -a claude-code -y`.

This puts the skill in `~/.agents/skills/pdpa-sri-lanka` and links it into `~/.claude/skills/pdpa-sri-lanka`. Your other skills are not touched.

| Task | Command |
|---|---|
| Install for one project only | Run inside the project: `npx skills add ravindudanthanarayana/pdpa-sri-lanka` |
| Update to the latest version | `npx skills update pdpa-sri-lanka -g` |
| Check what is installed | `npx skills list -g` |
| Uninstall | `npx skills remove pdpa-sri-lanka -g` |

You need [Node.js](https://nodejs.org) 18 or later. `npx` comes with npm; don't install the deprecated standalone `npx` package.

<details>
<summary><b>Manual installation (no Node.js)</b></summary>

The folder must be named `pdpa-sri-lanka`, to match the `name` in `SKILL.md`.

```sh
git clone https://github.com/ravindudanthanarayana/pdpa-sri-lanka.git ~/.claude/skills/pdpa-sri-lanka
# update later with:
git -C ~/.claude/skills/pdpa-sri-lanka pull
```

For a downloaded ZIP: `cp -R ~/Downloads/pdpa-sri-lanka-main ~/.claude/skills/pdpa-sri-lanka`.

Other agents read the same folder from their own skills directory:

| Agent | One project | All projects |
|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `.cursor/skills/` | `~/.cursor/skills/` |
| GitHub Copilot (VS Code) | `.github/skills/` | `~/.copilot/skills/` |
| Gemini CLI | `.gemini/skills/` | `~/.gemini/skills/` |

**Claude.ai and the desktop app:**
1. Turn on **Settings → Capabilities → Code execution and file creation**.
2. ZIP the `pdpa-sri-lanka` folder, so the ZIP contains the folder itself.
3. Upload it under **Customize → Skills → + → Upload a skill**.

</details>

## How to use

Open Claude Code in your project and ask in plain language. There is no special syntax. Claude loads the skill automatically when your request matches its description: Sri Lanka, PDPA, personal data, privacy notices, cross-border transfers and similar. You can also call it directly with `/pdpa-sri-lanka`.

```text
Review this codebase for Sri Lanka PDPA compliance.
Check whether this PostgreSQL schema complies with Sri Lanka's PDPA.
Review my application's cross-border data transfers.
Generate a Sri Lanka PDPA-compliant privacy notice.
Assess the privacy implications of sending personal data to an LLM API.
Perform a complete PDPA compliance audit.
```

**To check that it works,** ask: *"Which parts of Sri Lanka's PDPA are in force on 1 January 2027?"* The answer should cite Gazette No. 2498/16 and say that Parts II, IV and VII are not yet in force.

You don't need to read the legal reference files. The agent loads only the ones each task needs.

## Main capabilities

| Area | What the agent does |
|---|---|
| **Code and infrastructure reviews** | Maps personal data across schemas, REST and GraphQL APIs, forms, auth, logs, jobs, SDKs and IaC. Reports findings with severity, `path:line` evidence, the PDPA section, its status and a fix. Can apply the fixes |
| **Privacy by design** | Picks a lawful basis per field, writes notice text, and adds encryption, access control, retention jobs and rights flows |
| **Cross-border and vendors** | Applies amended s. 26 and the 2026 directive to AWS, Azure, GCP, Vercel, Supabase, Firebase, MongoDB Atlas, and email, SMS, analytics and LLM vendors |
| **AI and emerging tech** | LLM APIs, agents, RAG and vector databases, training, automated decisions, face recognition, children's and special-category data |
| **Compliance documents** | 14 templates: privacy notice, ROPA, data inventory, DPIA, AI assessment, cross-border assessment, consent standard, retention policy, DSR procedure and letters, processor checklist, breach runbook, audit report and remediation plan |
| **Legal Q&A** | Answers grounded in the Act's text and the DPA's official FAQ, each with a status marker |

Every legal statement carries a status marker:
- 🟢 in force
- 🟡 not yet in force
- 📜 final DPA instrument
- 📘 official DPA guidance (not binding)
- 📝 DPA draft (not law)
- 💡 engineering recommendation

## More example prompts

| Ask | What you get |
|---|---|
| "Review `db/schema.sql` for PDPA." | Data classification, minimisation, encryption, retention and row-level security findings |
| "We're on Supabase in Singapore with Vercel functions. What do we need?" | The s. 26 analysis, which 2026 directive instrument to use, and RLS and key fixes |
| "Our support bot sends tickets to an LLM API. Is that OK?" | Processor terms, redaction, transfer instrument, logging, notice and whether a DPIA is triggered |
| "Write a DPIA for our credit-scoring feature." | A filled DPIA plus an AI system assessment |
| "We found a public S3 bucket with customer NIC scans." | Containment steps, a risk assessment, and DPA and user notices (with the 72-hour target labelled as a draft rule) |
| "Do we need to store data in Sri Lanka?" | No: there is no localisation rule and no prior approval (📘 DPA FAQ N.1, N.3), but you still need a transfer instrument |
| "How long do we have to answer an access request?" | Amended s. 17: one month, plus up to two more with notice, free of charge. Part II is 🟡 not yet in force |

## Project structure

```text
pdpa-sri-lanka/
├── SKILL.md                              # Entry point: rules, workflows, reference map
├── references/
│   ├── legal/
│   │   ├── commencement-status.md        # What is in force (single source of dates)
│   │   ├── act-consolidated.md           # Unofficial consolidated Act, 2025 changes marked
│   │   ├── dpa-instruments.md            # 2026 directive, DPA FAQ digest, rules, 2024 drafts
│   │   ├── glossary-and-faq.md           # GDPR/DPDP mapping, prepared answers
│   │   └── source-register.md            # Every source: issuer, date, status, URL, verified date
│   ├── engineering/                      # Review playbook, checklist, code patterns, cloud playbooks
│   ├── ai/ai-and-emerging-tech.md        # GenAI, agents, RAG, training, ADM, biometrics
│   └── source/                           # Official texts: Acts, gazettes, directive, rules, FAQ, circular, drafts
├── assets/templates/                     # 14 document templates
├── examples/sample-app/                  # Deliberately non-compliant app for testing reviews
└── tests/                                # Validator, scenarios, recorded results
```

`examples/` and `tests/` are for maintainers.

## Legal sources and accuracy policy

- **Official sources only.** Every legal claim comes from the Acts, the gazettes, DPA instruments, the DPA FAQ and circular, or DPA consultation drafts. Text copies are in [`references/source/`](references/source/). The [source register](references/legal/source-register.md) lists each one's issuer, date, legal status, what it supersedes, its URL and when it was last verified.
- **Status labels.** Binding law, final instruments, official guidance, drafts and recommendations are always labelled separately. Drafts are never presented as law.
- **No secondary authority.** Blogs and law-firm commentary are used only as leads to check against official sources, never as authority.
- **Checked by the validator.** It fails if a claim already checked and found wrong reappears. That covers four topics: prior approval for transfers, portability, whether any final rules exist, and data localisation.

```sh
python3 tests/validate_skill.py           # structure, links, references, verified-law checks
python3 tests/validate_skill.py --online  # also checks every external URL
```

Scenario tests (headless Claude Code) are described in [`tests/scenarios.md`](tests/scenarios.md), with recorded results in [`tests/results/`](tests/results/).

## Limitations and legal disclaimer

- **Not legal advice.** This is engineering and compliance guidance. Get qualified legal advice for contracts, regulator engagement, breaches and high-risk processing.
- **Current only as of 22 December 2026.** A new gazette, rule or directive can change the position, so check https://dpa.gov.lk/guidelines.
- **The consolidated Act is unofficial.** The official Acts prevail, and the **Sinhala text prevails** (s. 57).
- **Drafts may change** when finalised, and some already conflict with the 2025 amendment. Those conflicts are flagged.
- **Open questions are flagged, not settled.** Examples: whether directive instruments must be filed with the DPA proactively, and the legal basis for a general directive under s. 33(c). See [`references/legal/dpa-instruments.md`](references/legal/dpa-instruments.md).
- **Not covered:** sector-specific laws (banking, telecoms, health, tax retention). Cloud vendor terms change, so confirm them against current provider documentation.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The most valuable contributions:
- updates when the DPA or the Minister publishes something new, following the steps in the source register;
- corrections that cite the official text;
- Sinhala and Tamil template translations;
- new provider playbooks.

Run the validator before opening a pull request. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

MIT. See [LICENSE](LICENSE). The legislation, gazettes and DPA documents in `references/source/` are official Sri Lankan government publications, reproduced for reference.
