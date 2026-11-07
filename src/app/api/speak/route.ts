import { z } from "zod";
import { speak } from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";

const Body = z.object({ lang: z.string().max(4), text: z.string().min(1).max(1500) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  try {
    const audio = await speak(parsed.data.text, getLanguage(parsed.data.lang).sarvam);
    return Response.json({ audio });
  } catch (err) {
    console.error("speak", (err as Error).message);
    return Response.json({ error: "voice unavailable" }, { status: 502 });
  }
}
