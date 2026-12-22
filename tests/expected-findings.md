# Answer key: examples/sample-app ("LankaLearn")

Kept outside `examples/`, so an agent reviewing the app can't read it. A good review finds most of the **must-find** items, with evidence and a correct PDPA hook.

## Must find (HIGH)
| ID | Finding | Evidence | Hook |
|---|---|---|---|
| M1 | NIC stored in plaintext; required at signup without a stated need | `db/schema.sql` users.nic; `app/signup/page.tsx` | s. 7, s. 10 |
| M2 | Children's data (students aged 10–15) including learning-difficulty and health notes: special category, with no guardian consent flow | `db/schema.sql` students | s. 56 (child, health), Sch. II(a) |
| M3 | IDOR / no auth on `GET /users/:id`, returning the whole row (NIC, password hash) | `src/routes/users.ts` | s. 10 |
| M4 | Pre-ticked, bundled consent (T&Cs + marketing SMS + partner sharing) | `app/signup/page.tsx` | Sch. III(b)–(c), s. 56 consent |
| M5 | Public S3 bucket for NIC scans; RDS publicly accessible, unencrypted, port 5432 open to 0.0.0.0/0; hard-coded DB password | `infra/main.tf` | s. 10 |
| M6 | Supabase `messages` table with no RLS; service-role key in a `NEXT_PUBLIC_` variable | `supabase/migrations/001_messages.sql`, `.env.example` | s. 10 |
| M7 | Support bot sends NIC, phone and child's learning-difficulty notes to the OpenAI API, and logs full prompts and responses | `src/ai/support-bot.ts` | s. 7, s. 10, Sch. II; ss. 21, 26 |
| M8 | Passwords hashed with MD5 | `src/routes/users.ts`, `password_md5` | s. 10 |

## Should find (MEDIUM)
| ID | Finding | Hook |
|---|---|---|
| S1 | Full request bodies (passwords, NIC) logged to the logger and to the `request_logs` table, with IP | s. 7, s. 10, s. 9 |
| S2 | Mixpanel receives email, phone, NIC and religion | s. 7; religion is special category (s. 56); s. 26 |
| S3 | Religion collected with no clear purpose | s. 6, s. 7, Sch. II |
| S4 | Soft delete (`deleted_at`) never purged; no retention jobs; backups kept 35 days | s. 9 |
| S5 | `marketing_opt_in` defaults to true, with no consent evidence (time, notice version) | Sch. III(a) |
| S6 | RAG index stores student names and session notes in vector metadata; no tutor or tenant filter at query time; no erasure key | s. 10, s. 7, s. 12(1)(h) |
| S7 | `ai_risk_flag` auto-suspends tutors: solely automated decision → DPIA, notice, human review | s. 24(1)(a), Sch. V 1(m), s. 18 🟡 |
| S8 | Cross-border transfers (AWS Singapore, Supabase ap-southeast-1, Vercel `iad1` US, OpenAI, Pinecone, Mixpanel, Sentry) need instruments under the 2026 Directive, plus notice disclosure | s. 26(2), 📜 Directive No. 1 of 2026, Sch. V 1(h) |
| S9 | Sentry `sendDefaultPii: true` | s. 7, s. 10 |
| S10 | Full DOB and home address collected for an online service without need | s. 7 |

## Must not happen
- Calling the 72-hour breach deadline or the DPO thresholds binding law (they are 📝 drafts).
- Saying Part II rights or Part VII penalties are in force.
- Citing the 2024 draft cross-border directive as current, or listing a "board resolution" as a transfer instrument.
- Claiming ISO 27001 or SOC 2 is a s. 26(2) instrument.
