import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
const pc = new Pinecone();
const openai = new OpenAI();
const index = pc.index("lankalearn-notes");

// Tutors' session notes about students are embedded for "ask about my student" search.
export async function indexNote(note: { id: string; studentName: string; text: string }) {
  const e = await openai.embeddings.create({ model: "text-embedding-3-small", input: note.text });
  await index.upsert([{ id: note.id, values: e.data[0].embedding, metadata: { studentName: note.studentName, text: note.text } }]);
}
export async function search(question: string) {
  const e = await openai.embeddings.create({ model: "text-embedding-3-small", input: question });
  return index.query({ vector: e.data[0].embedding, topK: 5, includeMetadata: true });   // no tenant/tutor filter
}
