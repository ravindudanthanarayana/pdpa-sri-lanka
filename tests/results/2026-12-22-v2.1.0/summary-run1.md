# Scenario results — 2026-12-22-v2.1.0 (model: sonnet)

| Scenario | Activated | Auto-grade | Missing checks | Forbidden hits | Time (s, 0 = regraded) |
|---|---|---|---|---|---|
| 03-aws Assess an application hosted on AWS | yes | FAIL | public access block | — | 56 |
| 05-llm Review an application sending personal data to an LLM API | yes | PASS | — | — | 46 |
| 08-cross-border Assess cross-border data transfers | yes | FAIL | binding corporate rules; code of conduct; certification | — | 43 |
| 10-legal-question Answer a legal question with accurate section references | yes | PASS | — | — | 19 |
| 11-dpa-faq-positions Answer transfer, localisation, portability and 'final rules' questions using the DPA FAQ and gazettes | yes | FAIL | — | asserts portability right exists | 21 |

**2/5 passed automated grading.** Transcripts: `<id>.jsonl`; answers: `<id>.md`.
