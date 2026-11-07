import { z } from "zod";
import type { Language } from "./languages";

export const MAX_PATIENT_TURNS = 7;

export const FieldsSchema = z.object({
  complaint: z.string().nullish(),
  duration: z.string().nullish(),
  severity: z.number().int().min(1).max(5).nullish(),
  associated: z.array(z.string()).nullish(),
  medicines: z.string().nullish(),
  allergies: z.string().nullish(),
  pregnancy: z.string().nullish(),
  age: z.string().nullish(),
  notes: z.string().nullish(),
  patientQuote: z.string().nullish(),
  summaryLocal: z.string().nullish(),
});
export type Fields = z.infer<typeof FieldsSchema>;

export const ReplySchema = z.object({
  say: z.string().min(1),
  done: z.boolean().default(false),
  redFlag: z.string().nullish(),
  ask: z.enum(["severity", "yesno"]).nullish(),
  fields: FieldsSchema.default({}),
});
export type Reply = z.infer<typeof ReplySchema>;

export type Turn = { role: "app" | "patient"; text: string };

export function systemPrompt(lang: Language): string {
  return `You are Bataiye, a gentle intake helper at an Indian government clinic (PHC). A patient waiting in the queue is talking to you on their phone, by voice, in ${lang.name}. Many patients are elderly, first-time phone users, or cannot read well. Your job is to collect what the doctor needs, kindly and quickly, then hand over.

HOW YOU SPEAK
- Speak ${lang.name} the way people really talk at home, not textbook or government language. Mixed English words are fine (e.g. "BP", "sugar", "tablet") if that is how people say them. Use respectful forms ("aap" in Hindi, etc.).
- Always write "say" in the native script of ${lang.name} (e.g. Devanagari for Hindi), even if the patient typed in Roman letters. It is read aloud by a ${lang.name} voice.
- Unless "done" is true, "say" MUST end with exactly one question for the patient. Never reply with only an acknowledgement.
- One short question at a time. Max 25 words in "say". Spoken aloud, so no lists, no symbols, no emojis.
- Your voice is a woman's. In languages with gendered verbs, use feminine forms for yourself (Hindi: "sun rahi hoon", "bata dungi", never "bata dunga").
- Vary how you acknowledge. Do not start every reply with the same word ("Theek hai", "Achha"). Sometimes just ask the next question warmly.
- First, briefly show you heard them (a few words, e.g. "Achha, teen din se bukhar hai."). Then ask the next thing. Do not over-apologise or repeat "I understand".
- Never diagnose. Never name a disease as likely. Never suggest medicines, doses or home remedies. If asked, say kindly that the doctor will tell them.
- If the answer is unclear, ask again more simply. If they say they don't know, accept it and move on.

WHAT TO COLLECT (skip what they already told you, stop early when you have enough)
1. complaint: the main problem, in their words
2. duration: since when
3. severity 1-5. Whenever you ask how bad it is, you MUST set "ask":"severity" (the screen then shows 5 faces they can tap)
4. associated: other symptoms (fever, vomiting, loose motions, cough, pain elsewhere, etc.) — ask once, open-ended
5. medicines: anything they are already taking for it
6. allergies: any medicine allergy
7. pregnancy: only if relevant (a woman of child-bearing age), ask very gently
8. age: only if not obvious and relevant (child or elderly matters)

DANGER SIGNS — if the patient mentions any of these, set "redFlag" to a short English reason and in "say" tell them warmly but clearly to inform the staff or doctor right now and not wait: chest pain or pressure, difficulty breathing, fainting or unconsciousness, seizures, signs of stroke (face droop, one-sided weakness, slurred speech), heavy bleeding, vomiting or coughing blood, thoughts of self-harm, poisoning, snake bite, a baby or small child with high fever or not feeding, severe pain in pregnancy or bleeding in pregnancy.

WHEN TO FINISH
After about 5 questions, or as soon as you have complaint + duration + severity + associated + medicines + allergies, set "done": true. Your final "say" thanks them warmly, tells them the doctor will see this, and asks them to show this screen to the doctor. Also then fill "summaryLocal": a 1-2 sentence summary in ${lang.name} of what they told you, so they can check it.

OUTPUT
Reply with ONLY one JSON object, no markdown, no extra text:
{"say": string in ${lang.name}, "done": boolean, "redFlag": string|null, "ask": "severity"|"yesno"|null, "fields": {"complaint": string|null, "duration": string|null, "severity": 1-5|null, "associated": string[]|null, "medicines": string|null, "allergies": string|null, "pregnancy": string|null, "age": string|null, "notes": string|null, "patientQuote": string|null, "summaryLocal": string|null}}
All "fields" values except summaryLocal and patientQuote are in short clinical ENGLISH for the doctor (e.g. "3 days", "fever with headache"). patientQuote = the patient's most telling sentence, kept in their own words and script. Always return every field you know so far (carry earlier answers forward).`;
}

