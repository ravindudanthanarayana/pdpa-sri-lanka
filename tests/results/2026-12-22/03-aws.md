**`infra/main.tf` is not ready for PDPA, and hosting in Singapore is allowed only with conditions you haven't yet shown you meet.** Part I (processing duties) and Part III (including cross-border transfers) take effect on **1 January 2027**, 10 days from now. I changed no files.

## Fix first
1. **Database exposure.** It is set to be public, and the file opens port 5432 to the whole internet.
2. **Database encryption and password.** Storage is unencrypted and the password is hardcoded.
3. **NIC scan bucket.** All four public access protections are turned off.

**Don't just flip `storage_encrypted` to `true` and apply.** That forces Terraform to replace the database, and with `skip_final_snapshot = true` you could lose the data. Instead, take a snapshot, make an encrypted copy, restore from it, then reconcile Terraform state. Check every `terraform plan` for "must be replaced".

## Findings
I've assumed you are the controller and that `db/schema.sql` is what runs on this database. If so, it holds NIC numbers, religion, and data on children mostly aged 10–15, including learning difficulties. All of that except the NIC numbers is special category data (s. 56), which raises the severity.

| # | Severity | Finding (`infra/main.tf`) | Hook | Fix |
|---|---|---|---|---|
| 1 | High | `publicly_accessible = true` (l.17) and ingress from `0.0.0.0/0` (l.25–31) | s. 10 🟢* | Set to `false`, use private subnets, allow only the app's security group |
| 2 | High | `storage_encrypted = false` (l.18), so backups are unencrypted too | s. 10 🟢* | Migrate as above, with a KMS key you manage |
| 3 | High | Password in source (l.21), which also ends up in Terraform state | s. 10 🟢* | Rotate it now; use `manage_master_user_password = true`; protect the state file |
| 4 | High | Public access block disabled on `lankalearn-nic-scans` (l.4–10) | s. 10 🟢* | Set all four to `true` |
| 5 | Medium | No retention rule for NIC scans; 35-day database backups with no documented reason | s. 9 🟢* | Set a retention period and an S3 lifecycle rule; record why backups are kept 35 days |
| 6 | Medium | `skip_final_snapshot = true`, no deletion protection | s. 10(b) 🟢* | Take a final snapshot and set `deletion_protection = true` |
| 7 | Medium | No access logging, TLS-only bucket policy or pinned TLS setting for the database in this file | s. 10 🟢*, 💡 | Add CloudTrail data events, deny non-TLS requests, set `rds.force_ssl` |

\*In force from 1 January 2027. The specific settings in the Fix column are my recommendations; the Act does not name them.

**What the file alone can't tell you, so check the live account:**
- **Database reachability:** the firewall rule targets `sg-00000000`, which looks like a placeholder, and the database doesn't reference it. Check which security group is actually attached.
- **Bucket exposure:** disabling the block does not by itself make the bucket public. There is no public policy here, and account-level blocking may still apply.
- **Bucket encryption:** S3 encrypts new objects by default, so the gap is key control, not plaintext storage.

## Cross-border position
**Hosting in `ap-southeast-1` is a cross-border data flow** (s. 56). The Act does not ban it or require an "adequate country". From 1 January you need both of these:

1. **Compliance travels with the data** (s. 26(1)): Part I, Part II and ss. 20–25. The findings above would undermine this.
2. **One instrument** (s. 26(2); Cross-Border Directives No. 1 of 2026, final, 18 December 2026):
   - **AWS agreement:** it needs binding processor obligations **and** must expressly give data subjects enforceable rights (directive 4).
   - **Or your own impact assessment** (directive 5): covers Singapore's law and enforcement, plus AWS's binding commitments.

**I couldn't verify whether AWS's terms meet directive 4**, because permission to fetch the page was not granted. Until you've confirmed it, I recommend writing the directive 5 assessment for AWS Singapore.

Also:
- **Certifications:** ISO 27001 and SOC 2 are useful evidence but are not instruments.
- **Consent:** the pre-ticked, bundled checkbox at `app/signup/page.tsx:12` would not count as explicit consent to a transfer (s. 26(3)(a)).
- **Paperwork:** name the transfer in your privacy notice (Sch. V 1(h)), and keep the instrument ready to send to the Authority (directive 9).

## Outside this file
These affect the same assessment; I only looked briefly.
- **More transfers:** `vercel.json` sets functions to `iad1` (US East), and the code sends data to OpenAI, Pinecone, Mixpanel and Sentry. Each needs its own coverage.
- **Serious code issues:** `src/routes/users.ts` serves any user's record without authentication (l.25–28), hashes passwords with MD5 and logs full request bodies. Fix these alongside the infrastructure.

I can draft the Terraform changes, the database migration steps or the AWS Singapore assessment. This is engineering guidance, not legal advice.