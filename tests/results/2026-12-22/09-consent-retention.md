# PDPA review: consent and data retention (LankaLearn)

Part I of the Act (ss. 4–12), including consent and retention, takes effect on **1 January 2027**, 10 days from now (Gazette 2498/16). This codebase is not ready for it: it cannot show that anyone consented, and nothing is ever deleted. This is engineering guidance, not legal advice. I changed no files, and none of the code below has been run.

Markers: 🟢 in force (for Part I, from 1 Jan 2027) · 🟡 not yet in force · 📜 final DPA directive · 💡 my recommendation.

## Fix today, whatever the PDPA timeline

- `infra/main.tf:4-10`: the public access block is off for the NIC scan bucket.
- `infra/main.tf:17-31`: the database is public, open to `0.0.0.0/0`, unencrypted, and its password is in the code.
- `src/routes/users.ts:25-33`: anyone can read or delete any user.
- `src/routes/users.ts:10-11`: **plaintext passwords** are written to the logs and to `request_logs`.
- `.env.example:4`: the `NEXT_PUBLIC_` prefix would ship the Supabase service role key to browsers. Rotate it if it was ever deployed.
- `supabase/migrations/001_messages.sql`: the chat table has no row-level security policies.

## Findings

### Consent

| # | Severity | Finding | Evidence | Hook |
|---|---|---|---|---|
| C1 | Critical | One pre-ticked box covers terms, marketing SMS and partner sharing | `app/signup/page.tsx:12` | Sch. III(b)–(d), s. 56 "consent" 🟢 |
| C2 | Critical | The server ignores the box, and `marketing_opt_in` defaults to `true`, so **everyone is opted in** | `users.ts:16-20`, `db/schema.sql:12` | Sch. III(a) 🟢 |
| C3 | Critical | No parent or guardian consent for children's data or learning difficulty notes | `schema.sql:17-26` | Sch. II(a), s. 56 🟢 |
| C4 | Critical | Religion has no blank option, so anyone who skips it is recorded as "Buddhist" | `page.tsx:10` | ss. 7, 8, Sch. II 🟢 |
| C5 | High | NIC, phone and religion go to Mixpanel; child health notes go to OpenAI and child notes to Pinecone, with no consent check | `users.ts:21`, `support-bot.ts:10-16`, `rag/index.ts:9-10` | ss. 5, 7 🟢 |
| C6 | High | No privacy notice and no way to withdraw consent | whole repo | s. 11, Sch. V, Sch. III(d) 🟢; s. 14 🟡 |

### Retention

| # | Severity | Finding | Evidence | Hook |
|---|---|---|---|---|
| R1 | Critical | Deletion only sets `deleted_at`; nothing purges | `users.ts:31` | s. 9 🟢 |
| R2 | Critical | Full request bodies are kept forever | `users.ts:11`, `schema.sql:37-43` | ss. 9, 10 🟢 |
| R3 | High | Foreign keys lack `on delete`, so a purge would fail for parents with students | `schema.sql:19,30-31` | s. 9 🟢 |
| R4 | High | Vectors hold note text and name but no student ID, so one student's data can't be reliably erased | `rag/index.ts:10` | s. 9 🟢 |
| R5 | High | No retention rule for chats, NIC scans, LLM logs or Sentry | `001_messages.sql`, `main.tf:3`, `support-bot.ts:15,17`, `sentry.ts:2` | s. 9 🟢 |

## Proposed changes

I assumed that the account holder is a parent or tutor aged 16 or over, that LankaLearn is the controller, and that Supabase `messages` uses the same user UUIDs as `users`.

### 1. Migration: `db/migrations/002_consent_retention.sql`

⚠️ The `drop` and `delete` statements **permanently destroy data**. That is intended (religion, logged passwords), but check nothing else reads those columns first. Old copies stay in RDS backups for up to 35 days.

