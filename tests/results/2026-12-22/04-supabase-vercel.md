**`public.messages` (parent–tutor chat) has no access protection in the migration, and this is the first thing to fix.** Part I (processing duties) and Part III (processor, breach and transfer duties) of the PDPA take effect on **1 January 2027, 10 days from now**. As written, these files would not meet them. I didn't modify any files.

Fix in this order:

1. Turn on Row Level Security (RLS) for `messages`.
2. Remove the `NEXT_PUBLIC_` prefix from the service role key.
3. Put cross-border transfer instruments in place for Supabase (Singapore), Vercel (US), OpenAI and Mixpanel.

## Findings

🟢 = in force from 1 January 2027, 📜 = final Data Protection Authority (DPA) directive, 💡 = my recommendation rather than law.

| # | Severity | Finding | Evidence | Legal hook | Fix |
|---|---|---|---|---|---|
| 1 | **Critical** | RLS is never enabled, and policies are still a TODO. Under Supabase's default grants, anyone with the public anon key could read, forge, edit or delete every chat. | `supabase/migrations/001_messages.sql:2-9` | s. 10 🟢 | Enable RLS and add policies (below) |
| 2 | **Critical** if used in client code | The service role key, which bypasses RLS, is named `NEXT_PUBLIC_…`. Next.js puts such variables into the browser bundle wherever client code references them. | `.env.example:4` | s. 10 🟢 | Rename to `SUPABASE_SERVICE_ROLE_KEY`. Rotate it if it was ever exposed |
| 3 | **High** | Functions run in `iad1` (US East) and the database is in Singapore, so data goes to two countries. The repo holds no transfer instrument or assessment. | `vercel.json:2` | s. 26 🟢, 📜 Directives No. 1 of 2026 | See "Transfers" below |
| 4 | **High** | Chats between parents and tutors are likely to include information about children. All data about a child under 16 is special category, and nothing here records parental consent or another legal basis. | `001_messages.sql:1,6`; `db/schema.sql:21` ("most students are 10–15") | s. 5(b), Sch. II, s. 56 🟢 | Record the basis; if it is consent, get it from a parent or guardian |
| 5 | **High** | `OPENAI_API_KEY` and `MIXPANEL_TOKEN` feed code that sends NIC numbers to both. OpenAI also gets children's learning-difficulty notes, and Mixpanel gets religion. | `.env.example:2,5`; `src/ai/support-bot.ts:10-16`; `src/routes/users.ts:21` | ss. 7, 10, 21, 26 🟢; Sch. II | Stop sending NIC, religion and the notes |
| 6 | **Medium** | Messages have no retention period or deletion job. Sender and recipient have no foreign keys, so deleting an account won't remove their messages. | `001_messages.sql:2-8` | s. 9 🟢 | Set a period, add a purge job and decide what account deletion does |
| 7 | **Low** 💡 | The database URL example doesn't require TLS. Your real setting may differ. | `.env.example:1` | s. 10 🟢 | Add `?sslmode=verify-full` with the provider's CA certificate |

**Check today, outside the repo:**
- **RLS:** is it enabled on `messages` in the live project? Someone may have changed it in the dashboard, or removed the default grants.
- **Service key:** is `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` set in Vercel, or present in the built JavaScript? I found no code in the repo that references it, so I can't say it has leaked.
- **Access logs:** if either was exposed, look for unauthorised access.

## Suggested fix for finding 1 (not applied)

```sql
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, insert on public.messages to authenticated;
grant usage on sequence public.messages_id_seq to authenticated;

create policy "participants read" on public.messages
  for select to authenticated
  using (auth.uid() in (sender_id, recipient_id));

create policy "send as self" on public.messages
  for insert to authenticated
  with check (auth.uid() = sender_id);
```

This still lets any signed-in user message anyone. Restrict `recipient_id` to an actual parent–tutor relationship; the migration has no table for that. It also assumes users sign in through Supabase Auth. If they don't, `auth.uid()` won't match.

## Transfers

- **An instrument is needed wherever the region is.** Singapore and the US are both outside Sri Lanka.
- **For each vendor,** use an agreement that binds the recipient **and expressly gives data subjects enforceable rights** (📜 directive 4). If the vendor's standard terms don't, write a cross-border processing impact assessment (📜 directive 5).
- **Processor contracts** are needed too (ss. 21–22 🟢). Supabase's runs on AWS, so list AWS as a sub-processor.
- **Privacy notice:** disclose the transfers (Sch. V 1(h)). Send the DPA copies of the instruments you rely on (📜 directive 9).
- 💡 **Move functions to `sin1`,** next to the database. This takes the US out of the Vercel path, but doesn't remove the need for an instrument. Also, `vercel.json:3` targets `app/api/**/*.ts`, which isn't in this repo, so confirm what is actually deployed.

## Outside what you asked

I read some other files to confirm how these settings are used, and saw serious problems there. `src/routes/users.ts` returns any user's record without authentication, hashes passwords with MD5 and logs full request bodies, passwords included. This wasn't a full review of the application; I can do one next.

## Assumptions and limits

- You are the controller, and your users are in Sri Lanka.
- I reviewed the repo only, not your Supabase or Vercel dashboards or any signed contracts.
- Data subject rights (Part II) and penalties (Part VII) are not yet in force. The DPA can already issue binding directives after an inquiry.
- This is engineering guidance, not legal advice.