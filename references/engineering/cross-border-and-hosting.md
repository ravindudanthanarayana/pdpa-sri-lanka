# Cross-border flows, cloud hosting and third-party APIs

Most Sri Lankan apps run on foreign infrastructure. This file applies s. 26 (as substituted in 2025) and the 📜 **final Cross-Border Data Flows Directives No. 1 of 2026** to everyday stacks. Directive details: `references/legal/dpa-instruments.md` §A. Template: `assets/templates/cross-border-transfer-assessment.md`.

Markers: 🟢 in force from 1 Jan 2027 · 📜 final DPA directive · 📘 official DPA guidance (not binding) · 💡 engineering recommendation.

**Two DPA positions to state up front (📘 FAQ N.1, N.3):** the PDPA does **not** require data to be stored in Sri Lanka, and transfers need **no prior DPA approval**. What they need is an instrument under the 2026 directive, or a s. 26(3) exception, in place before the data moves.

## Is it a cross-border data flow?

"Cross-border data flow" means "the movement of personal data out of the territory of Sri Lanka for the purpose of processing personal data in a third country" (s. 56). "Third country" means "any other territory or country other than Sri Lanka" (s. 56 as amended).

| Situation | Cross-border? |
|---|---|
| DB on AWS `ap-southeast-1` (Singapore) or `ap-south-1` (Mumbai); Supabase, Neon, PlanetScale or MongoDB Atlas outside Sri Lanka | **Yes** |
| Frontend on Vercel or Netlify where serverless functions handle personal data in foreign regions | **Yes** |
| Firebase, Google Workspace or Microsoft 365 storing user data | **Yes** (usually) |
| Calling OpenAI, Anthropic or Gemini APIs with user names, messages or CVs | **Yes** |
| Sentry, PostHog, Mixpanel or GA receiving user IDs, IPs or emails | **Yes** |
| SendGrid, SES or Resend sending emails to users | **Yes** (email addresses + content) |
| Twilio for OTP SMS | **Yes** |
| CDN edge caching of pages that contain personal data (authenticated HTML or API responses) | **Likely yes.** Avoid caching personalised responses 💡 |
| Local SMS gateway or local data centre where the data stays in Sri Lanka | No (still a processor, so you still need a contract under s. 21) |
| Data only routed through Sri Lanka in transit | Derogation s. 26(3)(f) |

## The rule

1. **s. 26(1) 🟢:** you may transfer **only where** you ensure compliance with Part I, Part II and ss. 20–25. All your obligations travel with the data.
2. **s. 26(2) 🟢 + 📜 Directive 2:** adopt **one** instrument: (a) binding corporate rules, (b) an agreement, (c) a code of conduct, (d) a binding certification scheme, or (e) a cross-border processing impact assessment.
3. **📜 Directive 4:** BCRs, an agreement, a code or a certification qualifies only if it puts **written, binding, enforceable** controller or processor obligations on the recipient **and expressly confers enforceable rights on data subjects**.
4. **📜 Directive 5:** a cross-border processing impact assessment qualifies if you assessed the third country's **data protection law and enforcement** and the recipient's **binding commitments**, and **reasonably concluded** that together they give appropriate safeguards and remedies.
5. **📜 Directive 7:** onward transfer to a recipient the Act may not reach (s. 2(1)) requires **board oversight** and an **annual report** to the board.
6. **📜 Directive 9:** give the DPA copies of the instrument (and annual reports). The trigger wording is ambiguous: keep copies ready to send at once.
7. **s. 26(3) derogations** ("notwithstanding" (1)): explicit consent after being told the risks; contract necessity with the data subject (or pre-contract steps they asked for); legal claims; public interest (Sch. I(g)); emergency; transit only; other prescribed conditions. Use them for exceptions, not as your main basis 💡.
8. **s. 26(4)–(5):** public authorities can't transfer categories the Minister prescribes. None are prescribed in the sources as of 22 Dec 2026.

DPA Circular 01/2026 (para 4.6) says the 2025 change gives public and private sectors "an equal opportunity to leverage global cloud infrastructure", while requiring "binding and enforceable instruments under Section 26(2)".

## Practical recipe for a typical startup, agency or freelancer

1. **List every vendor** that receives personal data, with its region and what data it gets. Put it in the data inventory (`assets/templates/data-inventory.md` §B).
2. **Accept or sign each vendor's processor agreement.** Check it against 📜 directive 4:
   - Does it impose binding processor obligations (instructions only, confidentiality, security, audits, deletion or return, sub-processor flow-down)? This mirrors s. 22.
   - Does it **expressly give data subjects enforceable rights**? GDPR SCCs have third-party-beneficiary clauses; check whether the vendor's terms apply them to your (non-EU) data.
   - Save a dated PDF.
