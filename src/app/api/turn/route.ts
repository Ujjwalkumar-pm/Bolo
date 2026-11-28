import { z } from "zod";
import { chat } from "@/lib/sarvam";
import { serviceIsDown } from "@/lib/sarvam";
import { getLanguage, inOwnScript } from "@/lib/languages";
import { findRedFlag } from "@/lib/redflags";
import {
  MAX_PATIENT_TURNS,
  needsAge,
  needsSeverity,
  unsafeWomansQuestion,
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

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await chat(messages);
      const reply = parseReply(raw);
      const lastApp = [...history].reverse().find((t) => t.role === "app")?.text.trim();
      if (!reply.done && !reply.redFlag && lastApp === reply.say.trim() && attempt < 2) {
        messages.push({ role: "system", content: "You repeated your last question word for word. Accept that the patient did not answer it and ask about the next topic." });
        continue;
      }
      if (!reply.done && unsafeWomansQuestion(reply.say, history) && attempt < 2) {
        messages.push({ role: "system", content: "Do not ask about pregnancy or periods: the patient has not said they are a woman. Ask the next useful question instead, or finish." });
        continue;
      }
      if (!inOwnScript(lang.code, reply.say) && attempt < 2) {
        messages.push({
          role: "system",
          content: `Your "say" was not written in ${lang.name} script. Write it again in ${lang.name} script (it is read aloud by a ${lang.name} voice).`,
        });
        continue;
      }
      if (!reply.done && !reply.redFlag && !asksSomething(reply.say) && attempt < 2) {
        messages.push({ role: "system", content: "Your reply did not ask a question. Reply again: acknowledge briefly, then ask the next question." });
        continue;
      }
      if (patientTurns(history) >= MAX_PATIENT_TURNS) reply.done = true;
      else if (reply.done && needsSeverity(history, reply.fields)) {
        // About to finish without a pain rating: ask it, with the faces on screen.
        return Response.json({ ...reply, say: lang.s.askSeverity, done: false, ask: "severity" });
      } else if (reply.done && needsAge(history, reply.fields)) {
        // About to finish without the age: ask it ourselves, in their language.
        return Response.json({ ...reply, say: lang.s.askAge, done: false, ask: null });
      }
      return Response.json(reply);
    } catch (err) {
      console.error("turn attempt", attempt, (err as Error).message);
      if (serviceIsDown(err)) return Response.json({ error: "service down" }, { status: 503 });
    }
  }
  return Response.json({ error: "model unavailable" }, { status: 502 });
}
