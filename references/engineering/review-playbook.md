# Review playbook: auditing a codebase, schema, API or infrastructure for PDPA

Use this for Workflow 1 (review) and for any focused review (schema only, API only, consent only, …). Legal checks: `references/engineering/dev-checklist.md`. Fix code: `references/engineering/implementation-patterns.md`. Report formats: `assets/templates/compliance-audit-report.md` (for management and compliance) or `assets/templates/remediation-report.md` (for engineers).

## 0. Ground rules for a review

- **Evidence or it didn't happen.** Every finding cites `path:line` (or a resource name for infrastructure) and quotes or describes the actual code. Discard anything you could not confirm by reading it.
- **One finding = one fix.** State the PDPA hook (section), the status marker (🟢 🟡 📜 📝 💡), the severity and a concrete fix in the project's own stack.
- **Separate law from best practice.** "s. 10 requires appropriate security" is law. "Use Argon2id" is 💡. Don't call a recommendation a legal requirement.
- **State assumptions** (controller or processor? any users under 16? where is it hosted?) instead of asking, unless the answer changes the findings. Ask at most 1–2 questions.
- **Don't run destructive commands, and don't read real secrets aloud.** If you find a committed secret, report its location and type, never its value.

## 1. Scope and map (10 minutes)

Run these searches. Adjust paths and globs to the repo.

| What | Where to look | Search hints |
|---|---|---|
| Data models | migrations, `schema.prisma`, `models.py`, `*.entity.ts`, `schema.sql`, Mongoose schemas, `supabase/migrations` | `create table`, `model `, `Schema(`, `@Entity` |
| Personal-data fields | everywhere | `nic\|national_id\|passport\|phone\|mobile\|email\|dob\|birth\|address\|lat\|lng\|location\|ip_addr\|device_id\|salary\|bank\|account_no\|card\|health\|diagnos\|religion\|ethnic\|race\|caste\|biometric\|face\|fingerprint\|guardian\|student\|child\|gender\|sexual` |
| API surface | `routes/`, `controllers/`, `app/api/`, `pages/api/`, `resolvers/`, `*.graphql`, OpenAPI specs | `router.`, `@Get(`, `export async function GET`, `type Query`, `@app.route` |
| Frontend collection | forms, onboarding, checkout, profile | `<input`, `useForm`, `name="nic"`, `type="checkbox"`, `defaultChecked`, `checked` |
| Auth / authz | middleware, guards, policies, RLS, Firebase rules | `auth`, `session`, `jwt`, `role`, `isAdmin`, `policy`, `enable row level security`, `allow read` |
| Logging | logger setup, middleware | `console.log(`, `logger.`, `print(`, `morgan`, `pino`, `winston`, `req.body` |
| Third parties | `package.json`, `requirements.txt`, `go.mod`, `Gemfile`, SDK imports | see `references/engineering/cross-border-and-hosting.md` § Engineering search patterns |
| Infra / config | Terraform, CDK, `vercel.json`, `supabase/config.toml`, `docker-compose.yml`, `.env*`, k8s manifests | `region`, `public`, `acl`, `0.0.0.0/0`, `publicly_accessible`, `encrypted` |
| Jobs / retention | cron, queues, schedulers | `cron`, `schedule`, `pg_cron`, `expireAfterSeconds`, `lifecycle`, `deleted_at`, `purge` |
| AI | LLM SDKs, prompts, embeddings, vector DBs | `openai`, `anthropic`, `embedding`, `pinecone`, `pgvector`, `weaviate`, `qdrant`, `chroma`, `prompt`, `messages:` |
| Secrets | repo-wide | `sk-`, `AKIA`, `service_role`, `PRIVATE KEY`, `password=`, `.env` committed |

Output of this step: a **data map** listing each data category → where it is collected → where it is stored → who and what reads it → where it is sent → how long it is kept.

## 2. Focused review procedures

