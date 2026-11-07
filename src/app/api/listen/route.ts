import { transcribe } from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";

const MAX_BYTES = 4 * 1024 * 1024; // ~2 minutes of opus audio

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES) {
    return Response.json({ error: "bad audio" }, { status: 400 });
  }
  const lang = getLanguage(String(form?.get("lang") ?? "hi"));
  try {
    const type = audio.type || "";
    const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
    const result = await transcribe(audio, lang.sarvam, `speech.${ext}`);
    return Response.json(result);
  } catch (err) {
    console.error("listen", (err as Error).message);
    return Response.json({ error: "could not hear" }, { status: 502 });
  }
}
