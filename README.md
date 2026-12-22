<img src="site/assets/logo.png" alt="Sri Lanka PDPA Skill logo" width="88">

# Sri Lanka PDPA Skill for AI Coding Agents

[![License: MIT](https://img.shields.io/github/license/ravindudanthanarayana/pdpa-sri-lanka)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/ravindudanthanarayana/pdpa-sri-lanka)](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/releases/latest)
[![Version](https://img.shields.io/badge/version-2.1.0-0062b0)](CHANGELOG.md)
[![Website](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/actions/workflows/pages.yml/badge.svg)](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/actions/workflows/pages.yml)
[![Contributors](https://img.shields.io/github/contributors/ravindudanthanarayana/pdpa-sri-lanka)](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/graphs/contributors)
[![Open issues](https://img.shields.io/github/issues/ravindudanthanarayana/pdpa-sri-lanka)](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/issues)
[![Last commit](https://img.shields.io/github/last-commit/ravindudanthanarayana/pdpa-sri-lanka)](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2ea043)](CONTRIBUTING.md)

**Version 2.1.0** · **Last updated: 22 December 2026** · **Website:** https://pdpaskill.site ([සිංහල](https://pdpaskill.site/si/))

This skill teaches Claude Code (and other AI coding agents) Sri Lanka's data protection law. It covers the **Personal Data Protection Act, No. 9 of 2022**, as amended in 2025. After you install it, you can ask your agent to check your app against the law, fix problems, or write compliance documents. Its answers cite the relevant section of the Act.

## Open source

**Built in the open. Improved by the community.** This is an open-source initiative to make Sri Lanka's Personal Data Protection Act easier to understand and implement. Everyone is welcome to contribute: developers, Sri Lankan legal professionals, privacy researchers, students, translators and organisations.

The law keeps moving: new gazettes, DPA directives and guidance. The skill stays accurate only if people who notice a change, a wrong citation or an awkward Sinhala sentence help fix it.

- 🧭 **Start here:** [Contribution guide](CONTRIBUTING.md), from forking to your first pull request
- 🐛 **Report a problem:** [open an issue](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/issues/new/choose) (bug, legal correction, translation, or idea)
- 📋 **See what's open:** [issues](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/issues) · [pull requests](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/pulls)
- 🔀 **Propose a change:** [fork the repository](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/fork) and [open a pull request](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/compare)
- 📄 **License:** [MIT](LICENSE) · **Code of Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

If the skill helps you, a ⭐ on [GitHub](https://github.com/ravindudanthanarayana/pdpa-sri-lanka) helps others find it.

---

## What is this, in plain words?

AI coding agents are good at code but don't reliably know Sri Lankan law. This project is a **skill**: a folder of instructions and reference material that the agent reads when a question needs it.

When you ask something like *"Is our signup form PDPA compliant?"*, the agent:
1. notices the question is about Sri Lankan data protection and opens this skill;
2. reads only the parts it needs, such as the consent rules or the checklist for forms;
3. looks at your actual code;
4. answers with what is wrong, why (citing the section of the Act), and how to fix it.

You don't need to read the law yourself. The skill does that for the agent.

## Why does this matter now?

Most of the Act's practical duties start on **1 January 2027**. From that date, any organisation handling personal data of people in Sri Lanka must, among other things:
- have a legal reason for each piece of data it collects;
- collect only what it needs;
- delete data it no longer needs;
- keep data secure;
- tell people what it does with their data;
- have contracts with its vendors;
- follow the rules for sending data abroad.

This applies to apps built overseas too, if they serve people in Sri Lanka.

| Part of the Act | What it is about | Status |
|---|---|---|
| Part I | How you collect, use, keep and protect personal data | **Starts 1 Jan 2027** |
| Part III | Data protection officers, vendors, breaches, risk assessments, sending data abroad | **Starts 1 Jan 2027** |
| Part II | People's rights: access, correction, deletion | Not started yet (date to be announced) |
| Part IV | Marketing messages | Not started yet |
| Part VII | Fines | Not started yet |

The skill tracks these dates for you. Every answer says whether a rule is already in force, starts soon, or is only a draft.

## Install (one command)

You need [Node.js](https://nodejs.org) installed. Then run:

```sh
npx skills add ravindudanthanarayana/pdpa-sri-lanka -g
```

- `-g` makes the skill available in **all** your projects.
- When asked which agent to install for, choose **Claude Code** (or any others you use).
- To skip the questions, use: `npx skills add ravindudanthanarayana/pdpa-sri-lanka -g -a claude-code -y`

The skill ends up in `~/.claude/skills/pdpa-sri-lanka`. Your other skills are not touched. Open a **new** Claude Code session afterwards so it gets picked up.

**Later on:**

| I want to… | Run |
|---|---|
| Get the latest version | `npx skills update pdpa-sri-lanka -g` |
| See what is installed | `npx skills list -g` |
| Remove it | `npx skills remove pdpa-sri-lanka -g` |
| Install it for one project only | Inside that project: `npx skills add ravindudanthanarayana/pdpa-sri-lanka` |

<details>
<summary><b>No Node.js? Install by hand</b></summary>

Clone the repository into Claude Code's skills folder. The folder name must be exactly `pdpa-sri-lanka`:

```sh
git clone https://github.com/ravindudanthanarayana/pdpa-sri-lanka.git ~/.claude/skills/pdpa-sri-lanka
```

To update later, run `git -C ~/.claude/skills/pdpa-sri-lanka pull`.

Other agents read skills from their own folders: `~/.agents/skills/` (Codex), `~/.cursor/skills/` (Cursor), `~/.copilot/skills/` (GitHub Copilot), `~/.gemini/skills/` (Gemini CLI). Copy or clone the same folder there.

For **Claude.ai or the desktop app**, download [`pdpa-sri-lanka.zip`](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/releases/latest/download/pdpa-sri-lanka.zip) from the [latest release](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/releases/latest) and upload it under **Customize → Skills**. Code execution must be turned on in Settings.

</details>

## How to use it

Just talk to Claude Code normally, inside your project. There are no special commands to learn. Some things you can say:

```text
Review this codebase for Sri Lanka PDPA compliance.
Check whether this PostgreSQL schema complies with Sri Lanka's PDPA.
Review my application's cross-border data transfers.
Generate a Sri Lanka PDPA-compliant privacy notice.
Assess the privacy implications of sending personal data to an LLM API.
Perform a complete PDPA compliance audit.
```

Claude opens the skill by itself whenever your question touches Sri Lankan data protection. To call it directly, type `/pdpa-sri-lanka`.

**Quick test:** ask *"Which parts of Sri Lanka's PDPA are in force on 1 January 2027?"* If the skill is working, the answer mentions Gazette No. 2498/16, says Parts I and III start that day, and says Parts II, IV and VII have not started.

## What it can do for you

- **Check your code.** It finds where your app stores or sends personal data: database tables, APIs, forms, logs, analytics and cloud settings. It lists each problem with its seriousness, the file and line, the section of the law, and a fix. It can apply the fixes too.
- **Help design new features** so they collect only what's needed, ask for consent properly, and delete data on time.
- **Check where your data goes.** Hosting on AWS, Azure, Google Cloud, Vercel or Supabase outside Sri Lanka counts as sending data abroad, and so does calling an AI API. The skill explains what the law needs for that, and helps you prepare it.
- **Review AI features:** chatbots, LLM APIs, AI agents, RAG and vector databases, model training, automated decisions and face recognition.
- **Write compliance documents** from 14 ready templates. These include a privacy notice, a risk assessment (DPIA), a record of processing, a retention policy, a breach response plan, vendor checklists, an audit report and a remediation plan for developers.
- **Answer legal questions** in plain language, with the section number and current status.

## Can I trust the answers?

The skill is built to be careful, not confident.

- **Every legal point carries a label**, so you always know how firm it is:

  | Label | Meaning |
  |---|---|
  | 🟢 | Law that is in force (or starts 1 Jan 2027) |
  | 🟡 | Law that exists but has not started yet |
  | 📜 | A final rule issued by the Data Protection Authority |
  | 📘 | Official guidance from the Authority (helpful, but not binding) |
  | 📝 | A draft the Authority published for comments. **Not law** |
  | 💡 | Good engineering practice, not a legal requirement |

- **Only official sources.** Everything comes from the Acts, government gazettes and the Data Protection Authority's own documents. Copies are kept in [`references/source/`](references/source/). Each source, with its date, status and link, is listed in the [source register](references/legal/source-register.md).
- **Automatic checks.** A built-in check fails if a statement already confirmed as wrong comes back into the files. Examples are claims that sending data abroad needs the Authority's permission, or that the Act gives people a portability right. Neither is true.
- **Tested in Claude Code.** Eleven realistic scenarios check the agent's answers. Examples: reviewing a deliberately flawed sample app, an AWS setup, an LLM integration, and a privacy-notice request. Results are in [`tests/results/`](tests/results/).

## What's inside

| Folder or file | What it holds |
|---|---|
| `SKILL.md` | The agent's instructions: ground rules, step-by-step workflows, and which file to read for which task |
| `references/legal/` | The law: what is in force, a readable copy of the amended Act, the Authority's directive, FAQ and drafts, plus a glossary |
| `references/engineering/` | How to review code and infrastructure, a full compliance checklist, ready-made code patterns, and guides for each cloud provider |
| `references/ai/` | Guidance for AI and sensitive data (biometrics, children, health) |
| `references/source/` | Text copies of the official documents |
| `assets/templates/` | The 14 document templates |
| `examples/sample-app/` | A small app with deliberate privacy mistakes, used for testing |
| `tests/` | The checker and the test scenarios |
| `site/` | The project website (plain HTML and CSS), published automatically to GitHub Pages |

You never need to open these yourself. The agent reads them when needed.

## Please keep in mind

- **This is not legal advice.** It helps engineers and compliance teams do the work, but get a lawyer for contracts, dealings with the regulator, data breaches and high-risk projects.
- **The law can change.** This version reflects official sources as of **22 December 2026**. New gazettes or rules may follow; check https://dpa.gov.lk/guidelines.
- **The readable Act in this skill is unofficial.** The official Acts take priority, and where the Sinhala and Tamil texts are inconsistent, the Sinhala text prevails (s. 57).
- **Some questions are still open,** for example whether transfer documents must be filed with the Authority in advance. The skill points these out instead of guessing.
- **Not covered:** sector-specific rules (banking, telecoms, health). Cloud vendors' terms also change over time.

## Contributing

Every contribution is reviewed in the open, and changes to legal content need an official source. Good places to start:

| You are… | You could… |
|---|---|
| A developer | Add a framework or cloud example, fix a bug, improve the website, run the test scenarios with another agent |
| A lawyer or legal researcher | Check section references, add a new gazette or DPA directive with its source, review the Sinhala legal wording |
| A Sinhala or Tamil speaker | Make the [Sinhala website text](site/i18n/si.json) more natural, or translate a template |
| A student or researcher | Research AI and privacy questions, improve explanations, report anything unclear |
| An organisation using the skill | Tell us where it fell short on a real project (without sharing personal data) |

How a change gets in:
1. [Fork](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/fork), create a branch, make your change.
2. Run `python3 tests/validate_skill.py` (and `python3 site/build.py` for website changes). Both must end with `0 error(s)`.
3. [Open a pull request](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/compare). The template lists what reviewers look for.

The full walkthrough, the contribution policy and the translation guide are in [CONTRIBUTING.md](CONTRIBUTING.md). The history of changes is in [CHANGELOG.md](CHANGELOG.md).

## License

MIT, so you can use, change and share it freely. See [LICENSE](LICENSE), which keeps the original copyright notice alongside the contributors' notice. The official documents in `references/source/` are Sri Lankan government publications, included for reference.
