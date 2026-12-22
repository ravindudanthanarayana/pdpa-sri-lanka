<!--
Personal data breach runbook — PDPA s. 23 + DPA DRAFT Personal Data Breach Notification Rules (2024).
The 72-hour clock and notice contents come from the DRAFT rules; s. 23 itself leaves form/manner/time to final rules.
Design to the draft; update when final rules are gazetted. Not legal advice.
-->

# Personal Data Breach Runbook — [ORGANISATION]

**Breach** = any act or omission resulting in accidental or unlawful destruction, loss, alteration, unauthorised disclosure of, or access to, personal data (s. 56). Includes: leaked DB backup, public S3/Supabase bucket, stolen laptop, misdirected email with customer list, ransomware, insider snooping, vendor (processor) breach.

## Roles
| Role | Name | Contact |
|---|---|---|
| Incident lead | | |
| DPO / privacy lead | | |
| Engineering lead | | |
| Comms / support | | |
| Legal | | |
| Exec sign-off (certifies DPA notice, draft r. 6(i)) | | |

## Clock 📝
- **T0** = when we (or our processor/sub-processor) become aware, or reasonably determine, that a breach has occurred or is reasonably likely (draft r. 5(1)).
- **T0 + 72h** = notify the DPA (if not low risk), *to the extent feasible*. If late, include reasons (r. 5(2)).
- Notify affected people **at the same time** as the DPA if high risk (r. 9).

## Step 1 — Contain (hours 0–4)
- [ ] Revoke leaked keys/tokens, rotate secrets, close public buckets, disable compromised accounts, block IPs.
- [ ] Preserve evidence: snapshot logs, don't wipe affected systems.
- [ ] Open the incident record (see Step 6).
- [ ] If a **processor** told us: get their facts in writing (their breach is our breach, draft r. 2(2)).

## Step 2 — Assess (hours 4–24)
Answer, to the extent known (r. 6, r. 7: say what's unknown and keep investigating):
- What happened, when, how long exposed?
- Which data categories? Any **special categories** (health, biometrics, children <16, financial, NIC/passport)?
- Which data subjects, and approximately how many?
- Was data **encrypted / tokenised / pseudonymised**, and are the keys safe?
- Recoverable from backup?

**Risk assessment (draft r. 20):**
- Possible harms: loss of control · limitation of rights · discrimination · identity theft/fraud · financial loss · unauthorised reversal of pseudonymisation · reputational damage · loss of professional confidentiality · other economic/social/emotional harm.
- **Presumed LOW risk** (unless reason otherwise) if: quickly restored from backup and nobody affected · data already public · data encrypted/de-identified/tokenised with keys not compromised · strong mitigation (e.g. forced password reset).
- **HIGH risk** = severe consequences × high likelihood.

| Outcome | DPA notice | Individuals notice |
|---|---|---|
| Unlikely / low risk | Not required (record it anyway) | No |
| Risk (not low) | **Yes, ≤72h** | No (unless high) |
| High risk | **Yes, ≤72h** | **Yes, same time** |

## Step 3 — Notify the DPA (≤72h) — draft Schedule I
To: Data Protection Authority of Sri Lanka · info@dpa.gov.lk · [use the DPA's official channel once published]
- Name and address of controller; DPO (or other contact)
1. Timing and nature of the breach
2. Categories of data subjects and personal data affected
3. Approximate number of data subjects affected
4. Likely consequences (for ongoing security and for individuals' rights)
5. Conclusion of the risk assessment
6. How we will notify data subjects (if required)
7. Measures taken / proposed (incl. by processors) to address and mitigate
- **Declaration:** "I certify that I am authorised to make this notification and that all the information is true and complete to the best of my knowledge." Signed by controller / DPO / (if no DPO) secretary, CEO or head.
- Send an **amended notification** promptly if material new facts emerge (r. 8).

## Step 4 — Notify affected people (high risk) — draft Schedule II, r. 10–16
Channels (r. 11): email with clear subject line from verified sender · SMS with link to official site · phone · social/messaging apps · webinars (large breaches) · post. Public notice (newspapers, web, social, radio, TV) only if direct notice is disproportionate (rr. 12–14).
Plain language, understandable to anyone, readable font (r. 16); consider Sinhala/Tamil/English.

**Template**
> **Subject: Important: a security incident affecting your [PRODUCT] account**
>
> On [DATE] we discovered that [WHAT HAPPENED, plain words]. It affected [CATEGORIES OF DATA, e.g. names, phone numbers and NIC numbers] of about [NUMBER] people, including you.
>
> **What this could mean for you:** [LIKELY CONSEQUENCES].
>
> **What we've done:** [CONTAINMENT + MITIGATION].
>
> **What you should do:** [e.g. reset your password · watch your bank/card statements · be careful of calls or SMS pretending to be us · contact [SERVICE] if…].
>
> **Questions:** contact [DPO / privacy@…, PHONE]. Updates: [URL].
>
> [NAME, ROLE], [ORGANISATION]

- [ ] Send the DPA a copy (or written summary) of each notice when sent (r. 17).
- [ ] Amend notices if material new facts emerge (r. 15).

## Step 5 — Recover & learn
- [ ] Root cause fixed; tests/monitoring added.
- [ ] Update DPIA if processing/technology changed (s. 24(4)).
- [ ] If a processor/vendor was involved: review its contract, instrument (s. 26(2)) and continued use (s. 21(1)(a)).
- [ ] Post-incident review; update this runbook.

## Step 6 — Breach register (draft r. 19). Keep for every incident, even low-risk
| Field | |
|---|---|
| ID / date detected / date occurred | |
| Nature, likely causes, likely effects | |
| Data categories / subjects / count | |
| Risk assessment summary & decision (notify? why/why not) | |
| Mitigation & remediation (incl. processors) | |
| DPA notification: date/time, copy link, amendments | |
| Individual notifications: date, channel, copy link | |
| Lessons / follow-ups | |
