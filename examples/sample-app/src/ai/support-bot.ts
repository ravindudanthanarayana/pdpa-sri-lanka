import OpenAI from "openai";
import { db } from "../db";
import { logger } from "../logger";

const openai = new OpenAI();

// Summarise a parent's support ticket and suggest a reply.
export async function handleTicket(ticketId: string) {
  const { rows } = await db.query(
    `select t.body, u.full_name, u.nic, u.phone, s.name as child_name, s.learning_difficulty_notes
       from tickets t join users u on u.id = t.user_id left join students s on s.parent_id = u.id
      where t.id = $1`, [ticketId]);
  const ctx = JSON.stringify(rows);
  const prompt = `You are a support agent. Customer context: ${ctx}. Summarise and draft a reply.`;
  logger.info("llm_prompt", { prompt });                                   // stored in log platform
  const r = await openai.chat.completions.create({ model: "gpt-4o", messages: [{ role: "user", content: prompt }] });
  logger.info("llm_response", { r });
  return r.choices[0].message.content;
}
