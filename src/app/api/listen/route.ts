import { transcribe } from "@/lib/sarvam";
import { serviceIsDown } from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";

const MAX_BYTES = 4 * 1024 * 1024; // ~2 minutes of opus audio

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_BYTES) {
    return Response.json({ error: "bad audio" }, { status: 400 });
  }
  const requested = String(form?.get("lang") ?? "hi");
  const languageCode = requested === "auto" ? "unknown" : getLanguage(requested).sarvam;
  try {
    const type = audio.type || "";
    const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
    const result = await transcribe(audio, languageCode, `speech.${ext}`);
    return Response.json(result);
  } catch (err) {
    console.error("listen", (err as Error).message);
    if (serviceIsDown(err)) return Response.json({ error: "service down" }, { status: 503 });
    return Response.json({ error: "could not hear" }, { status: 502 });
  }
}
