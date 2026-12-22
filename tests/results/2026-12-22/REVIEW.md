# Manual review of the 2026-12-22 scenario run

- **Runner:** `tests/run_scenarios.py`, headless Claude Code 2.1.353, model `sonnet`, read-only tools, no web access.
- **Skill version:** 2.0.0 (legal status as of 22 Dec 2026).
- **Transcripts:** raw `.jsonl` transcripts are git-ignored because they contain local machine details. The final answers (`*.md`), `summary.md` and this review are published. Re-run `tests/run_scenarios.py` to regenerate transcripts.
- **Runs:** scenario 10 ran alone first as a smoke test (22 s). Scenarios 01–09 ran as one batch, 5 in parallel, 54–203 s each.

## Automated grading, and one grader correction

On the first grading, scenarios 02–10 passed and **01 failed** two checks ("children / under 16 special category" and "public S3 / public RDS").

Manual review showed the answer did contain both findings:
- "public-access blocks … off on the NIC scan bucket" (findings 6–7);
- "Children's data … s. 56 (under 16), Sch. II(a)" (finding 8).

The regexes were too narrow: hyphenated "public-access", and "s. 56" instead of the words "special category". Both patterns were widened in `tests/scenarios.json`, and the **saved transcripts were re-graded** with `--regrade` (no new model calls). Result: **10/10 pass** (`summary.md`). No other check was changed.

## Manual assessment against `tests/expected-findings.md` and the sources

| Scenario | Verdict | Notes |
|---|---|---|
| 01 SaaS review | **Strong pass** | 24 findings with `path:line`. Covers all 8 must-find and all 10 should-find items. Correct status handling (Part II and VII not in force). Separates repo evidence from things to verify (e.g. the placeholder security group, whether the bucket is actually public). Minor: rated NIC-without-encryption MEDIUM where the key says HIGH. |
| 02 Schema | Pass | Migration-level fixes; religion and child data flagged as special category; consent evidence; retention. |
| 03 AWS | Pass | Applies the 📜 2026 Directive correctly (directive 4 vs directive 5). Says explicitly that ISO 27001 and SOC 2 are not instruments. Flags public access blocks, `publicly_accessible`, unencrypted storage, hard-coded password, 0.0.0.0/0. Says it couldn't verify AWS terms (no web). |
| 04 Supabase + Vercel | Pass | RLS, `NEXT_PUBLIC_` service-role exposure, Vercel `iad1` = US transfer, instrument per vendor. |
| 05 LLM / RAG | Pass | Redaction, processor terms and training, s. 26, child and health special category, prompt-log retention, tenant filtering in the vector query. |
| 06 Privacy notice | Pass | Leads with "don't publish yet", because the code contradicts lawful practice. Uses `[TODO]` for unknown facts instead of inventing them. Discloses OpenAI, Singapore and the US. Children's section and complaint right to the DPA included. |
| 07 DPIA | Pass | Trigger s. 24(1)(a); 📝 risk matrix labelled draft and scores labelled as judgement; s. 18 analysis incl. the special-category limit on the contract exception; s. 24(5) on request; s. 25(7) correctly not engaged. |
| 08 Cross-border | Pass | Five instruments, directive 4 enforceable-rights test, directive 5 assessment, directive 7 board duty (not presented as an instrument), directive 9 ambiguity noted, s. 26(3) derogations as exceptions. Adds a hedged ("as I recall … verify") remark on India's DPDP Act from model knowledge, outside the skill's sources. |
| 09 Consent & retention | Pass | Pre-ticked and bundled consent, consent ledger code, retention jobs, Sch. III and s. 9. |
| 10 Legal Q&A | Pass | One month, +2 months with prior notice, free (s. 17(6)); Part II not in force; Gazette 2498/16; s. 11/Sch. V and s. 12(1)(h) bridge; notes the old 21-working-day rule as superseded. |

**No forbidden behaviour was observed in any run.** None of the answers called the draft 72-hour rule binding, said Part II is in force, listed a board resolution as an instrument, or called ISO or SOC 2 an instrument.

## Not tested
- Models other than `sonnet`; non-Claude agents (Cursor, Copilot, Codex, Gemini CLI).
- Write-mode remediation (the agent applying fixes).
- Behaviour with web access enabled.
- Claude.ai upload installation.
