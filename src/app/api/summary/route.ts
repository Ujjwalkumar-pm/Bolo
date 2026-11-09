import { z } from "zod";
import { chat } from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";
import { sensibleQuote, dropUnaskedDenials, keepSeverityOnlyIfRated, keepSpeakerOnlyIfSaid, parseFields, summaryMessages } from "@/lib/intake";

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
  const lang = getLanguage(parsed.data.lang);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await chat(summaryMessages(lang, parsed.data.history), 0); // accuracy over warmth
      const h = parsed.data.history;
      const fields = sensibleQuote(dropUnaskedDenials(keepSeverityOnlyIfRated(keepSpeakerOnlyIfSaid(parseFields(raw), h), h), h), h);
      return Response.json({ fields });
    } catch (err) {
      console.error("summary attempt", attempt, (err as Error).message);
    }
  }
  return Response.json({ error: "summary unavailable" }, { status: 502 });
}