3. **Where step 2 is uncertain, write a cross-border processing impact assessment** (📜 directive 5) for each vendor and country: the law and regulator there, the vendor's binding commitments, and technical safeguards (encryption, key custody, access logging). Template: `assets/templates/cross-border-transfer-assessment.md`. Many teams do both 💡.
4. **Check certifications properly.** Only Global CBPR, Europrivacy, accredited GDPR certifications, or substantially similar accredited schemes are **instruments** (📜 Schedule). ISO 27001, SOC 2 and PCI DSS are security evidence for the s. 21(1)(a) due diligence and the directive 5 assessment. They are not instruments by themselves.
5. **Pick regions deliberately 💡.** Choose the nearest region with a strong legal framework. If a client (bank, hospital, government) has sector rules or localisation demands, check those first.
6. **Disclose transfers** in the privacy notice (Sch. V 1(h)): countries or regions and vendor categories.
7. **Minimise what crosses the border 💡:** send IDs instead of names to analytics; redact NIC and phone numbers before LLM calls; turn off IP capture; encrypt sensitive fields with keys you hold.
8. **Keep the evidence** ready for the DPA (📜 directive 9): instruments, assessments, board reports.

## Provider playbooks

These are engineering checks 💡 that implement ss. 10, 21 and 26. Vendor names, products and regions change, so confirm against the provider's current documentation. The legal point never changes: if the data leaves Sri Lanka, you need an instrument.

### AWS
- **Region:** pick it explicitly (`ap-south-1` Mumbai, `ap-southeast-1` Singapore, …). Use an SCP or `aws:RequestedRegion` condition to stop resources being created in other regions by accident.
- **Contract:** the AWS Data Processing Addendum is part of the service terms. Record which version you accepted and when.
- **Encryption:** KMS keys for RDS, Aurora, S3, EBS and DynamoDB. A customer-managed key for sensitive data, so you can show "keys not compromised" (📝 draft breach rule r. 20).
- **S3:** account-level Block Public Access on; bucket policies deny non-TLS (`aws:SecureTransport`); lifecycle rules for retention (s. 9); Object Lock only where law requires immutability.
- **Logging:** CloudTrail (management + data events for buckets holding personal data), with log retention set. Don't put PII in CloudWatch logs.
- **Backups:** an AWS Backup plan with defined retention, so erased data ages out of backups.
- **Example (Terraform):**
  ```hcl
  resource "aws_s3_bucket_public_access_block" "kyc" {
    bucket                  = aws_s3_bucket.kyc.id
    block_public_acls       = true
    block_public_policy     = true
    ignore_public_acls      = true
    restrict_public_buckets = true
  }
  resource "aws_s3_bucket_lifecycle_configuration" "kyc" {
    bucket = aws_s3_bucket.kyc.id
    rule {
      id     = "pdpa-s9-retention"
      status = "Enabled"
      filter {}
      expiration { days = 1825 } # documented legal retention period, see ROPA
    }
  }
  ```

### Microsoft Azure
- **Region:** choose the region (e.g. Central India, Southeast Asia) and enforce it with **Azure Policy "Allowed locations"**.
- **Contract:** the Microsoft Products and Services Data Protection Addendum (DPA) applies to online services. Record the version.
- **Encryption:** Key Vault with customer-managed keys for Azure SQL (TDE), Storage and Cosmos DB, for sensitive data.
- **Access:** Entra ID with MFA and Conditional Access for admins; Private Endpoints for databases holding personal data.
- **Logging:** Diagnostic settings to Log Analytics with a defined retention period; Defender for Cloud recommendations.

### Google Cloud
- **Region:** use the **resource locations organisation policy** (`gcp.resourceLocations`) to restrict regions (e.g. `asia-south1`, `asia-southeast1`).
- **Contract:** the Cloud Data Processing Addendum. Record the version.
- **Encryption:** CMEK via Cloud KMS for Cloud SQL, GCS and BigQuery datasets with personal data.
- **BigQuery:** column-level security or policy tags on PII columns; table expiration for retention.
- **Firebase:** Firestore and Storage **security rules** must restrict every collection that holds personal data. `allow read, write: if true;` is a HIGH finding.

