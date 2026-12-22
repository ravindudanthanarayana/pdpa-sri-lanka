<!--
Consent management documentation — PDPA s. 5(c), Schedule III (conditions for consent), s. 56 "consent",
Sch. II(a) (special categories; parent/guardian for a child), Sch. V 1(f), s. 14(1) (withdrawal, Part II — not yet in force),
s. 27 (solicited messages, Part IV — not yet in force). Documents how consent is obtained, recorded, honoured and withdrawn.
Implementation pattern: references/engineering/implementation-patterns.md §1. Not legal advice.
-->

# Consent Management Standard — [ORGANISATION / PRODUCT]

Version [ ] · Owner [ROLE] · Approved [DATE]

## 1. When we use consent
Consent is used only where no other Schedule I basis fits or where the law requires it. It is **not** used for processing necessary to deliver the service (use contract, Sch. I(b)) — see Sch. III(c).

| Purpose ID | Purpose | Why consent (not another basis) | Special category? (Sch. II(a)) | Children? (guardian consent) |
|---|---|---|---|---|
| C-01 | Marketing SMS | Optional; s. 27 🟡 | No | Excluded |
| C-02 | Product analytics / tracking (non-essential) | Optional | No | Excluded |
| C-03 | [Health data for feature X] | Special category, no other Sch. II condition | Yes | [guardian] |
| C-04 | Cross-border derogation (s. 26(3)(a)) — only if no instrument | Explicit, risk-informed | | |

## 2. Requirements for a valid consent (s. 56; Sch. III)
- [ ] Freely given — service not conditional on unnecessary consent (Sch. III(c)); alternative offered where power imbalance (e.g. employees)
- [ ] Specific — one consent per purpose; no bundling
- [ ] Informed — notice shown before/at the request (Sch. V item 1); purpose, controller, recipients, transfers, retention
- [ ] Unambiguous — written declaration or affirmative action; **no pre-ticked boxes, no "continued use = consent"**
- [ ] Clearly distinguishable from other matters (e.g. T&Cs), plain language (Sch. III(b))
- [ ] Withdrawal right and method stated **before** consent (Sch. III(d); Sch. V 1(f))
- [ ] For a child (<16): consent of parent/legal guardian (Sch. II(a)) with proportionate verification

## 3. Approved consent wording
| Purpose | Exact UI text | Notice version | Channel |
|---|---|---|---|
| C-01 | "Send me offers by SMS. I can stop these any time in Settings or by replying STOP." ☐ | | Signup, Settings |

## 4. Records (Sch. III(a) — demonstrate consent)
Stored in: [consent_events table / CMP] · Fields: subject, purpose, action (granted/withdrawn), notice version, method, actor (self/guardian/agent), timestamp. Append-only. Retention: [life of consent + N years as evidence].

## 5. Withdrawal
- Channels: [Settings toggle, unsubscribe link, STOP keyword, privacy@…] — as easy as giving consent.
- Effect: processing for that purpose stops within [24h]; downstream processors notified within [ ]; suppression list maintained.
- Past processing remains lawful (s. 14(1) proviso).

## 6. Marketing messages (s. 27 — Part IV 🟡 not yet in force; design now)
- Opt-out details free of charge at collection **and in every message** (s. 27(3)); sender identity and nature of message (s. 27(4)); any DPA prefix/code (s. 27(5)).

## 7. Re-consent triggers
New purpose (Sch. V item 2) · material change to recipients/transfers · notice version change affecting a consented purpose.

## 8. Monitoring
Quarterly check: pre-ticked boxes, consent rates, withdrawal latency, records completeness. Owner: [ ].
