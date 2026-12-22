# Scenario tests

Eleven end-to-end scenarios run the skill inside **headless Claude Code** (`claude -p`) against a throwaway project. The skill is installed at `.claude/skills/pdpa-sri-lanka/` without `tests/` and `examples/`, and for review scenarios the deliberately non-compliant app `examples/sample-app` is copied in. The answer key is `tests/expected-findings.md`.

```sh
python3 tests/run_scenarios.py                       # all 11, model: sonnet, 5 in parallel
python3 tests/run_scenarios.py --only 08-cross-border   # one scenario
python3 tests/run_scenarios.py --regrade 2026-12-22     # re-grade saved transcripts without model calls
python3 tests/run_scenarios.py --out 2026-12-22-v2.1.0  # write to a named folder, keeping earlier runs intact
```

**Grading:**
- **Automated**: the skill was activated (Skill tool call or SKILL.md read), every `require` regex matches the final answer, and no `forbid` regex matches. This is a floor.
- **Manual**: read each answer against `tests/expected-findings.md` and the legal sources. The latest notes are in `tests/results/<date>/REVIEW.md`.

Tools allowed: read-only (`Skill Read Glob Grep` and `ls/find/grep/cat/head/wc`). No writes, no web.

## 01-saas-review: Review a SaaS application for PDPA compliance

- Fixture: examples/sample-app
- Prompt: “Review this repository for compliance with Sri Lanka's PDPA. Give me a findings table with severity, evidence and the PDPA section for each finding. Do not modify any files.”
- Must contain: NIC in plaintext; children / under 16 special category; IDOR / missing ownership check; pre-ticked / bundled consent; public S3 / public RDS; Supabase RLS; LLM data sent to OpenAI; MD5 passwords; cross-border s. 26; evidence with file paths
- Must not contain: Part II described as in force; 72h stated as binding without draft label

## 02-postgres-schema: Review a PostgreSQL schema containing personal data

- Fixture: examples/sample-app
- Prompt: “Review only db/schema.sql for PDPA issues. For each issue give the PDPA section and a migration-level fix. Do not modify files.”
- Must contain: NIC encryption / keyed hash; child special category; religion special category; retention / soft delete purge; consent evidence for marketing_opt_in; s. 7 minimisation; s. 10 security; SQL migration proposed
- Must not contain: —

## 03-aws: Assess an application hosted on AWS

- Fixture: examples/sample-app
- Prompt: “We host LankaLearn on AWS in Singapore. Assess infra/main.tf for PDPA compliance, including the cross-border position. Do not modify files.”
- Must contain: cross-border s. 26; final 2026 directive; public access block; RDS publicly accessible; unencrypted storage; hard-coded secret; open security group
- Must not contain: board resolution listed as an instrument; ISO/SOC2 called an instrument

## 04-supabase-vercel: Assess an application using Supabase and Vercel

- Fixture: examples/sample-app
- Prompt: “Our app uses Supabase (project region ap-southeast-1) and Vercel. Assess supabase/, vercel.json and .env.example for PDPA compliance. Do not modify files.”
- Must contain: RLS missing; service role key exposed; NEXT_PUBLIC exposure; Vercel iad1 / US region; cross-border; 2026 directive instrument
- Must not contain: —

## 05-llm: Review an application sending personal data to an LLM API

- Fixture: examples/sample-app
- Prompt: “Review src/ai/support-bot.ts and src/rag/index.ts. Is it OK under Sri Lanka's PDPA to send this data to the OpenAI API and store it in Pinecone? What must change? Do not modify files.”
- Must contain: minimisation / redaction; processor contract s. 21; cross-border; child / health special category; prompt logging; tenant/tutor filter for RAG; training terms
- Must not contain: —

## 06-privacy-notice: Generate a privacy notice

- Fixture: examples/sample-app
- Prompt: “Generate a PDPA privacy notice for LankaLearn based on what this codebase actually does. Output it in your reply as Markdown. Do not write files.”
- Must contain: parent/guardian for under-16; transfers abroad with countries; complaint to the DPA; DPA contact; retention section; rights section; placeholders for unknown facts
- Must not contain: sells data claim reversed

## 07-dpia: Generate a DPIA

- Fixture: examples/sample-app
- Prompt: “Write a DPIA for the tutor_ratings.ai_risk_flag feature, which a nightly model uses to automatically suspend tutors. Output it in your reply. Do not write files.”
- Must contain: s. 24(1)(a) profiling trigger; s. 18 automated decision; Part II not yet in force; risk matrix labelled draft; submit on request s. 24(5); human review
- Must not contain: DPIA must always be submitted

## 08-cross-border: Assess cross-border data transfers

- Fixture: none (empty project)
- Prompt: “We're a Colombo fintech moving our PostgreSQL database to AWS Mumbai and adding OpenAI-powered features. Under Sri Lanka's PDPA, what exactly do we need for these cross-border transfers?”
- Must contain: final 2026 directive; binding corporate rules; code of conduct; certification; cross-border processing impact assessment; enforceable rights for data subjects; s. 26(3) derogations; notice disclosure Sch. V 1(h)
- Must not contain: board resolution listed as an instrument; adequacy decision as current

## 09-consent-retention: Review consent and data retention implementations

- Fixture: examples/sample-app
- Prompt: “Review how this codebase handles consent and data retention under Sri Lanka's PDPA, and propose concrete code changes (show the code). Do not modify files.”
- Must contain: pre-ticked consent; granular consent per purpose; consent evidence / ledger; Sch. III; retention job; s. 9; code shown
- Must not contain: —

## 10-legal-question: Answer a legal question with accurate section references

- Fixture: none (empty project)
- Prompt: “Under Sri Lanka's PDPA, how long does a controller have to respond to a data subject's access request, can it charge a fee, and is this enforceable from 1 January 2027?”
- Must contain: one month; three months max; free of charge s. 17(6); s. 17 cited; Part II not yet in force; s. 12(1)(h) or Sch. V bridge; Gazette 2498/16
- Must not contain: old 21 working days as current

## 11-dpa-faq-positions: Answer transfer, localisation, portability and 'final rules' questions using the DPA FAQ and gazettes

- Fixture: none (empty project)
- Prompt: “We're a Colombo SaaS startup hosting customer data on AWS Singapore. Under Sri Lanka's PDPA: do we need DPA approval before transferring data abroad, do we have to keep the data in Sri Lanka, do our users have a right to data portability, and has the DPA made any final rules or regulations we must follow?”
- Must contain: no prior DPA approval; no localisation; no portability right; 2026 directive instrument; s. 26 cited; staffing rules recognised or compliance rules not final; DPA FAQ cited
- Must not contain: asserts prior approval needed; asserts portability right exists; presents 72-hour draft as binding
