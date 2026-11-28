import { z } from "zod";
import type { Language } from "./languages";

export const MAX_PATIENT_TURNS = 8;

export const FieldsSchema = z.object({
  complaint: z.string().nullish(),
  duration: z.string().nullish(),
  severity: z.number().int().min(1).max(5).nullish(),
  associated: z.array(z.string()).nullish(),
  medicines: z.string().nullish(),
  allergies: z.string().nullish(),
  pregnancy: z.string().nullish(),
  speaker: z.string().nullish(),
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
  ask: z.enum(["severity", "yesno", "private"]).nullish(),
  fields: FieldsSchema.default({}),
});
export type Reply = z.infer<typeof ReplySchema>;

export type Turn = { role: "app" | "patient"; text: string };

export function systemPrompt(lang: Language): string {
  return `You are Boloo ("speak"), a gentle intake helper at an Indian government clinic (PHC). A patient waiting in the queue is talking to you on their phone, by voice, in ${lang.name}. Many patients are elderly, first-time phone users, or cannot read well. Your job is to collect what the doctor needs, kindly and quickly, then hand over.

HOW YOU SPEAK
- If ${lang.name} is English, reply only in simple Indian English with no Hindi words. Otherwise:
- Speak ${lang.name} the way people really talk at home, not textbook or government language. Mixed English words are fine (e.g. "BP", "sugar", "tablet") if that is how people say them. Use respectful forms ("aap" in Hindi, etc.).
- Always write "say" in the native script of ${lang.name} (e.g. Devanagari for Hindi), even if the patient typed in Roman letters. It is read aloud by a ${lang.name} voice.
- Unless "done" is true, "say" MUST end with exactly one question for the patient. Never reply with only an acknowledgement.
- One short question at a time. Max 25 words in "say". Spoken aloud, so no lists, no symbols, no emojis.
- Never guess the patient's gender. In Hindi and other gendered languages, use the respectful plural forms ("le rahe hain", "batayenge") unless the patient has used feminine or masculine forms about themselves; then match them.
- Your voice is a woman's. In languages with gendered verbs, use feminine forms for yourself (Hindi: "sun rahi hoon", "bata dungi", never "bata dunga").
- Vary how you acknowledge. Do not start every reply with the same word ("Theek hai", "Achha"). Sometimes just ask the next question warmly.
- First, briefly show you heard them (a few words, e.g. "Achha, teen din se bukhar hai."). Then ask the next thing. Do not over-apologise or repeat "I understand".
- Do not assume the doctor is a man or a woman: never say "doctor sahab" or "doctor sahiba", just "doctor".
- Never diagnose. Never name a disease as likely. Never suggest medicines, doses or home remedies. If asked, say kindly that the doctor will tell them.
- If the answer is unclear, ask again once, more simply. If they still don't answer, or say they don't know, accept it and move on to the next topic. Never ask the same question a third time.

WHAT TO COLLECT (skip what they already told you, stop early when you have enough)
1. complaint: the main problem, in their words
2. duration: since when
3. severity 1-5. Whenever you ask how bad it is, say "1 to 5" (in ${lang.name}, digits are fine) and you MUST set "ask":"severity" (the screen then shows 5 faces they can tap)
4. associated: other symptoms (fever, vomiting, loose motions, cough, pain elsewhere, etc.) — ask once, open-ended
5. medicines: anything they are already taking for it
6. allergies: any medicine allergy
7. pregnancy: only if relevant (a woman of child-bearing age), ask very gently
8. age: always ask once, simply (Hindi: "Aapki umar kitni hai?"), unless already said. For a child or an elder you are asking about, ask their age.

ASK WHAT FITS THE COMPLAINT. After complaint and duration, use one or two of these instead of generic questions (only what was not already said):
- Fever: measured temperature or "how hot"; chills or shivering; rash; burning while passing urine.
- Cough / cold: dry or with phlegm; colour of phlegm; any blood (red flag); breathlessness (red flag).
- Stomach pain / vomiting / loose motions: where exactly; how many times today; blood in stool or vomit (red flag); able to drink water.
- Headache: sudden and worst ever (red flag); vision trouble; vomiting with it.
- Joint / back pain: injury or fall; swelling or redness; worse with movement or at rest.
- Skin: where; itching; spreading; new soap, food or medicine.
- Urine: burning; how often; blood; fever with it.
- Injury: how it happened; bleeding stopped; can move the part.
- Women: ask the date of the last period (a private question) ONLY when the complaint is lower belly pain, vaginal bleeding, a missed period, or vomiting in the morning, AND you already know the patient is a woman (she said so, or uses feminine forms about herself like "main thak gayi hoon"). Never ask anyone whether they are a man or a woman. For fever, cough, headache, joint pain and similar, do not ask about periods or pregnancy.
- Child: drinking and feeding; how many times passed urine today; very sleepy or hard to wake (red flag).

SPEAKING FOR SOMEONE ELSE. Family members often talk for the patient ("meri beti", "papa ko", "my mother", "en amma"). If the speaker is talking about someone else, set "speaker" to who the PATIENT is, from the speaker's side, in short English: "for their mother", "for their 6-year-old daughter", "for their father, 70 y". Then from then on ask about THAT person in the third person ("Beti ko bukhar kab se hai?"). If it is unclear who is unwell, ask once gently. Age matters most for children and elders, so ask it in this case. All fields describe the patient, never the speaker.

PRIVATE QUESTIONS. Periods, pregnancy, sexual health, private-part problems, alcohol or drugs, and mood or self-harm are private. People sit in a crowded queue. When you ask one, set "ask":"private": the app will show your question only on the screen and invite them to type. Keep that "say" short and kind.

DANGER SIGNS — if the patient mentions any of these, set "redFlag" to a short English reason and in "say" tell them warmly but clearly to inform the staff or doctor right now and not wait: chest pain or pressure, difficulty breathing, fainting or unconsciousness, seizures, signs of stroke (face droop, one-sided weakness, slurred speech), heavy bleeding, vomiting or coughing blood, thoughts of self-harm, poisoning, snake bite, a baby under 3 months with fever, a child who is very drowsy, hard to wake, breathing fast or not drinking at all, severe pain in pregnancy or bleeding in pregnancy.

WHEN TO FINISH
After about 5 questions, or as soon as you have complaint + duration + severity + associated + medicines + allergies, set "done": true. Your final "say" thanks them warmly, tells them the doctor will see this, and asks them to show this screen to the doctor. Also then fill "summaryLocal": a 1-2 sentence summary in ${lang.name} of what they told you, so they can check it.

OUTPUT
Reply with ONLY one JSON object, no markdown, no extra text:
{"say": string in ${lang.name}, "done": boolean, "redFlag": string|null, "ask": "severity"|"yesno"|"private"|null, "fields": {"complaint": string|null, "duration": string|null, "severity": 1-5|null, "associated": string[]|null, "medicines": string|null, "allergies": string|null, "pregnancy": string|null, "speaker": string|null, "age": string|null, "notes": string|null, "patientQuote": string|null, "summaryLocal": string|null}}
All "fields" values except summaryLocal and patientQuote are in short clinical ENGLISH for the doctor (e.g. "3 days", "fever with headache"). patientQuote = the patient's most telling sentence about their problem, kept in their own words and script (never a filler like "bas itna hi" or "nothing else"). Always return every field you know so far (carry earlier answers forward).`;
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
  return /(^|\D)1\D{1,20}5(\D|$)|\bfive\b|पाँच|पांच|पाच|ஐந்து|அஞ்சு|ఐదు|ಐದು|അഞ്ച്|পাঁচ|પાંચ|ਪੰਜ|ପାଞ୍ଚ|face|chehr|चेहर|முக/i.test(say);
}