```sql
begin;

create table consent_events (
  id             bigserial primary key,
  subject_id     uuid not null,   -- account holder; no FK, so evidence survives erasure
  student_id     uuid,            -- set for consent given on behalf of a child
  purpose        text not null check (purpose in
                   ('marketing_sms','partner_sharing','analytics',
                    'child_tutoring','child_health_notes','child_ai')),
  action         text not null check (action in ('granted','withdrawn')),
  notice_version text not null,
  method         text not null,
  occurred_at    timestamptz not null default now()
);
create index on consent_events (subject_id, student_id, purpose, id desc);

create table erasure_log (
  subject_id uuid primary key,
  erased_at  timestamptz not null default now()
);

-- Do NOT backfill consent from marketing_opt_in: none of it was validly obtained.
alter table users drop column marketing_opt_in;
alter table users drop column religion;
alter table users alter column nic drop not null,
                  alter column date_of_birth drop not null,
                  alter column home_address drop not null,
                  alter column password_md5 drop not null,
                  add column password_hash text;

alter table students drop constraint students_parent_id_fkey,
  add foreign key (parent_id) references users(id) on delete cascade;
alter table tutor_ratings drop constraint tutor_ratings_tutor_id_fkey,
  drop constraint tutor_ratings_student_id_fkey,
  add foreign key (tutor_id) references users(id) on delete cascade,
  add foreign key (student_id) references students(id) on delete cascade;

delete from request_logs;                    -- contains plaintext passwords
alter table request_logs drop column body;

commit;
```

Also purge the same request bodies from your log platform, and force a password reset.

### 2. Consent module: `src/consent.ts`

```ts
import { db } from "./db";

export const NOTICE_VERSION = "privacy-2027-01-01";
export const ADULT_PURPOSES = ["marketing_sms", "partner_sharing", "analytics"] as const;
export const CHILD_PURPOSES = ["child_tutoring", "child_health_notes", "child_ai"] as const;
export type Purpose = (typeof ADULT_PURPOSES)[number] | (typeof CHILD_PURPOSES)[number];

export async function recordConsent(
  subjectId: string, studentId: string | null, purpose: Purpose,
  action: "granted" | "withdrawn", method: string,
) {
  await db.query(
    `insert into consent_events(subject_id,student_id,purpose,action,notice_version,method)
     values ($1,$2,$3,$4,$5,$6)`,
    [subjectId, studentId, purpose, action, NOTICE_VERSION, method]);
}

/** Latest event wins; no event means no consent. */
export async function hasConsent(subjectId: string, purpose: Purpose, studentId: string | null = null) {
  const { rows } = await db.query(
    `select action from consent_events
      where subject_id=$1 and student_id is not distinct from $2 and purpose=$3
      order by id desc limit 1`,
    [subjectId, studentId, purpose]);
  return rows[0]?.action === "granted";
}
```

### 3. Signup form: `app/signup/page.tsx`

NIC, date of birth, address and religion are removed (s. 7). If tutor verification needs NIC, collect it in a separate tutor flow.

```tsx
export default function Signup() {
  return (
    <form action="/api/signup" method="post">
      <input name="full_name" required />
      <input name="email" type="email" required />
      <input name="phone" required />
      <input name="password" type="password" minLength={12} required />

      <p>Read our <a href="/privacy">privacy notice</a> to see what we collect, why, and for how long.</p>

      <label><input type="checkbox" name="over16" required /> I am 16 or older</label>
      <label><input type="checkbox" name="terms" required /> I accept the Terms of Service</label>

      <fieldset>
        <legend>Optional. You can change these at any time in Settings.</legend>
        <label><input type="checkbox" name="marketing_sms" /> Send me promotional SMS</label>
        <label><input type="checkbox" name="partner_sharing" /> Share my details with the partners named in the notice</label>
        <label><input type="checkbox" name="analytics" /> Allow usage analytics</label>
      </fieldset>
      <button>Create account</button>
    </form>
  );
}
```

The `/privacy` page does not exist yet. It needs every item in Sch. V 1(a)–(m) 🟢: controller and DPO contacts, purposes and legal bases, data categories, recipients, overseas transfers, retention periods, how to withdraw, rights, the right to complain to the Authority, and the automated tutor suspension (`schema.sql:33`).

### 4. Routes: `src/routes/users.ts`

`requireAuth` isn't in the repo; it must set `req.user.id`. Login code must also change to verify `password_hash`.

