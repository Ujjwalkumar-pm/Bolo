import { z } from "zod";
import { chat } from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";
import { findRedFlag } from "@/lib/redflags";
import {
  MAX_PATIENT_TURNS,
  asksSomething,
  parseReply,
  patientTurns,
  toChatMessages,
  type Reply,
} from "@/lib/intake";

const Body = z.object({
  lang: z.string().max(4),
  history: z
    .array(z.object({ role: z.enum(["app", "patient"]), text: z.string().max(1200) }))
    .min(1)
    .max(30),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  const { history } = parsed.data;
  const lang = getLanguage(parsed.data.lang);

  // 1. Local safety check first: no model, no network, no waiting.
  const last = [...history].reverse().find((t) => t.role === "patient");
  const flag = findRedFlag(last?.text ?? "");
  if (flag) {
    const reply: Reply = { say: lang.s.redBody, done: false, redFlag: flag, ask: null, fields: {} };
    return Response.json(reply);
  }

  // 2. Ask the model for the next gentle question.
  const messages = toChatMessages(lang, history);
  if (patientTurns(history) >= MAX_PATIENT_TURNS - 1) {
    messages.push({
      role: "system",
      content: "This is the last turn. Finish now: set done true, thank them, fill summaryLocal.",
    });
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await chat(messages);
      const reply = parseReply(raw);
      if (!reply.done && !reply.redFlag && !asksSomething(reply.say) && attempt === 0) {
        messages.push({ role: "system", content: "Your reply did not ask a question. Reply again: acknowledge briefly, then ask the next question." });
        continue;
      }
      if (patientTurns(history) >= MAX_PATIENT_TURNS) reply.done = true;
      return Response.json(reply);
    } catch (err) {
      console.error("turn attempt", attempt, (err as Error).message);
    }
  }
  return Response.json({ error: "model unavailable" }, { status: 502 });
}