### Vercel
- **Function region:** serverless and edge functions run where configured. Set the function region (e.g. `bom1` Mumbai or `sin1` Singapore) in project settings or `vercel.json`, and treat it as a transfer location.
- **Contract:** accept Vercel's DPA and record it.
- **Caching:** never cache authenticated or personalised responses at the edge (`Cache-Control: private, no-store`).
- **Logs:** runtime logs and log drains may capture request bodies. Redact PII before logging.
- **Env vars:** secrets live in project environment variables, never in `NEXT_PUBLIC_*` variables, which ship to the browser.

### Supabase
- **Region:** chosen at project creation; it can't be changed in place. Record it in the inventory.
- **RLS:** **enable Row Level Security on every table in exposed schemas** that holds personal data, with explicit policies. Tables without RLS are readable with the public `anon` key: **HIGH** finding.
  ```sql
  alter table public.profiles enable row level security;
  create policy "own profile" on public.profiles
    for select using (auth.uid() = id);
  create policy "update own profile" on public.profiles
    for update using (auth.uid() = id) with check (auth.uid() = id);
  ```
- **Keys:** the `service_role` key must never reach the browser or a mobile app. Search for it in frontend code and `NEXT_PUBLIC_*` variables.
- **Storage:** private buckets for NIC scans and documents; signed URLs with short expiry.
- **Contract:** accept Supabase's DPA. Note that Supabase runs on AWS (a sub-processor), so list both.

### PostgreSQL (any host)
- Use `pgcrypto` or application-level envelope encryption for NIC, passport, health and financial fields. Keep keys in a KMS, not in the database.
- Use separate roles: the app role has no `SUPERUSER`; analysts get views that exclude or mask PII.
- Audit with `pgaudit` (or the platform's audit log) for reads and exports of sensitive tables.
- Enforce retention with a scheduled job (`pg_cron`, or the app's scheduler). See `references/engineering/implementation-patterns.md` §3.
- Dev and staging use synthetic or masked dumps, never raw production data.

### MongoDB (Atlas or self-hosted)
- **Atlas region:** set the cluster region and record it. Restrict network access (no `0.0.0.0/0` IP access list).
- **Queryable Encryption or Client-Side Field Level Encryption** for NIC and health fields.
- **TTL indexes** for retention of logs, sessions and OTP records:
  ```js
  db.otp_codes.createIndex({ createdAt: 1 }, { expireAfterSeconds: 600 });
  db.audit_events.createIndex({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });
  ```
- Turn on authentication and TLS for self-hosted MongoDB. An open MongoDB port is a breach waiting to happen.
- Atlas: accept MongoDB's DPA. Atlas runs on AWS, Azure or GCP, which become sub-processors.

## Common third-party services

| Service type | Examples | Minimise 💡 | Instrument |
|---|---|---|---|
| Email | SES, SendGrid, Resend, Postmark | Send only the email address and message; no full profile | Vendor DPA (directive 4) or directive 5 assessment |
| SMS / OTP | Twilio, Notify.lk, Dialog, Mobitel gateways | Phone + OTP only; short OTP retention | Foreign vendor: instrument needed. Local gateway: s. 21 contract |
| Payments | Stripe, PayHere | Tokenise cards; never store PAN | Vendor DPA; often also a separate controller for its own legal duties |
| Analytics | GA4, Mixpanel, PostHog, Amplitude | Pseudonymous IDs, IP truncation, no PII in event properties | Vendor DPA + consent for non-essential tracking 💡 |
| Errors / APM | Sentry, Datadog, New Relic | `sendDefaultPii: false`, scrub request bodies and headers | Vendor DPA |
| Session replay | Hotjar, LogRocket, FullStory | Mask all inputs by default; exclude sensitive pages | Vendor DPA + notice; often needs consent 💡 |
| Support | Intercom, Zendesk, Crisp | Don't sync NIC or health data | Vendor DPA |
| LLM APIs | OpenAI, Anthropic, Google, Azure OpenAI, Bedrock | Redact identifiers; zero or limited retention; no training | Vendor DPA + directive 5 assessment. See `references/ai/ai-and-emerging-tech.md` |

## Engineering search patterns

Use these during a review to find transfers:
- SDK imports: `@sentry/`, `posthog`, `mixpanel`, `@segment/`, `openai`, `@anthropic-ai/sdk`, `@google/generative-ai`, `twilio`, `@sendgrid/`, `resend`, `stripe`, `firebase`, `@supabase/supabase-js`, `aws-sdk`, `@aws-sdk/`, `@azure/`, `@google-cloud/`, `mongodb`, `pg`, `prisma`.
- Region config: `region`, `AWS_REGION`, `location`, `regions` in `vercel.json`, Terraform `provider` blocks, `supabase/config.toml`.
- Outbound HTTP: `fetch(`, `axios`, `requests.` aimed at third-party domains with user data in the payload.