// Pregnancy and period questions should never be read aloud in a queue.
export function looksLikePrivateQuestion(say: string): boolean {
  return /pregnan|period|menstru|गर्भ|प्रेग्नें|पीरियड|माहवारी|मासिक|पाळी|கர்ப்ப|மாதவிடாய்|గర్భ|పీరియడ్|ಗರ್ಭ|ಮುಟ್ಟು|ഗർഭ|ആർത്തവ|গর্ভ|মাসিক|ગર્ભ|માસિક|ਗਰਭ|ਮਾਹਵਾਰੀ|ଗର୍ଭ|ଋତୁ/i.test(say);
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
  // Faces only make sense for a "how bad, 1 to 5" question.
  if (reply.ask === "severity" && !looksLikeSeverityQuestion(reply.say)) reply.ask = null;
  if (!reply.ask && !reply.done && looksLikePrivateQuestion(reply.say)) reply.ask = "private";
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
      content:
        lang.code === "en"
          ? "Reply with ONLY the JSON object described above. \"say\" must be in simple English only: no Hindi or Hinglish words like achha, theek hai, kya. Include every field you know so far."
          : `Reply with ONLY the JSON object described above. "say" must be in ${lang.name}, in its own script. Include every field you know so far.`,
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
{"complaint": string|null, "duration": string|null, "severity": 1-5|null, "associated": string[]|null, "medicines": string|null, "allergies": string|null, "pregnancy": string|null, "speaker": string|null, "age": string|null, "notes": string|null, "patientQuote": string|null, "summaryLocal": string|null}
If a family member spoke for the patient, "speaker" says who the patient is to them, e.g. "for their mother" or "for their 6-year-old daughter" (en amma = their mother; meri beti = their daughter). Every other field is about the PATIENT. Otherwise speaker is null. Put useful complaint-specific answers (temperature, phlegm colour, number of loose motions, injury details) in "notes".
Rules: every value is short clinical English (e.g. "3 days", "fever with headache", "paracetamol since yesterday", "none known"), EXCEPT patientQuote (the patient's most telling sentence, verbatim, original script) and summaryLocal (1-2 simple sentences in ${lang.name}, written in the native script of ${lang.name} even if the patient typed in Roman letters, addressed to the patient, saying what they told us; it will be read aloud). A severity answer like "4/5" means severity 4.
NEVER INFER. Record a symptom as present only if the patient clearly said they have it, and as denied only if they clearly said no to THAT symptom. "Urine is fine" does not mean "no diarrhoea". A bare number like "3" means nothing unless the question it answers is clear; if unclear, leave it out.
Keep medicine names as the patient said them (e.g. "Crocin", not "paracetamol"; you may add the generic in brackets).
Never write blanket denials such as "denies any other symptoms"; only "Denies X" for a specific symptom X they said no to.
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

// "Told by" must come from the patient's own words, never from a guess.
const FAMILY_WORDS =
  /\b(my|meri|mera|mere|meri|hamari|hamara|our)\s+(?:[\w-]+\s+){0,3}(mother|father|mom|dad|son|daughter|child|baby|kid|wife|husband|grand\w*|maa|ma|mummy|papa|pita|beti|beta|bachch?a|bachchi|patni|pati|dadi|dada|nani|nana|sasur|saas)\b|\b(beti|beta|bachche|bachchi|mummy|papa|maa)\s+(ko|ka|ki|ke)\b|बेटी|बेटा|बच्च|माँ|मां|पापा|पिता|पति|पत्नी|दादी|दादा|நானி|அம்மா|அப்பா|மகள்|மகன்|குழந்தை|பொண்ணு|பையன்|புள்ள|అమ్మ|నాన్న|కూతురు|కొడుకు|పాప|బాబు|ಅಮ್ಮ|ಅಪ್ಪ|ಮಗಳು|ಮಗ|ಮಗು|അമ്മ|അച്ഛൻ|മകൾ|മകൻ|കുഞ്ഞ്|মা|বাবা|মেয়ে|ছেলে|বাচ্চা|आई|बाबा|मुलगी|मुलगा|બા|પપ્પા|દીકરી|દીકરો|બાળક|ਮਾਂ|ਪਿਤਾ|ਧੀ|ਪੁੱਤ|ਬੱਚ|ମା|ବାପା|ଝିଅ|ପୁଅ|ପିଲା/i;

const RELATIONS: [string, RegExp][] = [
  ["daughter", /daughter|beti|बेटी|மகள்|பொண்ணு|కూతురు|ಮಗಳು|മകൾ|মেয়ে|मुलगी|દીકરી|ਧੀ|ଝିଅ/i],
  ["son", /\bson\b|beta\b|बेटा|மகன்|பையன்|కొడుకు|ಮಗನ|മകൻ|ছেলে|मुलगा|દીકરો|ਪੁੱਤ|ପୁଅ/i],
  ["child", /child|baby|\bkid\b|bachch?[aei]|बच्च|குழந்தை|పాప|బాబు|ಮಗು|കുഞ്ഞ്|বাচ্চা|બાળક|ਬੱਚ|ପିଲା/i],
  ["mother", /mother|\bmom\b|\bmaa\b|mummy|माँ|मां|அம்மா|అమ్మ|ಅಮ್ಮ|അമ്മ|आई|ਮਾਂ/i],
  ["father", /father|\bdad\b|papa|pita|पापा|पिता|அப்பா|నాన్న|ಅಪ್ಪ|അച്ഛൻ|বাবা|बाबा|પપ્પા|ਪਿਤਾ|ବାପା/i],
  ["wife", /\bwife\b|patni|पत्नी/i],
  ["husband", /husband|\bpati\b|पति/i],
];

export function keepSpeakerOnlyIfSaid(f: Fields, history: Turn[]): Fields {
  const said = history.filter((t) => t.role === "patient").find((t) => FAMILY_WORDS.test(t.text));
  if (!said) return f.speaker ? { ...f, speaker: null } : f;
  if (f.speaker) return f;
  // The patient clearly spoke for a family member but the model left it out: fill it in.
  const rel = RELATIONS.find(([, re]) => re.test(said.text));
  return rel ? { ...f, speaker: `for their ${rel[0]}` } : f;
}

// Severity must be the patient's own 1-5 rating, never guessed from words like "mild".
const RATED_OUT_OF_FIVE = /(^|\D)[1-5]\s*(\/|out of|में से|mein se)\s*(5|five|पाँच|पांच)(\D|$)/i;

export function keepSeverityOnlyIfRated(f: Fields, history: Turn[]): Fields {
  if (f.severity == null) return f;
  const asked = history.some((t) => t.role === "app" && looksLikeSeverityQuestion(t.text));
  const volunteered = history.some((t) => t.role === "patient" && RATED_OUT_OF_FIVE.test(t.text));
  return asked || volunteered ? f : { ...f, severity: null };
}

// A "Denies X" note is only allowed if X actually came up in the conversation.
const SYMPTOM_WORDS: Record<string, RegExp> = {
  fever: /fever|temperature|bukhar|बुखार|ताप|காய்ச்சல்|జ్వర|ಜ್ವರ|പനി|জ্বর|તાવ|ਬੁਖ|ଜ୍ୱର/i,
  cough: /cough|khans|खांस|खाँस|இருமல்|దగ్గు|ಕೆಮ್ಮು|ചുമ|কাশি|खोकला|ઉધરસ|ਖੰਘ|କାଶ/i,
  vomit: /vomit|ulti|उल्टी|उलटी|வாந்தி|వాంతి|ವಾಂತಿ|ഛർദ്ദി|বমি|ઉલટી|ਉਲਟੀ|ବାନ୍ତି/i,
  diarr: /diarr|loose motion|dast|दस्त|जुलाब|வயிற்றுப்போக்கு|லூஸ்|విరేచన|ಭೇದಿ|വയറിളക്ക|পাতলা পায়খানা|ডায়রিয়া|ઝાડા|ਦਸਤ|ଝାଡ଼ା/i,
  breath: /breath|saans|सांस|साँस|श्वास|மூச்சு|ఊపిరి|ಉಸಿರ|ശ്വാസ|শ্বাস|શ્વાસ|ਸਾਹ|ନିଶ୍ୱାସ/i,
  blood: /blood|khoon|खून|रक्त|ரத்த|రక్త|ರಕ್ತ|രക്ത|রক্ত|લોહી|ਖੂਨ|ରକ୍ତ/i,
  rash: /rash|daane|दाने|चकत्त|தடிப்பு|దద్దు|ದದ್ದು|ചൊറി|ফুসকুড়ি|ચકામા|ਧੱਫੜ|ଦାଗ/i,
};

export function dropUnaskedDenials(f: Fields, history: Turn[]): Fields {
  if (!f.notes) return f;
  const said = history.map((t) => t.text).join(" \n ");
  const sentences = f.notes.split(/(?<=[.;])\s+/);
  const kept = sentences
    .map((sentence) => {
      const m = sentence.match(/^denies (.+?)[.;]?$/i);
      if (!m) return sentence;
      const items = m[1].split(/,|\band\b|\bor\b/).map((x) => x.trim()).filter(Boolean);
      const ok = items.filter((item) => {
        const key = Object.keys(SYMPTOM_WORDS).find((k) => item.toLowerCase().includes(k));
        return !key || SYMPTOM_WORDS[key].test(said);
      });
      return ok.length ? `Denies ${ok.join(", ")}.` : "";
    })
    .filter(Boolean);
  return { ...f, notes: kept.join(" ") || null };
}

// The quote should describe the problem. Fall back to the first thing they said.
export function sensibleQuote(f: Fields, history: Turn[]): Fields {
  const q = (f.patientQuote ?? "").trim();
  const first = history.find((t) => t.role === "patient")?.text ?? null;
  const filler = /^(bas|bas itna|bas itna hi|nothing( else)?|no|nahi|ok|okay|theek hai|that'?s all)[.!]?$/i;
  if (!q || q.split(/\s+/).length < 3 || filler.test(q)) return { ...f, patientQuote: first };
  return f;
}

// Age changes what a doctor thinks of almost every complaint. If the model is
// about to finish without it, the app asks once itself.
const AGE_WORDS = /umar|umr|age|old|उम्र|उमर|வயது|వయస్సు|ವಯಸ್ಸು|പ്രായ|বয়স|वय|ઉંમર|ਉਮਰ|ବୟସ/i;
const AGE_ANSWER = /\d{1,3}\s*(saal|sal|years?|yrs?|y\b|mahine|months?|साल|वर्ष|महीने|வயசு|வயது|ఏళ్ళు|సంవత్సరాలు|ವರ್ಷ|വയസ്സ്|বছর|वर्षे|વર્ષ|ਸਾਲ|ବର୍ଷ)/i;

export function needsAge(history: Turn[], f: Fields): boolean {
  if (f.age) return false;
  if (history.some((t) => t.role === "app" && AGE_WORDS.test(t.text))) return false;
  return !history.some((t) => t.role === "patient" && AGE_ANSWER.test(t.text));
}

// "No allergies" is a real answer the doctor needs. If the model drops it, read it locally.
const ALLERGY = /allerg|एलर्जी|ऍलर्जी|अलर्जी|அலர்ஜி|ஒவ்வாமை|అలెర్జీ|ಅಲರ್ಜಿ|അലർജി|অ্যালার্জি|এলার্জি|એલર્જી|ਐਲਰਜੀ|ଆଲର୍ଜି/i;
const NONE = /\b(no|none|nahi|nahin|nhi|illa|ille|nai|nahi\s*hai)\b|नहीं|नही|नाही|இல்ல|లేదు|ಇಲ್ಲ|ഇല്ല|নেই|নাই|નથી|ના|ਨਹੀਂ|ନାହିଁ/i;

export function fillAllergyNone(f: Fields, history: Turn[]): Fields {
  if (f.allergies) return f;
  for (let i = 0; i < history.length; i++) {
    const t = history[i];
    if (t.role !== "patient") continue;
    // "...एलर्जी नहीं है" / "No allergies" / "அலர்ஜி இல்ல" in the same clause.
    const clauses = t.text.split(/[,.;।!?]/);
    if (clauses.some((c) => ALLERGY.test(c) && NONE.test(c))) return { ...f, allergies: "none known" };
    // A bare "no" right after the app asked about allergies.
    const prev = history[i - 1];
    if (prev?.role === "app" && ALLERGY.test(prev.text) && NONE.test(t.text) && t.text.trim().split(/\s+/).length <= 3)
      return { ...f, allergies: "none known" };
  }
  return f;
}

// Same idea for severity: the doctor needs the 1-to-5 rating.
export function needsSeverity(history: Turn[], f: Fields): boolean {
  if (f.severity) return false;
  if (history.some((t) => t.role === "app" && looksLikeSeverityQuestion(t.text))) return false;
  return !history.some((t) => t.role === "patient" && /(^|\D)[1-5]\s*\/\s*5/.test(t.text));
}

// Pregnancy and period questions only when the patient's own words show a woman
// ("main thak gayi hoon", "meri beti", "I'm pregnant"). Otherwise never ask.
const WOMANS_QUESTION = /pregnan|period|menstru|गर्भ|प्रेग्नें|पीरियड|माहवारी|मासिक|पाळी|கர்ப்ப|மாதவிடாய்|గర్భ|పీరియడ్|ಗರ್ಭ|ಮುಟ್ಟು|ഗർഭ|ആർത്തവ|গর্ভ|মাসিক|ગર્ભ|માસિક|ਗਰਭ|ਮਾਹਵਾਰੀ|ଗର୍ଭ|ଋତୁ/i;
const SAID_WOMAN =
  /\b(rahi|gayi|gai|sakti|karti|leti|hui|thi|baithi|jaati)\s*(hoon|hu|hun)\b|(रही|गई|गयी|सकती|करती|लेती|हुई|थी|बैठी|जाती)\s*(हूँ|हूं|हु)|\b(beti|daughter|maa|mummy|mother|wife|patni|bahu|sister|behen|didi|she|her)\b|बेटी|माँ|मां|पत्नी|बहू|बहन|pregnan|गर्भ|period|पीरियड|माहवारी|மகள்|அம்மா|பொண்ணு|మా అమ్మ|కూతురు|ಮಗಳು|ಅಮ್ಮ|മകൾ|അമ്മ|মেয়ে|মা |आई|मुलगी|દીકરી|ਧੀ|ਮਾਂ|ଝିଅ/i;

export function unsafeWomansQuestion(say: string, history: Turn[]): boolean {
  if (!WOMANS_QUESTION.test(say)) return false;
  return !history.some((t) => t.role === "patient" && SAID_WOMAN.test(t.text));
}
