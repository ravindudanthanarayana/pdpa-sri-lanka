# Implementation patterns

Copy-adapt patterns for the controls the PDPA expects. Each names the legal hook. The code is illustrative: adapt names, error handling and key management to the project. Patterns are 💡 engineering choices; the legal requirement is the cited section.

Contents: [1 Consent ledger](#1-consent-ledger-sch-iii-s-14) · [2 Field encryption and NIC lookup](#2-field-level-encryption-and-nic-lookup-s-7-s-10) · [3 Retention jobs](#3-retention-and-deletion-jobs-s-9) · [4 Log redaction](#4-log-and-telemetry-redaction-s-7-s-10) · [5 Rights requests](#5-data-subject-request-pipeline-s-121h-part-ii-) · [6 Authorisation](#6-authorisation-s-10) · [7 Children](#7-children-and-guardian-consent-s-56-sch-iia) · [8 LLM gateway](#8-llm-gateway-with-redaction-ss-6-7-10-26) · [9 Breach readiness](#9-breach-readiness-s-23)

## 1. Consent ledger (Sch. III, s. 14)

You must be able to **demonstrate** consent (Sch. III(a)), per purpose, with the notice the person saw. Use an append-only event table, not a boolean.

```sql
-- PostgreSQL
create table consent_events (
  id              bigserial primary key,
  subject_id      uuid not null references users(id) on delete cascade,
  purpose         text not null check (purpose in ('marketing_sms','marketing_email','analytics','partner_sharing','health_data')),
  action          text not null check (action in ('granted','withdrawn')),
  notice_version  text not null,            -- e.g. 'privacy-notice@2027-01-01'
  method          text not null,            -- 'signup_checkbox', 'settings_toggle', 'guardian_form'
  actor           text not null default 'self' check (actor in ('self','guardian','agent')),
  occurred_at     timestamptz not null default now(),
  user_agent      text                      -- optional; keep only if you need it as evidence
);
create index on consent_events (subject_id, purpose, occurred_at desc);

-- Current state = latest event per purpose
create view consent_state as
select distinct on (subject_id, purpose) subject_id, purpose, action = 'granted' as granted, occurred_at
from consent_events
order by subject_id, purpose, occurred_at desc;

-- Append-only: block UPDATE/DELETE for the app role
revoke update, delete on consent_events from app_user;
```

Rules: one row per purpose (granularity); withdrawal is a new `withdrawn` row and **must stop the processing** (Sch. III(d), s. 14(1) 🟡); check `consent_state` at the point of use (before sending a marketing SMS), not just at signup. When the user's account is erased, keep consent rows only if you need them as evidence, and say so in the retention policy.

## 2. Field-level encryption and NIC lookup (s. 7, s. 10)

Sri Lankan NIC formats: old `^[0-9]{9}[VvXx]$`, new `^[0-9]{12}$`.

Store the NIC **encrypted** (for when you truly need the value) and a **keyed hash** (HMAC) for lookups and deduplication. Never use a plain SHA-256 of the NIC: the space is small enough to brute-force.

```ts
// Node.js (TypeScript) — AES-256-GCM envelope; DEK from your KMS in production
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

const DEK = Buffer.from(process.env.PII_DEK_BASE64!, "base64");      // 32 bytes, fetched/decrypted via KMS
const LOOKUP_KEY = Buffer.from(process.env.PII_LOOKUP_KEY_BASE64!, "base64");

export function normaliseNic(nic: string): string {
  const v = nic.trim().toUpperCase();
  if (!/^(\d{9}[VX]|\d{12})$/.test(v)) throw new Error("Invalid NIC format");
  return v;
}
export function encryptField(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", DEK, iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64");   // iv|tag|ciphertext
}
export function decryptField(b64: string): string {
  const buf = Buffer.from(b64, "base64");
  const d = createDecipheriv("aes-256-gcm", DEK, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8");
}
export const lookupHash = (v: string) => createHmac("sha256", LOOKUP_KEY).update(v).digest("hex");
export const maskNic = (v: string) => v.replace(/^(.*)(.{4})$/, (_, a, b) => "*".repeat(a.length) + b);
```

```sql
alter table customers add column nic_enc text, add column nic_lookup char(64);
create unique index on customers (nic_lookup);
-- backfill with an application script, verify, then drop the plaintext column:
-- alter table customers drop column nic;
```

```python
# Python — same idea with the 'cryptography' package
import base64, hmac, hashlib, os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

DEK = base64.b64decode(os.environ["PII_DEK_BASE64"])
LOOKUP_KEY = base64.b64decode(os.environ["PII_LOOKUP_KEY_BASE64"])

def encrypt_field(plain: str) -> str:
    iv = os.urandom(12)
    return base64.b64encode(iv + AESGCM(DEK).encrypt(iv, plain.encode(), None)).decode()

def decrypt_field(token: str) -> str:
    raw = base64.b64decode(token)
    return AESGCM(DEK).decrypt(raw[:12], raw[12:], None).decode()

def lookup_hash(value: str) -> str:
    return hmac.new(LOOKUP_KEY, value.encode(), hashlib.sha256).hexdigest()
```

Key management: keys in AWS KMS, Azure Key Vault, GCP KMS or Vault, never in the repo or database. Rotate keys and re-encrypt. Separate keys from backups: the 📝 draft breach rules presume low risk where data is encrypted and keys are not compromised (draft r. 20).

## 3. Retention and deletion jobs (s. 9)

```sql
-- PostgreSQL + pg_cron: purge soft-deleted accounts after 30 days, OTPs after 1 day
select cron.schedule('pdpa-purge-deleted-users', '15 2 * * *', $$
  delete from users where deleted_at < now() - interval '30 days';
$$);
select cron.schedule('pdpa-purge-otps', '*/30 * * * *', $$
  delete from otp_codes where created_at < now() - interval '1 day';
$$);
-- Anonymise instead of delete where aggregate history is needed:
update orders set customer_name = null, phone = null, address = null, customer_id = null
where created_at < now() - interval '7 years';   -- legal retention period documented in the retention policy
```

```ts
// App scheduler (node-cron / BullMQ repeatable job) — cascade to processors and indexes
export async function eraseUser(userId: string) {
  await db.tx(async (t) => {
    await t.none("delete from users where id = $1", [userId]);       // FK cascades (incl. consent_events)
  });                                                                  // keep consent evidence? export it first, per retention policy
  await search.deleteByQuery({ userId });                              // OpenSearch / Algolia
  await vectorStore.delete({ filter: { user_id: userId } });           // RAG index
  await storage.deletePrefix(`uploads/${userId}/`);                    // S3 / Supabase Storage
  await analytics.deleteUser(userId);                                  // vendor deletion API
  await auditLog.write({ type: "erasure", userId, at: new Date() });   // keep evidence without the data
}
```

MongoDB: TTL indexes (`expireAfterSeconds`). S3, GCS and Azure Blob: lifecycle rules. Backups: set a rotation period and document that erased data disappears from backups within it.

## 4. Log and telemetry redaction (s. 7, s. 10)

```ts
// pino
import pino from "pino";
export const logger = pino({
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "req.body.password", "req.body.nic",
            "req.body.phone", "req.body.email", "*.otp", "*.token", "user.nic", "user.phone"],
    censor: "[REDACTED]",
  },
});
// Never: logger.info({ body: req.body }) on routes that take personal data.
```

```python
# Python logging filter
import logging, re
NIC = re.compile(r"\b(\d{9}[VvXx]|\d{12})\b")
PHONE = re.compile(r"(?:\+94|0)7\d{8}\b")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
class RedactPII(logging.Filter):
    def filter(self, record):
        msg = record.getMessage()
        for rx in (NIC, PHONE, EMAIL):
            msg = rx.sub("[REDACTED]", msg)
        record.msg, record.args = msg, ()
        return True
logging.getLogger().addFilter(RedactPII())
```

Sentry: `sendDefaultPii: false` plus a `beforeSend` that strips `request.data` and `user.email`. Analytics: send an internal pseudonymous ID, not the email or phone number.

## 5. Data subject request pipeline (s. 12(1)(h); Part II 🟡)

```sql
create table dsr_requests (
  id             uuid primary key default gen_random_uuid(),
  subject_id     uuid references users(id),
  requester_type text not null check (requester_type in ('self','parent_guardian','court_guardian','authorised_agent','heir')), -- s. 17(5)
  type           text not null check (type in ('access','withdraw_consent','object','rectify','erase','review_automated_decision')), -- ss. 13–16, 18
  received_at    timestamptz not null default now(),
  due_at         timestamptz not null,       -- received_at + 1 month, s. 17(1); set by trigger below
  extended_to    timestamptz check (extended_to <= received_at + interval '3 months'),               -- s. 17(1A)
  extension_notified_at timestamptz,                                                                  -- s. 17(1B): before due_at
  identity_verified_at  timestamptz,                                                                  -- s. 17(4)
  status         text not null default 'received' check (status in ('received','verifying','in_progress','granted','refused','partially_granted')),
  refusal_ground text,            -- s. 17(2)(a)–(h); record it (s. 17(3))
  decided_at     timestamptz,
  proof_document_ref text         -- representative proof (📝 draft appeals regs reg 2)
);
```

```sql
-- timestamptz + interval isn't immutable, so use a trigger rather than a generated column
create function dsr_set_due() returns trigger language plpgsql as $$
begin new.due_at := new.received_at + interval '1 month'; return new; end $$;
create trigger dsr_due before insert on dsr_requests for each row execute function dsr_set_due();
```

Flow: acknowledge → verify identity, without collecting excessive new data → collect from every system (the same fan-out as `eraseUser`) → decide → reply in writing (s. 11(b)). Refusals give reasons, unless the law prohibits that, and mention the right of appeal (s. 17(1C)). Free of charge (s. 17(6)). Letters: `assets/templates/dsr-response-letters.md`. Procedure: `assets/templates/dsr-procedure.md`.

## 6. Authorisation (s. 10)

```ts
// Express: ownership check on every object route
app.get("/api/users/:id", requireAuth, async (req, res) => {
  if (req.user.id !== req.params.id && !req.user.roles.includes("support")) return res.sendStatus(404);
  const u = await db.users.findById(req.params.id);
  res.json({ id: u.id, name: u.name, email: u.email });   // explicit allow-list, never the whole row
});
```

GraphQL: put authorisation in field resolvers for PII (`nic`, `phone`, `dob`). Supabase: RLS policies (see `references/engineering/cross-border-and-hosting.md` § Supabase). Firebase:

```
match /users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
```

## 7. Children and guardian consent (s. 56, Sch. II(a))

- Ask for **age band or "under 16?"** rather than a full DOB, unless the DOB is needed (s. 7).
- If under 16: block, or route to a guardian flow. Record guardian consent in `consent_events` with `actor='guardian'`, the purpose and the notice version. Keep proof proportionate.
- Turn off profiling and behavioural ads for child accounts 💡 (legitimate interests is weaker for children, Sch. I(f)). Expect a DPIA for any evaluation of children (s. 24(1)(a)).

## 8. LLM gateway with redaction (ss. 6, 7, 10, 26)

Route every LLM call through one module, so minimisation, logging and vendor settings live in one place.

```ts
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic();   // key from env; processor agreement and transfer assessment on file
const RX = [
  [/\b(\d{9}[VvXx]|\d{12})\b/g, "[NIC]"],
  [/(?:\+94|0)7\d{8}\b/g, "[PHONE]"],
  [/[\w.+-]+@[\w-]+\.[\w.]+/g, "[EMAIL]"],
] as const;
export const redact = (s: string) => RX.reduce((acc, [rx, tag]) => acc.replace(rx, tag), s);

export async function summariseTicket(ticketText: string) {
  const res = await client.messages.create({
    model: process.env.LLM_MODEL!,              // pin a model; re-run the DPIA on model or vendor change (s. 24(4))
    max_tokens: 500,
    messages: [{ role: "user", content: `Summarise this support ticket:\n\n${redact(ticketText)}` }],
  });
  return res.content;   // don't log the prompt or response unless needed; if logged, set retention
}
```

Regex redaction is a baseline, not a guarantee: names and addresses need NER or allow-listing. Details: `references/ai/ai-and-emerging-tech.md`.

## 9. Breach readiness (s. 23)

- Alerts on: mass exports, admin logins from new locations, spikes in 4xx/5xx on auth, public-bucket policy changes (CloudTrail or Config rules).
- Keep an **audit log** that can answer "which records, which users, when" within hours.
- A `breach_register` table or document, filled for every incident (📝 draft r. 19). Runbook: `assets/templates/breach-runbook.md`.