### 2.1 Database schema (PostgreSQL, MySQL, MongoDB, Firestore)
1. Classify every column or field as personal, special-category (s. 56) or not personal. Child data (under 16) is always special category.
2. **Minimisation (s. 7):** flag fields with no purpose in the code (written but never read), full DOB where only age matters, NIC where an internal ID would do, free-text "notes" fields that collect anything.
3. **Security (s. 10):** high-risk fields (NIC, passport, health, biometrics, financial, children's data) stored in plaintext → **HIGH**. Check for field-level encryption or a hashed lookup column.
4. **Retention (s. 9):** is there a `created_at` or `deleted_at` plus a purge job? Soft delete with no purge → **MEDIUM**.
5. **Consent evidence (Sch. III(a)):** a single `marketing_opt_in boolean` with no timestamp, notice version or history → **MEDIUM**. See the `consent_events` pattern.
6. **Access (s. 10):** Supabase or Postgres RLS on exposed tables; Firestore rules; DB roles. A table holding personal data without RLS where the public key can reach it → **HIGH**.
7. **Rights readiness (s. 12(1)(h), Part II 🟡):** can one user's data be found and exported or deleted across tables (consistent foreign keys to `user_id`)? Orphaned copies in JSON blobs → **LOW** or **MEDIUM**.

### 2.2 REST and GraphQL APIs
1. **Broken object-level authorisation (IDOR):** every `/:id` route or resolver checks ownership or role. Missing check on personal data → **HIGH** (s. 10).
2. **Over-exposure (s. 7, s. 10):** responses serialise whole ORM objects (`res.json(user)`) including `password_hash`, NIC or internal notes. Use DTOs or allow-lists.
3. **GraphQL specifics:** introspection disabled in production for internal APIs 💡; field-level auth on PII fields; query depth and complexity limits; no `users { nic phone }` reachable by any logged-in user.
4. **Bulk export endpoints:** admin exports need role checks, audit logging and rate limits.
5. **Transport:** HTTPS only, HSTS 💡, no PII in URLs or query strings (it ends up in logs and referrers).
6. **Rate limiting** on login, OTP, signup and password reset (s. 10; 💡 OWASP).
7. **Errors:** stack traces or SQL errors returned to clients → **MEDIUM**.

### 2.3 Frontend forms and consent UX
1. Every input maps to a purpose. Unnecessary required fields → s. 7.
2. A **notice at collection** (Sch. V item 1): a short notice with a link to the full policy, at or before the form.
3. **Consent (Sch. III):** separate from T&Cs (III(b)); **not pre-ticked** (`defaultChecked`, `checked` → **HIGH** if it's the only basis for marketing or special-category data); the service isn't conditional on unnecessary consent (III(c)); withdrawal explained before consent (III(d)); one checkbox per purpose.
4. **Children:** if users may be under 16, add an age gate and a parent or guardian consent flow (Sch. II(a)). Don't over-collect for age checks 💡.
5. **Client storage:** no PII or tokens in `localStorage` where XSS could read them 💡; no PII in analytics events; session replay masks inputs.
6. **Cookie and tracking banner 💡:** the PDPA has no cookie-specific rule, but online identifiers are personal data (s. 56). Non-essential tracking needs a lawful basis, usually consent.

### 2.4 Authentication and authorisation
- Password hashing with a modern KDF (bcrypt, scrypt, Argon2id) 💡 under s. 10. Plaintext or MD5/SHA1 passwords → **HIGH**.
- MFA for admin and back-office access 💡 (s. 10). Admin panels on the public internet without MFA → **MEDIUM** to **HIGH**.
- Role model: least privilege; support staff can't see NIC or health data unless needed (s. 7, s. 10).
- Session handling: expiry, rotation on login, `HttpOnly` + `Secure` + `SameSite` cookies 💡.
- Audit trail for reads and exports of sensitive records (s. 12(1)(a), s. 23 readiness).

### 2.5 Data collection and processing purposes
- For each data flow, record purpose (s. 6), basis (Sch. I or II), notice item (Sch. V) and retention (s. 9) in the ROPA (`assets/templates/ropa.md`).
- Look for **secondary use**: marketing from support data, model training on user content, sharing with partners. Each needs a compatible purpose or a new basis and notice (s. 6, Sch. V item 2).

### 2.6 Retention and deletion
- Each store has a period, and an **automated** mechanism enforces it: cron, TTL, lifecycle rule (s. 9).
- Deletion reaches every copy: replicas, search indexes, caches, data warehouse, analytics, object storage, vector stores, processors and backups (on rotation).
- Account deletion: is it real deletion or anonymisation, or just `is_active=false`?
- Templates: `assets/templates/retention-policy.md`.

### 2.7 Cross-border transfers and cloud infrastructure
- List every region and every vendor endpoint that receives personal data. Check that each has an instrument (📜 2026 Directive) and appears in the privacy notice (Sch. V 1(h)).
- Infrastructure checks per provider: `references/engineering/cross-border-and-hosting.md` § Provider playbooks.
- Public buckets, open security groups (`0.0.0.0/0` on DB ports), `publicly_accessible = true` RDS, unencrypted volumes → **HIGH** when they hold personal data.

### 2.8 Third-party processors
- Vendor inventory with data shared, region, processor agreement and instrument (s. 21, s. 26).
- SDK defaults that over-collect: Sentry `sendDefaultPii`, analytics autocapture, session replay with unmasked inputs, chat widgets reading page content.
- Checklist: `assets/templates/processor-agreement-checklist.md`.

### 2.9 AI, ML and LLM features
Follow `references/ai/ai-and-emerging-tech.md` §9 (review checklist).

### 2.10 Logging and observability
- No request bodies, tokens, NIC, passwords or OTPs in logs → otherwise **MEDIUM** (**HIGH** for credentials or special-category data).
- Log retention is defined; access to logs is restricted.

## 3. Severity

| Severity | Use when |
|---|---|
| **HIGH** | Likely breach of an in-force obligation, or a serious breach risk: special-category or child data exposed; no lawful basis; plaintext identifiers or secrets; personal data readable without auth; personal data sent to a third party without a contract |
| **MEDIUM** | A missing control the Act expects: retention, notice, records, processor contract, consent evidence, DPIA trigger, transfer instrument |
| **LOW** | Hygiene and readiness: Part II flows, documentation, naming, defence in depth 💡 |

Raise severity one level for children's or special-category data. Lower it one level if the data is properly encrypted and keys are separate.

## 4. Report

Default (in chat): a summary of the top 3 risks → a findings table (most severe first) → the data map → a list of processors and transfers → quick wins → open questions and assumptions → offer to implement.

Findings table columns: `# | Severity | Finding | Evidence (path:line) | PDPA hook | Status | Fix`.

For a document deliverable, fill in `assets/templates/compliance-audit-report.md` (audience: management, DPO) or `assets/templates/remediation-report.md` (audience: engineers, as a ticket backlog).

## 5. Fixing

If the user accepts, implement fixes in the project's stack using `references/engineering/implementation-patterns.md`. Write migrations rather than editing old ones; add tests for authorisation fixes; never delete production data as part of a "fix".