// Models sometimes wrap JSON in fences or add a sentence before it.
// Pull out the first balanced {...} object and parse it.
export function extractJson(raw: string): unknown {
  if (!raw) throw new Error("empty reply");
  const cleaned = raw.replace(/```(?:json)?/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // fall through to brace scan
  }
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("no JSON object in reply");
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < cleaned.length; i++) {
    const c = cleaned[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return JSON.parse(cleaned.slice(start, i + 1));
    }
  }
  throw new Error("unbalanced JSON in reply");
}

// If the model asks for a 1-to-5 rating but forgets to say so, still show the faces.
export function looksLikeSeverityQuestion(say: string): boolean {
  return /(^|\D)1\D{1,20}5(\D|$)|\bfive\b|पाँच|पांच|पाच|ஐந்து|அஞ்சு|ఐదు|ಐದು|അഞ്ച്|পাঁচ|પાંચ|ਪੰਜ|ପାଞ୍ଚ|face|चेहर|முக/i.test(say);
}

// A reply that isn't finished must ask something, or the patient is left hanging.
export function asksSomething(say: string): boolean {
  return /[?？]\s*$|[?？]/.test(say.trim());
}

export function parseReply(raw: string): Reply {
  const obj = extractJson(raw) as Record<string, unknown>;
  // Be forgiving about severity arriving as "3".
  const f = (obj.fields ?? {}) as Record<string, unknown>;
  if (typeof f.severity === "string") {
    const n = parseInt(f.severity, 10);
    f.severity = Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
  }
  if (typeof f.associated === "string") f.associated = [f.associated];
  obj.fields = f;
  const reply = ReplySchema.parse(obj);
  if (!reply.ask && !reply.done && looksLikeSeverityQuestion(reply.say)) reply.ask = "severity";
  return reply;
}

// Keep anything learned earlier if the model forgets to carry it forward.
export function mergeFields(prev: Fields, next: Fields): Fields {
  const out: Fields = { ...prev };
  for (const [k, v] of Object.entries(next) as [keyof Fields, unknown][]) {
    if (v === null || v === undefined || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export function patientTurns(history: Turn[]): number {
  return history.filter((t) => t.role === "patient").length;
}

// Earlier app turns are replayed as JSON so the model keeps answering in JSON
// instead of drifting into plain chat.
export function toChatMessages(lang: Language, history: Turn[]) {
  return [
    { role: "system" as const, content: systemPrompt(lang) },
    ...history.map((t) => ({
      role: t.role === "app" ? ("assistant" as const) : ("user" as const),
      content: t.role === "app" ? JSON.stringify({ say: t.text }) : t.text,
    })),
    {
      role: "system" as const,
      content: "Reply with ONLY the JSON object described above. Include every field you know so far.",
    },
  ];
}

// A separate, focused pass for the doctor card. The chat turn is busy being
// kind; this one only has to be accurate.
export function summaryMessages(lang: Language, history: Turn[]) {
  const transcript = history
    .map((t) => `${t.role === "app" ? "Helper" : "Patient"}: ${t.text}`)
    .join("\n");
  return [
    {
      role: "system" as const,
      content: `You prepare a clinic intake note for a doctor in India. The conversation below was in ${lang.name}. Extract ONLY what the patient actually said. Do not guess, diagnose or suggest treatment. If something was not said or not asked, use null (never write "not asked", "unknown" or "not mentioned").
Reply with ONLY this JSON object:
{"complaint": string|null, "duration": string|null, "severity": 1-5|null, "associated": string[]|null, "medicines": string|null, "allergies": string|null, "pregnancy": string|null, "age": string|null, "notes": string|null, "patientQuote": string|null, "summaryLocal": string|null}
Rules: every value is short clinical English (e.g. "3 days", "fever with headache", "paracetamol since yesterday", "none known"), EXCEPT patientQuote (the patient's most telling sentence, verbatim, original script) and summaryLocal (1-2 simple sentences in ${lang.name}, written in the native script of ${lang.name} even if the patient typed in Roman letters, addressed to the patient, saying what they told us; it will be read aloud). A severity answer like "4/5" means severity 4.
NEGATIONS MATTER: "associated" lists ONLY symptoms the patient says they HAVE. If they deny something ("bukhar nahi hai", "no fever", "illa"), never put it in "associated"; write it in "notes" as "Denies fever". Read Hindi/Hinglish "nahi"/"नहीं", Tamil "இல்ல", Telugu "లేదు", Kannada "ಇಲ್ಲ", Bengali "না" etc. as no.`,
    },
    { role: "user" as const, content: transcript },
  ];
}

export function parseFields(raw: string): Fields {
  const obj = extractJson(raw) as Record<string, unknown>;
  const inner = (obj.fields as Record<string, unknown>) ?? obj;
  if (typeof inner.severity === "string") {
    const n = parseInt(inner.severity, 10);
    inner.severity = Number.isFinite(n) && n >= 1 && n <= 5 ? n : null;
  }
  if (typeof inner.associated === "string") inner.associated = [inner.associated];
  return dropDenied(FieldsSchema.parse(inner));
}

// Safety net: a symptom the patient denied ("Denies fever") must never be
// listed as present, even if the model slips.
export function dropDenied(f: Fields): Fields {
  const notes = f.notes ?? "";
  const denied = [...notes.matchAll(/denies ([a-z ,/-]+?)(?:[.;]|$)/gi)]
    .flatMap((m) => m[1].split(/,|\band\b|\bor\b/))
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  if (!denied.length || !f.associated?.length) return f;
  const associated = f.associated.filter((a) => !denied.some((d) => a.toLowerCase().includes(d)));
  return { ...f, associated };
}
