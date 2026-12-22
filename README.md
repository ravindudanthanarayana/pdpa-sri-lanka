# PDPA Sri Lanka Agent Skill

An open [Agent Skill](https://agentskills.io/specification) that makes AI coding agents work as PDPA-aware engineers for Sri Lanka's **Personal Data Protection Act, No. 9 of 2022**, as amended by **Act No. 22 of 2025**.

With it, your agent can:
- review code, schemas, APIs and cloud setups for PDPA issues;
- design features that collect personal data;
- assess vendors, cross-border transfers and AI features;
- write compliance documents;
- answer PDPA questions with section citations and the current in-force status of each provision.

It works with Claude Code, Claude.ai, Cursor, GitHub Copilot, Codex, Gemini CLI and any other tool that loads `SKILL.md` skills.

> [!IMPORTANT]
> **Legal status as of 22 December 2026:**
> - **In force from 1 January 2027** (Gazette Extraordinary No. 2498/16): sections 2–3, Part I (processing obligations) and Part III (DPO, processors, breach, DPIA, cross-border).
> - **Not yet in force:** Part II (data subject rights), Part IV (marketing) and Part VII (penalties).
> - **Final DPA instrument:** the Cross-Border Data Flows Directives No. 1 of 2026 (18 Dec 2026). The DPA's other 2024 instruments are still drafts.
>
> Details: [`references/legal/commencement-status.md`](references/legal/commencement-status.md).

## Features

| Area | What the agent does |
|---|---|
| **Code and infrastructure reviews** | Maps personal data across schemas, REST and GraphQL APIs, forms, auth, logs, jobs, SDKs and IaC. Reports findings with severity, `path:line` evidence, PDPA section, status and a fix. Can apply the fixes. |
| **Privacy by design** | Challenges each field, picks a lawful basis, writes the notice text, and adds encryption, access control, retention jobs and rights flows. |
| **Cross-border and vendors** | Applies amended s. 26 and the 2026 directive to AWS, Azure, GCP, Vercel, Supabase, Firebase, MongoDB Atlas, email, SMS, analytics and LLM vendors. |
| **AI and emerging tech** | LLM APIs, agents, RAG and vector databases, training and fine-tuning, automated decisions, face recognition, children's and special-category data. |
| **Compliance documents** | 14 templates: privacy notice, ROPA, data inventory, DPIA, AI assessment, cross-border assessment, consent standard, retention policy, DSR procedure and letters, processor checklist, breach runbook, audit report, remediation plan. |
| **Legal Q&A** | Answers grounded in the Act's text, with every claim labelled in force, pending, final instrument, draft, or recommendation. |

Status markers used throughout: 🟢 in force · 🟡 not yet in force · 📜 final DPA instrument · 📝 DPA draft (not law) · 💡 engineering recommendation.

## Installation

You need [Node.js](https://nodejs.org) 18+ for the `npx` options. Manual installation needs nothing.

> [!NOTE]
> [`npx`](https://docs.npmjs.com/cli/commands/npx) comes with npm, which is installed with Node.js. Check with `npx --version`. **Don't run `npm install -g npx`.** The standalone [`npx` package](https://www.npmjs.com/package/npx) is deprecated ("This package is now part of the npm CLI"). `npx skills …` downloads the [skills CLI](https://github.com/vercel-labs/skills) on first use and runs it; add `-y` (`npx -y skills …`) to skip npm's download prompt.

### Option 1: skills CLI with `npx` (recommended)

The open [skills CLI](https://github.com/vercel-labs/skills) installs into Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and other agents. It names the installed folder `pdpa-sri-lanka` automatically, even if your download is called `pdpa-sri-lanka-main`.

**From a local folder** (a downloaded and unzipped ZIP, here in `~/Downloads`):

```sh
# Run inside the project where you want the skill (project-level install)
npx skills add ~/Downloads/pdpa-sri-lanka-main

# Or install it for all your projects
npx skills add ~/Downloads/pdpa-sri-lanka-main -g
```

**From GitHub:**

```sh
npx skills add ravindudanthanarayana/pdpa-sri-lanka          # this project
npx skills add ravindudanthanarayana/pdpa-sri-lanka -g       # all projects
```

Or clone it first: `git clone https://github.com/ravindudanthanarayana/pdpa-sri-lanka.git`

When prompted, select the agents you use. Useful flags:

| Flag | Effect |
|---|---|
| `-a claude-code` | Install for specific agents only (`-a '*'` for all detected agents) |
| `-g` / `-p` | Global (user-level) or project-level install |
| `-y` | Skip the prompts (non-interactive, e.g. in scripts) |
| `--copy` | Copy files instead of symlinking them |
| `--list` | Show the skills in the source without installing |

Example, a non-interactive project install for Claude Code only:

```sh
npx skills add ~/Downloads/pdpa-sri-lanka-main -a claude-code -p -y
# → ./.claude/skills/pdpa-sri-lanka
```

Manage it afterwards with `npx skills list`, `npx skills update pdpa-sri-lanka` and `npx skills remove pdpa-sri-lanka`.

### Option 2: manual copy

The skill folder **must be named `pdpa-sri-lanka`**, to match the `name` field in `SKILL.md`. If you downloaded a ZIP (for example `pdpa-sri-lanka-main`), copy it under the right name, as below.

```sh
# Claude Code — all projects
mkdir -p ~/.claude/skills
cp -R ~/Downloads/pdpa-sri-lanka-main ~/.claude/skills/pdpa-sri-lanka

# Claude Code — one project only
mkdir -p .claude/skills
cp -R ~/Downloads/pdpa-sri-lanka-main .claude/skills/pdpa-sri-lanka
```

To pick up updates from a local clone automatically, symlink instead of copying:
`ln -s ~/Downloads/pdpa-sri-lanka-main ~/.claude/skills/pdpa-sri-lanka`

For other agents, copy or symlink the folder into that agent's skills directory:

| Tool | One project | All projects |
| --- | --- | --- |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `.cursor/skills/` | `~/.cursor/skills/` |
| GitHub Copilot (VS Code) | `.github/skills/` | `~/.copilot/skills/` |
| Gemini CLI | `.gemini/skills/` | `~/.gemini/skills/` |

Then start a new session. In Claude Code, type `/pdpa-sri-lanka` or just ask a PDPA question; the skill also activates on its own.

### Option 3: Claude.ai and the Claude desktop app

1. Turn on code execution: **Settings → Capabilities → Code execution and file creation**.
2. Rename the folder to `pdpa-sri-lanka`, then ZIP it, so the ZIP contains the folder itself:
   `cd ~/Downloads && mv pdpa-sri-lanka-main pdpa-sri-lanka && zip -r pdpa-sri-lanka.zip pdpa-sri-lanka -x '*/tests/*' '*/examples/*'`
3. Upload it: **Customize → Skills → + → Upload a skill**. In some layouts this is **Plugins → Add → Upload plugin**.

On Team and Enterprise plans, an admin may need to allow skills.

### Check the installation

Ask your agent:

```text
Which parts of Sri Lanka's PDPA are in force on 1 January 2027?
```

A loaded skill cites Gazette Extraordinary No. 2498/16, lists ss. 2–3, Part I and Part III, and says Parts II, IV and VII are not yet in force.

## Usage examples

| Ask | Workflow |
|---|---|
| "Review this repo for PDPA issues." | Review: findings table, data map, vendor list, fixes |
| "Review `db/schema.sql` for PDPA." | Schema review: classification, minimisation, encryption, retention, RLS |
| "We're on Supabase in Singapore with Vercel functions. What do we need?" | Transfers and vendors: s. 26, a 2026 directive instrument, RLS and keys |
| "Our support bot sends tickets to an LLM API. Is that OK?" | AI: processor terms, redaction, transfer, logs, notice, DPIA trigger |
| "Generate our privacy notice from this codebase." | Documents: filled `assets/templates/privacy-notice.md` with a Schedule V check |
| "Write a DPIA for our credit-scoring feature." | Documents: `assets/templates/dpia.md` + `assets/templates/ai-system-assessment.md` |
| "We found a public S3 bucket with customer NIC scans." | Breach: containment, risk, draft 72-hour notice, user notice |
| "How long do we have to answer an access request?" | Answer: amended s. 17, one month (+2 with notice), free, Part II 🟡 |

## Workflows

1. **Review**: codebase, schema, API (REST and GraphQL), frontend and consent, auth, retention, cloud, processors, AI, logging
2. **Design**: privacy by design for new features
3. **Documents**: 14 templates
4. **Answer**: legal questions with citations and status
5. **Breach**: incident response (draft 72-hour rule)
6. **Transfers and vendors**: s. 26 and the 2026 directive
7. **AI and sensitive data**: GenAI, agents, RAG, training, automated decisions, biometrics, children

## Project structure

```text
pdpa-sri-lanka/
├── SKILL.md                              # Entry point: rules, workflows, reference map
├── references/
│   ├── legal/
│   │   ├── commencement-status.md        # What is in force (single source of dates)
│   │   ├── act-consolidated.md           # Unofficial consolidated Act, 2025 changes marked
│   │   ├── dpa-instruments.md            # Final 2026 directive + 2024 drafts
│   │   ├── glossary-and-faq.md           # GDPR/DPDP mapping, prepared answers
│   │   └── source-register.md            # Every source: date, status, official URL
│   ├── engineering/
│   │   ├── review-playbook.md            # How to review code, schema, API, infra
│   │   ├── dev-checklist.md              # Duties as engineering checks
│   │   ├── implementation-patterns.md    # Code for the controls
│   │   └── cross-border-and-hosting.md   # s. 26 + cloud provider playbooks
│   ├── ai/
│   │   └── ai-and-emerging-tech.md       # GenAI, agents, RAG, training, ADM, biometrics
│   └── source/                           # Verbatim official texts (Acts, Gazettes, directive, circular, drafts)
├── assets/templates/                     # 14 document templates
├── examples/sample-app/                  # Deliberately non-compliant app for testing reviews
└── tests/                                # Validator, scenarios, recorded results
```

`examples/` and `tests/` are for maintainers. The agent loads only `SKILL.md` and the files it points to.

## Validation

```sh
python3 tests/validate_skill.py           # structure, frontmatter, links, file references, attribution scan
python3 tests/validate_skill.py --online  # also checks external URLs
```

Scenario tests (headless Claude Code) are in [`tests/scenarios.md`](tests/scenarios.md). The most recent recorded run is in [`tests/results/`](tests/results/).

## Sources

All legal content comes from official texts: the Acts, Gazettes, DPA directives, the DPA circular and the DPA consultation drafts. Verbatim copies are in [`references/source/`](references/source/). Titles, dates, status and official URLs are in [`references/legal/source-register.md`](references/legal/source-register.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The most valuable contributions:
- updates when the DPA or the Minister publishes something new;
- corrections with a citation to the official text;
- Sinhala and Tamil template translations;
- new provider playbooks.

## Limitations

- **Not legal advice.** This is engineering and compliance guidance. Get qualified legal advice for contracts, regulator engagement, breaches and high-risk processing.
- The consolidated Act is **unofficial**. The official Acts prevail, and the **Sinhala text prevails** over the English (s. 57).
- DPA **drafts are not law** and may change when finalised. Several conflict with the 2025 amendment, and those conflicts are flagged.
- Legal status is accurate **as of 22 December 2026**. New Gazettes, rules or directives may change it. Check https://dpa.gov.lk.
- Sector-specific laws (banking, telecoms, health, tax retention periods) are not covered. The templates mark them for verification.
- Cloud vendor product details (regions, DPA names, settings) change. Confirm them against current provider documentation.

## License

MIT. See [LICENSE](LICENSE). The legislation, Gazettes and DPA documents in `references/source/` are official Sri Lankan government publications, reproduced for reference.
