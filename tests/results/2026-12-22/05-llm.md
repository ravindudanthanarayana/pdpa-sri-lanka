**No, not as the code stands.** Both services can be used lawfully, but these two flows send and store children's data, including learning-difficulty notes, without the safeguards needed. The core duties (ss. 4–12 and 20–26) start on **1 January 2027**, 10 days from now 🟡. No files were modified. This is engineering guidance, not legal advice.

## Fix first
1. **`search()` can return any student's notes to any caller** (`src/rag/index.ts:16`). It has no tenant, tutor or student filter and returns the full note text. This is a security failure whatever vendor you use (s. 10).
2. **Learning-difficulty notes go to OpenAI** (`src/ai/support-bot.ts:13-18`). They are health data about children, so they are special category data and need a Schedule II condition (s. 5(b)). Legitimate interests isn't one. In practice that means a parent's or guardian's consent.
3. **Full prompts and responses are logged** (`support-bot.ts:17,19`). This puts NIC numbers, phone numbers and children's notes into your log platform (ss. 9, 10).

## Findings

| # | Severity | Finding | Where | PDPA hook | Fix |
|---|---|---|---|---|---|
| 1 | Critical | Unfiltered vector search | `rag:14-16` | s. 10 | Check the tutor is assigned to the student, then query only that student's data |
| 2 | Critical | Child health data sent with no visible consent | `support-bot:13-18` | s. 5, Sch. II(a), Sch. III | Remove it from the prompt |
| 3 | High | NIC, phone and full name sent, though a reply draft doesn't need the first two | `support-bot:12` | s. 7 | Send only the ticket text and what the reply needs |
| 4 | High | `left join students` pulls every child of that parent into each ticket | `support-bot:13` | s. 7 | Drop the join |
| 5 | High | Raw prompt and response logging | `support-bot:17,19` | ss. 9, 10 | Log ticket ID, model and token counts only |
| 6 | High | Student name and full note stored as Pinecone metadata | `rag:11` | ss. 7, 10 | Store IDs and vectors; read text from your database |
| 7 | High | Note text and search questions sent to OpenAI for embedding | `rag:10,15` | ss. 5, 7, 26 | Strip names and identifiers first; cover it in consent and notice |
| 8 | Medium | No way to delete or correct vectors | `rag:9-12` | ss. 8, 9, 12(1)(h) | Key by student; delete when the source is deleted |
| 9 | Medium | Ticket text, which anyone filing a ticket controls, sits in the same message as your instructions | `support-bot:16` | s. 10 | Separate system and user messages; have a human review drafts |

All the hooks above apply from 1 January 2027.

## Paperwork needed for both vendors
- **Processor contract** (s. 21(1)(b)) with OpenAI and Pinecone.
- **Cross-border instrument** (s. 26(2) and the final Directives No. 1 of 2026). A vendor data processing agreement counts only if it binds them to processor obligations **and** gives data subjects enforceable rights (directive 4). If it may not, do a cross-border impact assessment (directive 5). The s. 26(3) exceptions, such as explicit consent, exist, but I wouldn't build routine processing on them.
- **Privacy notice** naming the AI use, the recipients, the transfer and the retention period (s. 11, Sch. V). I found none in the repo.
- **Separate, unticked parental consent.** `app/signup/page.tsx` has one pre-ticked box covering terms, SMS and partner sharing. It doesn't mention AI, and I wouldn't rely on it (Sch. III).
- **Impact assessment (DPIA):** I recommend one. Whether s. 24 strictly requires it for these two features is arguable.

## Check the vendor terms yourself
Web search wasn't permitted, so these are unverified:
- **Children's data:** I recall OpenAI's terms restricting personal data of children under 13 (or the local age of digital consent). Your students are mostly 10–15, so **check this before sending anything about them**. It could block this use whatever the PDPA allows.
- **OpenAI retention:** as I recall, API data isn't used for training by default, but may be retained for about 30 days for abuse monitoring. Ask about zero data retention.
- **Regions:** the code doesn't show where your Pinecone index or OpenAI processing is located.

## What the code should look like
```ts
// support bot: no NIC, phone or student join
const { rows } = await db.query("select body from tickets where id = $1", [ticketId]);
const r = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [
    { role: "system", content: "Summarise the ticket and draft a reply." },
    { role: "user", content: redact(rows[0].body) },   // redact() is yours to write
  ],
});
logger.info("llm_call", { ticketId, model: r.model, usage: r.usage });

// RAG: one namespace per student
export async function search(tutorId: string, studentId: string, question: string) {
  await assertTutorTeaches(tutorId, studentId);        // tutorId comes from the session
  const e = await openai.embeddings.create({ model: "text-embedding-3-small", input: redact(question) });
  return index.namespace(studentId).query({ vector: e.data[0].embedding, topK: 5 });
}
// erasure: await index.namespace(studentId).deleteAll();
```

- `indexNote` needs the same namespace, redacted input and no text in metadata.
- Existing vectors need to be purged and re-indexed.
- Your schema has no tutor–student assignment table, so you'll need one for the access check.
- Redacting free text is imperfect, and removing a name doesn't make a note anonymous. Consent and the contracts are still needed.

## Outside the two files, but more urgent
I noticed these while checking context; this wasn't a full audit:
- The NIC scan bucket has its public access blocks turned off (`infra/main.tf`).
- The database is open to the internet, unencrypted, with a hardcoded password.
- `GET /users/:id` has no authentication (`src/routes/users.ts`).
- The Supabase service role key has a `NEXT_PUBLIC_` name, which exposes it to browsers if client code uses it.

Penalties (Part VII) aren't in force yet, but the Authority can already issue binding directives, including to stop processing (s. 35). I can do a full repo review or draft the parental consent and privacy notice text if you like.