```ts
import express from "express";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import Mixpanel from "mixpanel";
import { db } from "../db";
import { logger } from "../logger";
import { requireAuth } from "../auth";
import { ADULT_PURPOSES, CHILD_PURPOSES, NOTICE_VERSION, recordConsent, hasConsent } from "../consent";
import { deleteStudentVectors } from "../rag";

const mixpanel = Mixpanel.init(process.env.MIXPANEL_TOKEN!);
const scryptAsync = promisify(scrypt);
export const router = express.Router();

router.use((req, _res, next) => {
  logger.info("request", { method: req.method, path: req.path });   // never the body
  next();
});

router.post("/signup", express.urlencoded({ extended: false }), async (req, res) => {
  const { full_name, email, phone, password, over16, terms } = req.body;
  if (!over16 || !terms || typeof password !== "string" || password.length < 12) return res.sendStatus(400);

  const salt = randomBytes(16);
  const key = (await scryptAsync(password, salt, 64)) as Buffer;
  const hash = `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
  const granted = ADULT_PURPOSES.filter((p) => req.body[p] === "on");

  // One statement, so the account and its consent evidence are saved together
  const { rows } = await db.query(
    `with u as (
       insert into users(full_name,email,phone,password_hash) values ($1,$2,$3,$4) returning id
     ), c as (
       insert into consent_events(subject_id,purpose,action,notice_version,method)
       select u.id, p, 'granted', $5, 'signup_checkbox' from u, unnest($6::text[]) as p
     )
     select id from u`,
    [full_name, email, phone, hash, NOTICE_VERSION, granted]);

  if (granted.includes("analytics")) mixpanel.track("signup", { distinct_id: rows[0].id });
  res.status(201).json({ id: rows[0].id });
});

// Grant or withdraw, for yourself or for your own child
router.put("/consents/:purpose", requireAuth, express.json(), async (req, res) => {
  const purpose = req.params.purpose as any;
  const { granted, studentId = null } = req.body;
  const isChild = (CHILD_PURPOSES as readonly string[]).includes(purpose);
  if (!isChild && !(ADULT_PURPOSES as readonly string[]).includes(purpose)) return res.sendStatus(404);
  if (typeof granted !== "boolean" || isChild !== Boolean(studentId)) return res.sendStatus(400);
  if (isChild) {
    const { rows } = await db.query("select 1 from students where id=$1 and parent_id=$2", [studentId, req.user.id]);
    if (!rows.length) return res.sendStatus(404);
  }
  await recordConsent(req.user.id, studentId, purpose, granted ? "granted" : "withdrawn", "settings");
  if (!granted && purpose === "child_ai") await deleteStudentVectors(studentId);
  res.sendStatus(204);
});

router.get("/users/:id", requireAuth, async (req, res) => {
  if (req.user.id !== req.params.id) return res.sendStatus(404);
  const { rows } = await db.query(
    "select id,full_name,email,phone from users where id=$1 and deleted_at is null", [req.params.id]);
  rows[0] ? res.json(rows[0]) : res.sendStatus(404);
});

router.delete("/users/:id", requireAuth, async (req, res) => {
  if (req.user.id !== req.params.id) return res.sendStatus(404);
  await db.query("update users set deleted_at=now() where id=$1 and deleted_at is null", [req.params.id]);
  res.sendStatus(204);   // purged by the retention job after 30 days
});
```

`requireAuth` must also reject soft-deleted accounts. Every marketing send (Twilio is in `package.json`, but no sending code is here) must call `hasConsent(userId, "marketing_sms")` first.

### 5. Vector store: `src/rag/index.ts`

Withdrawal has to reach the copies. ID prefixes make per-student deletion possible. **Existing vectors must be deleted and re-indexed**, because they lack the prefix and tutor filter.

```ts
import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
import { hasConsent } from "../consent";

const index = new Pinecone().index("lankalearn-notes");
const openai = new OpenAI();
const embed = async (input: string) =>
  (await openai.embeddings.create({ model: "text-embedding-3-small", input })).data[0].embedding;

export async function indexNote(note: {
  id: string; studentId: string; parentId: string; tutorId: string; text: string;
}) {
  if (!(await hasConsent(note.parentId, "child_ai", note.studentId))) return;
  await index.upsert([{
    id: `${note.studentId}#${note.id}`,
    values: await embed(note.text),
    metadata: { studentId: note.studentId, tutorId: note.tutorId, text: note.text },
  }]);
}

export async function search(tutorId: string, question: string) {
  return index.query({
    vector: await embed(question), topK: 5, includeMetadata: true,
    filter: { tutorId: { $eq: tutorId } },
  });
}

