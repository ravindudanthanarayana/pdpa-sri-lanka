**`infra/main.tf` is not ready for PDPA.** Hosting in Singapore is allowed, but it is a cross-border transfer that needs a documented instrument. Part I (processing duties, including security) and Part III (including transfers) take effect on **1 January 2027**, 10 days from now. This is engineering guidance, not legal advice. I changed no files.

## Top risks
1. **NIC scans are not protected against public exposure** (lines 4–9).
2. **The database is publicly addressable and unencrypted** (lines 17–18).
3. **The database password is in the code** (line 21).

## Findings

| # | Severity | Finding (`infra/main.tf`) | PDPA hook | Fix |
|---|---|---|---|---|
| 1 | High | All four S3 public access blocks are `false` (4–9) | s. 10 | Set all to `true` |
| 2 | High | `publicly_accessible = true` (17), plus a rule opening port 5432 to `0.0.0.0/0` (25–31) | s. 10 | Private subnets; allow only the app's security group |
| 3 | High | `storage_encrypted = false` (18) | s. 10 | Migrate to an encrypted instance (see warning) |
| 4 | High | Hardcoded password (21), which also ends up in Terraform state | s. 10 | Rotate it; use `manage_master_user_password = true`; give the app a non-master role |
| 5 | Medium | `skip_final_snapshot = true` (22), no deletion protection | s. 10(b) | Final snapshot and `deletion_protection = true` |
| 6 | Medium | No retention rule for NIC scans (3) | s. 9 | Lifecycle rule matching a documented period |
| 7 | Medium | No S3 access logging or database log export | ss. 12(1)(f), 23 | CloudTrail data events and RDS logs, so you can detect and assess a breach |
| 8 | Low | No customer-managed key or TLS-only bucket policy | s. 10 | Add both, and require TLS on the database |
| 9 | Low | 35-day backups (19) | s. 9 | Not a breach in itself; record it in your retention policy |

**Warning on finding 3:** don't just change the flag to `true`. Terraform would replace the database, and with `skip_final_snapshot = true` you could lose the data. Take a snapshot, copy it with encryption, restore from the copy, then cut over.

**What the file doesn't prove:**
- **Bucket:** there is no public policy or ACL here, and an account-level block may still protect it.
- **Database:** the open rule targets `sg-00000000`, which looks like a placeholder, and the database never references it.

Check the live account today:
```sh
aws s3api get-bucket-policy-status --bucket lankalearn-nic-scans
aws s3api get-bucket-acl --bucket lankalearn-nic-scans
aws rds describe-db-instances --db-instance-identifier lankalearn --region ap-southeast-1
```
If anything was reachable, check access logs and treat it as a possible breach.

NIC scans are personal data. Their photographs may also count as special category data (data revealing racial or ethnic origin, s. 56).

## Cross-border position
`ap-southeast-1` is outside Sri Lanka, so this is a cross-border data flow (s. 56). The Act does not require local storage, and the DPA's FAQ says no prior approval is needed. From 1 January you need both:

1. **Compliance with Parts I and II and ss. 20–25** (s. 26(1)). In my view the security gaps above mean you don't meet this yet.
2. **One instrument** under Directives No. 1 of 2026 (s. 26(2)): binding corporate rules, an agreement, a code of conduct, a certification scheme, or a cross-border processing impact assessment.

**I recommend the AWS Data Processing Addendum plus an impact assessment.** The agreement qualifies only if it binds AWS as processor **and expressly gives data subjects enforceable rights** (directive 4). I couldn't check AWS's terms because web access was not permitted, so don't assume it does. The assessment (directive 5) covers Singapore's law and enforcement and AWS's binding commitments.

Also:
- Name the Singapore transfer in your privacy notice (Sch. V 1(h)).
- Keep copies of the instrument ready for the DPA (directive 9).
- Check whether AWS's sub-processors trigger board oversight and annual reporting (directive 7).

Penalties (Part VII) are not yet in force, but the DPA can already issue binding directives (s. 35).

## Outside this file
I also looked at the app code, and some of it is urgent:
- `src/routes/users.ts:25` returns any user's full record without authentication.
- `.env.example:4` puts the Supabase service role key in a `NEXT_PUBLIC_` variable, which would expose it to browsers if used there.
- `supabase/migrations/001_messages.sql` never enables row-level security.
- `vercel.json` (US region), OpenAI, Pinecone, Sentry and Mixpanel may be further transfers that need their own instruments.

I assumed `main.tf` is your whole AWS setup and that LankaLearn is the controller. I can draft the Terraform changes or the impact assessment, or review the whole repo.