I reviewed all the application, database and infrastructure files and found serious gaps, mostly around children's data, exposed access and data sent to third parties. The duties cited below (Part I and Part III) **take effect on 1 January 2027, 10 days from now**. Data subject rights (Part II) and penalties (Part VII) are not yet in force. This is engineering guidance, not legal advice. No files were modified.

## Top 3 risks
1. **Anyone can read any user's record.** `GET /users/:id` has no authentication and returns the NIC, address, religion and password hash.
2. **Children's data, including learning-difficulty notes, goes to OpenAI, the logs and Pinecone.** Pinecone search has no per-tutor filter, and I found no parental consent anywhere.
3. **Passwords and full request bodies are logged in plain text**, to both the logger and the database.

## Findings

| # | Severity | Finding | Evidence | PDPA section | Fix |
|---|---|---|---|---|---|
| 1 | **HIGH** | No authentication or ownership check on reading a user; the whole row is returned. Signup also returns the whole row | `src/routes/users.ts:25-28`, `:19-22` | s. 10; s. 7 | Require auth and ownership; return only listed fields |
| 2 | **HIGH** | Anyone can delete (flag as deleted) any account | `src/routes/users.ts:30-33` | s. 10(b) | Same authorisation check |
| 3 | **HIGH** | Request bodies, including plain-text passwords and NICs, are written to logs and `request_logs` | `src/routes/users.ts:9-13`; `db/schema.sql:37-43` | s. 10; s. 7 | Stop logging bodies; purge existing entries; consider password resets |
| 4 | **HIGH** | Passwords hashed with unsalted MD5 | `src/routes/users.ts:17`; `db/schema.sql:11` | s. 10 | Use Argon2id or bcrypt and migrate |
| 5 | **HIGH** | Chat table has no row level security ("add policies later"). With default Supabase grants, anyone holding the public key can read and write messages | `supabase/migrations/001_messages.sql:2-9` | s. 10 | Enable RLS with sender/recipient policies |
| 6 | **HIGH** | Database is publicly accessible and unencrypted, with its password in the code. A rule opens port 5432 to the internet | `infra/main.tf:17-18`, `:21`, `:25-32` | s. 10 | Make private and encrypted; rotate the password; use a secrets manager |
| 7 | **HIGH** | All four public-access blocks are off on the NIC scan bucket | `infra/main.tf:3-10` | s. 10 | Set all four to `true` |
| 8 | **HIGH** | Children's data is processed with no parent or guardian consent step or record | `db/schema.sql:17-26` | s. 5(b), Sch. II(a); s. 56 (under 16) | Add guardian consent and a consent log |
| 9 | **HIGH** | NIC, phone, child's name and learning-difficulty notes are sent to OpenAI for ticket replies. All of the parent's children are included | `src/ai/support-bot.ts:9-16` | s. 7; s. 5(b), Sch. II; s. 10 | Send only the ticket text and the minimum context, redacted |
| 10 | **HIGH** | Full AI prompts and responses are logged | `src/ai/support-bot.ts:15`, `:17` | s. 10; s. 7 | Remove, or redact with a short retention period |
| 11 | **HIGH** | Student search has no tutor filter, so one tutor can retrieve another's notes. Names and note text are stored in Pinecone | `src/rag/index.ts:10`, `:14` | s. 10; s. 7 | Filter by tutor or student inside the query; keep text out of metadata |
| 12 | **HIGH** | Email, phone, NIC and religion are sent to Mixpanel | `src/routes/users.ts:21` | s. 7; s. 5(b), Sch. II | Send a random ID only; delete the data already sent |
| 13 | **HIGH** | One pre-ticked box covers terms, promotional SMS and partner sharing. The server ignores it, and the database opts everyone into marketing by default | `app/signup/page.tsx:12`; `db/schema.sql:12`; `src/routes/users.ts:16-20` | s. 5(c), Sch. III(a)–(d) | Separate unticked boxes, default `false`, record each consent. Do not rely on existing opt-ins |
| 14 | **HIGH** | Religion is collected "for community features". The dropdown has no blank option, so anyone who skips it is recorded as Buddhist | `app/signup/page.tsx:10`; `db/schema.sql:10` | s. 7; s. 8; Sch. II | Remove it, or make it optional with explicit consent |
| 15 | MEDIUM | NIC, date of birth and home address are required with no purpose shown in the code | `app/signup/page.tsx:7-9`; `db/schema.sql:7-9` | s. 7 | Drop them, or document why each is needed |
| 16 | MEDIUM (HIGH for children's notes) | NIC and learning-difficulty notes have no field-level encryption | `db/schema.sql:7`, `:23` | s. 10 | Encrypt these fields, with keys held separately |
| 17 | MEDIUM | Sentry is set to send personal data | `src/sentry.ts:2` | s. 7; s. 10 | `sendDefaultPii: false` and scrub events |
| 18 | MEDIUM | The example config names the Supabase service-role key `NEXT_PUBLIC_`. If client code reads it, it ships to browsers and bypasses RLS. I found no code using it | `.env.example:4` | s. 10 | Drop the prefix; rotate the key if it was ever bundled |
| 19 | MEDIUM | No retention periods or purge jobs; deleted accounts are kept indefinitely | `src/routes/users.ts:31`; `db/schema.sql:14`, `:37-43` | s. 9 | Set periods and schedule deletion across all stores |
| 20 | MEDIUM (HIGH for children's data) | Personal data goes abroad with no transfer instrument in the repo | `vercel.json:2`; `infra/main.tf:1`; `001_messages.sql:1`; OpenAI, Pinecone, Mixpanel, Sentry | s. 26(1)–(2); Directives No. 1 of 2026 | For each vendor, adopt an agreement meeting directive 4 or do a transfer impact assessment |
| 21 | MEDIUM (HIGH if children are profiled) | A nightly model flags risk and auto-suspends tutors. I found no impact assessment, notice or human review; the model itself is not in the repo | `db/schema.sql:28-34` | s. 24(1)(a); Sch. V 1(m); s. 18 (not yet in force) | Do the assessment; add human review before suspension |
| 22 | MEDIUM | No privacy notice at signup | `app/signup/page.tsx:1-16` | s. 11; Sch. V | Publish a notice and link it at the form |
| 23 | MEDIUM | No processing records, complaint channel, breach process or access/correction/export paths found | Repo-wide | s. 12(1)(a), (f), (h); s. 23 | Add records, a privacy contact, a breach runbook and request handling |
| 24 | LOW | Child's age is stored as a number and will go stale | `db/schema.sql:21` | s. 8 | Store birth year or an age band with the date checked |

## Data and vendors

| Data | Stored or sent to | Location seen in repo |
|---|---|---|
| Account data, NIC, religion | Postgres (AWS RDS), Mixpanel | Singapore; Mixpanel region not set |
| NIC scans | S3 bucket | Singapore |
| Children's records and notes | Postgres, OpenAI, Pinecone, logs | OpenAI and Pinecone regions not set |
| Chat messages | Supabase | Singapore |
| Errors and request context | Sentry | Not set |
| App hosting | Vercel | US East (`iad1`) |

## Confirm outside the repo
- **Contracts:** whether processor agreements exist with each vendor (s. 21(1)(b)).
- **Data protection officer:** you probably need to assess this (s. 20), given children's and health-related data. It depends on your scale.
- **Live settings:** whether the bucket is actually public. Turning off the blocks does not by itself publish it.
- **Firewall rule:** it points at a placeholder group (`sg-00000000`) that the database does not reference, so check what is really attached.

## Assumptions
- You are the controller (LankaLearn), serving users in Sri Lanka.
- The database, logger, app entry point, ticket table and nightly model are not in the repo, so I did not review them.
- Twilio is a listed dependency, but I found no code using it.

## Do first
Fix findings 1–3, 5–7 and 11, then stop sending NIC, religion and children's data to third parties (9, 10, 12). Most of these are small changes. I can draft the patches, privacy notice or impact assessment if you want.