export async function deleteStudentVectors(studentId: string) {
  // Collect all IDs before deleting, so pagination isn't disturbed
  const ids: string[] = [];
  let paginationToken: string | undefined;
  do {
    const page = await index.listPaginated({ prefix: `${studentId}#`, paginationToken });
    ids.push(...(page.vectors ?? []).map((v) => v.id!));
    paginationToken = page.pagination?.next;
  } while (paginationToken);
  for (let i = 0; i < ids.length; i += 1000) await index.deleteMany(ids.slice(i, i + 1000));
}
```

### 6. LLM and telemetry: `src/ai/support-bot.ts`, `src/sentry.ts`

The bot no longer sends names, NIC, phone or learning notes, and no longer logs prompts.

```ts
import OpenAI from "openai";
import { db } from "../db";
import { hasConsent } from "../consent";

const openai = new OpenAI();
const redact = (s: string) => s
  .replace(/\b(\d{9}[VvXx]|\d{12})\b/g, "[NIC]")
  .replace(/(?:\+94|0)7\d{8}\b/g, "[PHONE]")
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[EMAIL]");

export async function handleTicket(ticketId: string) {
  const { rows } = await db.query("select body, user_id from tickets where id=$1", [ticketId]);
  if (!rows[0]) return null;
  // Free text may mention a child, so require consent for every child on the account
  const { rows: kids } = await db.query("select id from students where parent_id=$1", [rows[0].user_id]);
  for (const k of kids)
    if (!(await hasConsent(rows[0].user_id, "child_ai", k.id))) return null;   // a human handles it

  const r = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: "You are a support agent. Summarise the ticket and draft a reply." },
      { role: "user", content: redact(rows[0].body) },
    ],
  });
  return r.choices[0].message.content;
}
```

```ts
// src/sentry.ts
import * as Sentry from "@sentry/node";
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  sendDefaultPii: false,
  tracesSampleRate: 0.1,
  beforeSend(event) {
    if (event.request) { delete event.request.data; delete event.request.cookies; delete event.request.headers; }
    delete event.user;
    return event;
  },
});
```

The regex redaction does not catch names or addresses.

### 7. Retention job: `src/jobs/retention.ts` (run daily)

The Act sets no fixed periods (s. 9 🟢 says "as may be necessary"). **The numbers below are my proposals 💡 for you to confirm**, then publish in the notice.

```ts
import { createClient } from "@supabase/supabase-js";
import { db } from "../db";
import { deleteStudentVectors } from "../rag";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const ok = ({ error }: { error: unknown }) => { if (error) throw error; };

export async function runRetention() {
  const { rows: due } = await db.query(
    "select id from users where deleted_at < now() - interval '30 days'");

  for (const { id } of due) {
    // External copies first: if one fails, the user row remains and the next run retries
    const { rows: kids } = await db.query("select id from students where parent_id=$1", [id]);
    for (const k of kids) await deleteStudentVectors(k.id);
    ok(await supabase.from("messages").delete().or(`sender_id.eq.${id},recipient_id.eq.${id}`));
    await db.query(
      `with gone as (delete from users where id=$1 returning id)
       insert into erasure_log(subject_id) select id from gone`, [id]);
  }

  await db.query("delete from request_logs where created_at < now() - interval '30 days'");
  ok(await supabase.from("messages").delete()
    .lt("created_at", new Date(Date.now() - 365 * 86_400_000).toISOString()));
  await db.query(
    `delete from consent_events where subject_id in
       (select subject_id from erasure_log where erased_at < now() - interval '6 years')`);
}
```

The job does **not** yet cover:
- **Mixpanel:** past events are keyed by email and include NIC and religion. Request deletion through Mixpanel's data deletion API.
- **`tickets`:** it is queried but missing from `schema.sql`. Add its retention rule, and `on delete cascade`, or the purge may fail.
- **NIC scans:** the key layout isn't in the repo, so per-user deletion can't be written. As a backstop:

```hcl
resource "aws_s3_bucket_lifecycle_configuration" "kyc" {
  bucket = aws_s3_bucket.kyc_uploads.id
  rule {
    id     = "expire-nic-scans"
    status = "Enabled"
    filter {}
    expiration { days = 90 }   # confirm verification always finishes within this
  }
}
```

## Before 1 January
1. Do the "fix today" list.
2. Stop all marketing SMS and partner sharing until people opt in again.
3. Collect parent consent for existing students (Sch. II(a)), and pause AI processing of their data until you have it.
4. Publish the privacy notice with your confirmed retention periods.
5. Deal with overseas transfers, which I didn't review in depth. AWS Singapore, Supabase, Vercel `iad1`, OpenAI, Pinecone and Mixpanel each need a transfer instrument under the 📜 Directives No. 1 of 2026 (18 Dec 2026) and s. 26 🟢.