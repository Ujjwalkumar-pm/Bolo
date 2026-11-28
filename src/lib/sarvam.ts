// Thin server-side client for Sarvam AI. Never import this from client code:
// it reads the secret key.
import "server-only";

const BASE = "https://api.sarvam.ai";

function key(): string {
  const k = process.env.SARVAM_API_KEY;
  if (!k) throw new Error("SARVAM_API_KEY is not set");
  return k;
}

async function fail(res: Response, what: string): Promise<never> {
  const body = await res.text().catch(() => "");
  throw new Error(`${what} failed (${res.status}): ${body.slice(0, 300)}`);
}

export async function transcribe(audio: Blob, languageCode: string, filename = "speech.webm") {
  const form = new FormData();
  // Browsers label recordings like "audio/webm;codecs=opus". Sarvam rejects the
  // ";codecs=..." part, so send the plain type.
  const plainType = (audio.type || "audio/webm").split(";")[0].trim();
  form.append("file", new Blob([audio], { type: plainType }), filename);
  form.append("model", "saarika:v2.5");
  // "unknown" lets Sarvam detect the language; patients often code-mix.
  form.append("language_code", languageCode || "unknown");
  const res = await fetch(`${BASE}/speech-to-text`, {
    method: "POST",
    headers: { "api-subscription-key": key() },
    signal: AbortSignal.timeout(20000),
    body: form,
  });
  if (!res.ok) await fail(res, "speech-to-text");
  const data = (await res.json()) as { transcript?: string; language_code?: string };
  return { text: (data.transcript ?? "").trim(), language: data.language_code ?? null };
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function chat(messages: ChatMessage[], temperature = 0.3): Promise<string> {
  const res = await fetch(`${BASE}/v1/chat/completions`, {
    method: "POST",
    headers: { "api-subscription-key": key(), "content-type": "application/json" },
    signal: AbortSignal.timeout(8000), // replies normally take under 2 s; retry fast if stuck
    body: JSON.stringify({
      model: "sarvam-105b",
      reasoning_effort: null, // thinking off: fast replies for a live conversation
      temperature,
      response_format: { type: "json_object" },
      max_tokens: 900,
      messages,
    }),
  });
  if (!res.ok) await fail(res, "chat");
  const data = (await res.json()) as {
    choices?: { message?: { content?: string | null } }[];
  };
  return data.choices?.[0]?.message?.content ?? "";
}

export async function speak(text: string, languageCode: string): Promise<string> {
  const res = await fetch(`${BASE}/text-to-speech`, {
    method: "POST",
    headers: { "api-subscription-key": key(), "content-type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      text: text.slice(0, 1500),
      target_language_code: languageCode,
      model: "bulbul:v3",
      speaker: "priya",
      pace: 0.92, // a little slower: many listeners are elderly
    }),
  });
  if (!res.ok) await fail(res, "text-to-speech");
  const data = (await res.json()) as { audios?: string[] };
  const audio = data.audios?.[0];
  if (!audio) throw new Error("text-to-speech returned no audio");
  return audio; // base64 WAV
}

// No credit, a bad key or a Sarvam outage: retrying won't help, so the app
// tells the patient to go to the counter instead of asking them to repeat.
export function serviceIsDown(err: unknown): boolean {
  return /\((401|402|403|429|5\d\d)\)|is not set/.test((err as Error)?.message ?? "");
}
