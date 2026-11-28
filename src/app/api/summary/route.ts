import { z } from "zod";
import { chat } from "@/lib/sarvam";
import { serviceIsDown } from "@/lib/sarvam";
import { getLanguage, inOwnScript } from "@/lib/languages";
import { fillAllergyNone, sensibleQuote, dropUnaskedDenials, keepSeverityOnlyIfRated, keepSpeakerOnlyIfSaid, parseFields, summaryMessages } from "@/lib/intake";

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
      const fields = fillAllergyNone(sensibleQuote(dropUnaskedDenials(keepSeverityOnlyIfRated(keepSpeakerOnlyIfSaid(parseFields(raw), h), h), h), h), h);
      // The summary is read aloud in the patient's language: retry once if it came back in another script.
      if (attempt === 0 && fields.summaryLocal && !inOwnScript(lang.code, fields.summaryLocal)) continue;
      return Response.json({ fields });
    } catch (err) {
      console.error("summary attempt", attempt, (err as Error).message);
      if (serviceIsDown(err)) return Response.json({ error: "service down" }, { status: 503 });
    }
  }
  return Response.json({ error: "summary unavailable" }, { status: 502 });
}
