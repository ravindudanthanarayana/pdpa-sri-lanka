**Not as the code stands.** The PDPA doesn't ban OpenAI or Pinecone: it has no data localisation rule and needs no prior approval to transfer. But both files send or store children's data with safeguards the Act requires missing. All data about a child under 16 is special category (s. 56), and your schema says most students are 10–15.

**Timing:** the duties below (Parts I and III) start on **1 January 2027**, 10 days from now (Gazette 2498/16). This is engineering guidance, not legal advice.

## What leaves your system

| Flow | Data | Goes to |
|---|---|---|
| `support-bot.ts:9-16` | Ticket text, parent's name, NIC and phone, child's name, learning difficulty notes | OpenAI |
| `support-bot.ts:15,17` | The full prompt and response | Your log platform |
| `rag/index.ts:9` | Tutors' notes about students | OpenAI |
| `rag/index.ts:13` | Search questions | OpenAI |
| `rag/index.ts:10` | Embeddings, student name, full note text | Pinecone |

## Findings

🟢 means in force from 1 January 2027; 💡 means my recommendation, not a legal requirement.

| # | Severity | Problem | Legal hook |
|---|---|---|---|
| 1 | Critical | `rag/index.ts:14` has no tenant, tutor or student filter. `search()` can return any student's notes, with name and full text. I found no caller, so I can't tell whether anything checks access outside it | s. 10 🟢 |
| 2 | Critical | Learning difficulty notes (health data about a child) go to OpenAI. I found no guardian consent or other Schedule II condition. A contract with the parent is not enough on its own | s. 5(b), Sch. II 🟢 |
| 3 | High | NIC and phone are sent, though summarising a ticket needs neither. The join also pulls in **every** child of that parent, whatever the ticket is about | s. 7 🟢 |
| 4 | High | The full prompt, including all of the above, is copied into logs | ss. 7, 9, 10 🟢 |
| 5 | High | Pinecone holds names and raw notes, with no student ID, deletion path or retention rule | ss. 7, 9, 12(1)(h) 🟢 |
| 6 | High | No evidence of a processor contract or transfer instrument for either vendor. These may exist outside the repo | ss. 21, 26 🟢 |

The only consent I found is at `app/signup/page.tsx:12`. It is pre-ticked, bundles terms with marketing and partner sharing, and says nothing about AI, health data or transfers abroad. It does not meet Schedule III 🟢.

## What must change

### 1. Code

**Support bot: send only the ticket text, redacted, and don't log content.**

```ts
const { rows } = await db.query("select body from tickets where id = $1", [ticketId]);
const r = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [
    { role: "system", content: "You are a support agent. Summarise the ticket and draft a reply." },
    { role: "user", content: redact(rows[0].body) },   // new helper: NIC, phone, email, known names
  ],
});
logger.info("llm_call", { ticketId, model: r.model, tokens: r.usage?.total_tokens });
```

Fill in names in your own code after the reply comes back. Redaction of free text will miss things, so a ticket can still carry child or health data.

**RAG: authorise inside the query and keep text out of Pinecone.**

```ts
await index.upsert([{ id: note.id, values, metadata: { studentId: note.studentId } }]);

// allowedStudentIds comes from the server-side session, never from the request
return index.query({ vector, topK: 5, includeMetadata: true,
  filter: { studentId: { $in: allowedStudentIds } } });
// then load note text from your own DB by match id, re-checking access
```

- Add `deleteNote` and delete-by-student (look up the note IDs in your DB, then delete those vectors).
- Redact names and identifiers before embedding. Embeddings are still personal data.
- The schema I read has no tutor–student assignment table, so you may need one for `allowedStudentIds`.
- If these functions have already run, purge and re-index Pinecone, and clear old prompts from the logs.

### 2. Consent
- Get **parent or guardian consent** (Sch. II(a)) for AI processing of children's data: separate, unticked, specific, recorded and withdrawable (Sch. III).
- Check it before both `indexNote` and any child data reaching the bot.
- 💡 Keep learning difficulty notes out of both AI features unless a feature truly can't work without them.

### 3. Vendors and transfer (OpenAI and Pinecone)
- Sign a processor contract with each (s. 21(1)(b)), with no training on your data and the shortest retention available. Record which region each uses.
- Adopt a transfer instrument under **Cross-Border Data Flows Directives No. 1 of 2026** (final). The five options are binding corporate rules, an agreement, a code of conduct, a certification scheme, or a cross-border processing impact assessment.
  - For you, the practical choice is each vendor's data processing agreement.
  - It must give **data subjects enforceable rights** (directive 4(c)). I haven't checked either vendor's current terms. If they fall short, also do the impact assessment (directive 5).
- A signed agreement alone is not enough. s. 26(1) also requires the processing itself to comply, so findings 1–5 affect whether the transfer is lawful.
- 💡 Don't treat the s. 26(3) exceptions, such as explicit consent to the transfer, as a shortcut. They don't remove the duties above.

### 4. Paperwork
- **Privacy notice** (Sch. V): the AI purpose and legal basis, data categories, OpenAI and Pinecone as recipients, the overseas transfer and the retention period.
- **DPIA** (s. 24) before processing. It is likely required for the student search if it is used to evaluate children; 💡 cover the support bot in the same assessment.
- **Records** of both AI flows (s. 12(1)(a)).
- **DPO:** check whether you need one (s. 20). The scale threshold is not final.

## Order of work before 1 January
1. Turn off `search()` wherever it is exposed until it filters by student.
2. Stop logging prompts, and drop NIC, phone and learning notes from the bot.
3. Get the vendor agreements in place.
4. Add guardian consent and update the notice. Until consent exists, don't send or index children's data.

**Outside the two files**, I also saw problems that are at least as urgent: `GET /users/:id` has no authentication (`src/routes/users.ts:25`), full signup bodies including passwords are logged (`users.ts:10-11`), and a Supabase service role key has a `NEXT_PUBLIC_` name, which exposes it to browsers if used in client code (`.env.example:4`). I can do a full review if you like.

No files were modified.