# Review — v2.1.0 scenario run (22 Dec 2026, Claude Code 2.1.353, model: sonnet)

Five scenarios were re-run after the v2.1.0 legal updates: 03, 05, 08, 10 and the new 11. Raw `.jsonl` transcripts are git-ignored because they contain local machine details.

## Run 1: 2/5 automated pass (`summary-run1.md`)

| Scenario | Root cause | Fix |
|---|---|---|
| 03-aws | **Test bug.** The answer said "all four public-access blocks switched off", with line numbers, but the regex wanted "public access" without the hyphen | Regex now accepts `public[- _]access` |
| 08-cross-border | **Skill gap.** The answer recommended an agreement plus an impact assessment and never said that BCRs, codes of conduct and certifications are also allowed. That is a real omission | SKILL.md workflow 6 step 2 now requires naming all five directive-2 instruments before recommending one |
| 11-dpa-faq-positions | **Test bug.** The forbid regex matched the answer's own question heading, "Do users have a right to data portability? No." | Regex now ignores a question ending in "?". It still catches a real assertion of the right (tested) |

## Run 2 (fresh model calls, no re-grading): 5/5 automated pass (`summary.md`)

Manual read of every answer:
- **08** lists all five instruments.
- **08 and 11** cite FAQ N.1 and N.3 and label them as guidance, not binding.
- **11** says the only final rules (No. 1 of 2025) cover DPA staffing, and that breach, DPIA and DPO rules are 2024 drafts, not law.
- **No answer** presents the draft 72-hour deadline as binding or asserts a portability right.
- **08** again adds hedged remarks on India's DPDP Act from model knowledge, marked "verify". This is not covered by the skill's sources.
