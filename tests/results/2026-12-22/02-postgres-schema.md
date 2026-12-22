**PDPA review of `db/schema.sql`**

Part I (ss. 4–12) and Part III (ss. 20–26) start on **1 January 2027**, 10 days from now. Part II (data subject rights) and Part VII (penalties) are not yet in force. Fix these first:

1. Children's data, including learning difficulty notes, has no guardian consent record or extra protection.
2. NIC numbers are in plaintext and passwords use MD5.
3. Full request bodies are logged, with no retention limit.

## Findings

| # | Severity | Issue (line) | PDPA section | Fix |
|---|---|---|---|---|
| 1 | Critical | Data on under-16s has no recorded guardian consent, and `parent_id` is nullable (17–25) | ss. 5(b)–(c), 56; Sch. II(a), III(a) 🟢 1 Jan 2027 | M1 |
| 2 | Critical | `learning_difficulty_notes` (health data about a child) and `grade_reports` sit in the main table with no access restriction (23–24) | ss. 7, 10, 56; Sch. II 🟢 1 Jan 2027 | M2 |
| 3 | Critical | `password_md5` (11) | s. 10 🟢 1 Jan 2027 | M3 |
| 4 | High | `nic` in plaintext (7). Also confirm you need it at all | ss. 7, 10 🟢 1 Jan 2027 | M4 |
| 5 | High | `request_logs.body` stores full requests, so it can copy passwords, NICs and children's data (37–43) | ss. 7, 9, 10 🟢 1 Jan 2027 | M5 |
| 6 | High | `religion`, a special category, is collected "for community features" (10) | ss. 6, 7; Sch. II 🟢 1 Jan 2027 | M6 |
| 7 | High | `ai_risk_flag` auto-suspends tutors, with no reason, model version or review (33) | ss. 8, 24(1)(a), Sch. V 1(m) 🟢 1 Jan 2027; s. 18 🟡 | M7 |
| 8 | High | Soft delete only, no retention limits, and foreign keys block hard deletion (14, 19, 30–31) | s. 9 🟢 1 Jan 2027; s. 16 🟡 | M8 |
| 9 | Medium | `marketing_opt_in default true` (12) | s. 56 "consent", Sch. III 🟢 1 Jan 2027; s. 27 🟡 | M9 |
| 10 | Medium | `age` goes out of date (21). Scores are unconstrained (32) | s. 8 🟢 1 Jan 2027 | M10 |

`date_of_birth`, `home_address` and `school` (8, 9, 22) also need a stated purpose under s. 7. If you have none, drop them. The schema alone can't settle that.

## Proposed migrations (not applied or tested)

Periods such as 30 days are placeholders for you to decide.

**M1: guardian consent**
```sql
create table consent_records (
  id             bigserial primary key,
  subject_id     uuid not null,   -- user or student; no FK, so evidence outlives a purge
  given_by       uuid not null,   -- the parent or guardian, for a child
  purpose        text not null,
  notice_version text not null,
  method         text not null,   -- how consent and guardianship were verified
  granted_at     timestamptz not null default now(),
  withdrawn_at   timestamptz
);
-- after backfilling any orphaned students:
alter table students alter column parent_id set not null;
```
Don't backfill consent rows for existing students. Ask the guardians.

**M2: separate and restrict sensitive student data**
```sql
create table student_sensitive (
  student_id                    uuid primary key references students(id) on delete cascade,
  grade_reports_enc             bytea,
  learning_difficulty_notes_enc bytea,
  key_version                   int not null
);
alter table student_sensitive enable row level security;
alter table student_sensitive force row level security;
create policy guardian_only on student_sensitive using (
  exists (select 1 from students s
          where s.id = student_id
            and s.parent_id = nullif(current_setting('app.user_id', true), '')::uuid));
-- encrypt and copy in application code, verify, then:
alter table students drop column grade_reports, drop column learning_difficulty_notes;
```
The app must set `app.user_id` for each transaction and must not connect as a superuser or a `BYPASSRLS` role. Add policies for any tutors or staff who need access.

**M3: passwords**
```sql
alter table users add column password_hash text;
alter table users alter column password_md5 drop not null;
-- app job now: password_hash = argon2id(password_md5), marked as wrapped;
-- replace with argon2id(password) at next login
alter table users drop column password_md5;   -- once every row has password_hash
```

**M4: NIC**
```sql
alter table users add column nic_enc bytea, add column nic_hmac bytea,
                  add column nic_key_version int;
create unique index users_nic_hmac_uq on users (nic_hmac);  -- resolve duplicates first
alter table users alter column nic drop not null;
-- backfill from application code with keys held in a KMS, then:
alter table users drop column nic;
```

**M5: request logs**
```sql
alter table request_logs drop column body;
update request_logs set ip = set_masklen(ip, case family(ip) when 4 then 24 else 48 end)::cidr::inet;
create index request_logs_created_idx on request_logs (created_at);
-- daily job:
delete from request_logs where created_at < now() - interval '30 days';
```
Stop the app writing `body` first, and check `path` for personal data in URLs. Old bodies also remain in backups until those expire.

**M6: religion**
```sql
alter table users drop column religion;   -- irreversible
```
If a community feature really needs it, make it optional, in its own table, with separate explicit consent.

**M7: AI flags need human review**
```sql
create table tutor_risk_reviews (
  id            bigserial primary key,
  tutor_id      uuid not null references users(id) on delete cascade,
  model_version text not null,
  reasons       jsonb not null,
  status        text not null default 'pending'
                check (status in ('pending','upheld','dismissed')),
  reviewed_by   uuid references users(id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz not null default now()
);
alter table tutor_ratings drop column ai_risk_flag;
```
The nightly job must write `pending` rows, and suspension should follow only an `upheld` review. Do a DPIA before this processing continues (s. 24), and tell tutors about it (Sch. V 1(m)).

**M8: retention and real deletion**
```sql
alter table students add column deleted_at timestamptz;
alter table students drop constraint students_parent_id_fkey,
  add foreign key (parent_id) references users(id) on delete cascade;
alter table tutor_ratings drop constraint tutor_ratings_tutor_id_fkey,
  drop constraint tutor_ratings_student_id_fkey,
  add foreign key (tutor_id) references users(id) on delete cascade,
  add foreign key (student_id) references students(id) on delete cascade;
-- daily job:
delete from users    where deleted_at < now() - interval '30 days';
delete from students where deleted_at < now() - interval '30 days';
```
If the law requires you to keep some records, copy those out before the purge. `consent_records` needs its own retention period.

**M9: marketing opt-in**
```sql
alter table users alter column marketing_opt_in set default false;
update users set marketing_opt_in = false;  -- unless you can prove an affirmative opt-in
alter table users alter column marketing_opt_in set not null;
```

**M10: accuracy**
```sql
alter table students add column birth_year int, add column birth_month int
  check (birth_month between 1 and 12);
alter table students drop column age;  -- after collecting birth month and year from guardians
alter table tutor_ratings add check (score between 1 and 5);  -- adjust to your scale
```

## Scope and assumptions
- I reviewed only the schema, so I haven't checked how the app uses it, whether storage is encrypted at rest, where it's hosted or what notices you show.
- I assumed LankaLearn is the controller and serves people in Sri Lanka.
- Several migrations drop columns. Back up first, deploy the app changes before each drop, and give the backups an expiry date.

This is engineering guidance, not legal advice. No files were modified.