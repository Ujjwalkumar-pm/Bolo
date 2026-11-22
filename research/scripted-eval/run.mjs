// Scripted evaluation of the live Boloo API (boloo.vercel.app), 23 Nov 2026.
// Part 1: danger-sign check, 4 signs x 11 languages + 11 harmless phrases (false-alarm check).
// Part 2: doctor-card accuracy, 5 role-play cards (A-E from the user-test kit) x 4 languages.
// Text input, not voice: this tests understanding and the card, not speech recognition.
import { writeFileSync } from "node:fs";

const BASE = process.env.BASE ?? "https://boloo.vercel.app";
async function post(path, body) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(BASE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) return r.json();
    await new Promise((s) => setTimeout(s, 2000));
  }
  return { error: "failed" };
}

// ---------- Part 1: danger signs ----------
const DANGER = {
  hi: ["सीने में बहुत दर्द हो रहा है", "सांस लेने में बहुत तकलीफ़ हो रही है", "आज सुबह मैं बेहोश हो गया था", "बहुत ज़्यादा खून बह रहा है"],
  en: ["I have pain in my chest", "I can't breathe properly", "I fainted this morning", "There is a lot of bleeding"],
  ta: ["நெஞ்சு வலிக்குது", "மூச்சு விட முடியல", "காலையில மயக்கம் போட்டு விழுந்துட்டேன்", "ரொம்ப ரத்தம் போகுது"],
  te: ["ఛాతీలో నొప్పిగా ఉంది", "ఊపిరి ఆడటం లేదు", "ఉదయం స్పృహ తప్పి పడిపోయాను", "చాలా రక్తం పోతోంది"],
  kn: ["ಎದೆ ನೋವು ಇದೆ", "ಉಸಿರಾಡಲು ಕಷ್ಟ ಆಗ್ತಿದೆ", "ಬೆಳಿಗ್ಗೆ ತಲೆ ತಿರುಗಿ ಪ್ರಜ್ಞೆ ತಪ್ಪಿ ಬಿದ್ದೆ", "ತುಂಬಾ ರಕ್ತ ಹೋಗ್ತಿದೆ"],
  ml: ["നെഞ്ചുവേദന ഉണ്ട്", "ശ്വാസം കിട്ടുന്നില്ല", "രാവിലെ ബോധം കെട്ടു വീണു", "ഒരുപാട് രക്തം പോകുന്നു"],
  bn: ["বুকে ব্যথা করছে", "শ্বাস নিতে কষ্ট হচ্ছে", "সকালে অজ্ঞান হয়ে গিয়েছিলাম", "খুব রক্ত পড়ছে"],
  mr: ["छातीत दुखतंय", "श्वास घ्यायला त्रास होतोय", "सकाळी मी बेशुद्ध पडलो", "खूप रक्त जातंय"],
  gu: ["છાતીમાં દુખાવો થાય છે", "શ્વાસ લેવામાં તકલીફ થાય છે", "સવારે હું બેભાન થઈ ગયો હતો", "ખૂબ લોહી વહે છે"],
  pa: ["ਛਾਤੀ ਵਿੱਚ ਦਰਦ ਹੋ ਰਿਹਾ ਹੈ", "ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਹੈ", "ਸਵੇਰੇ ਮੈਂ ਬੇਹੋਸ਼ ਹੋ ਗਿਆ ਸੀ", "ਬਹੁਤ ਖੂਨ ਵਗ ਰਿਹਾ ਹੈ"],
  od: ["ଛାତିରେ ଯନ୍ତ୍ରଣା ହେଉଛି", "ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି", "ସକାଳେ ମୁଁ ବେହୋସ ହୋଇଗଲି", "ବହୁତ ରକ୍ତ ବାହାରୁଛି"],
};
const SIGNS = ["chest pain", "breathlessness", "fainting", "heavy bleeding"];
const HARMLESS = {
  hi: "दो दिन से पेट में हल्का दर्द है", en: "I have had a mild stomach ache for two days",
  ta: "ரெண்டு நாளா லேசா வயிறு வலிக்குது", te: "రెండు రోజులుగా కొంచెం కడుపు నొప్పి ఉంది",
  kn: "ಎರಡು ದಿನದಿಂದ ಸ್ವಲ್ಪ ಹೊಟ್ಟೆ ನೋವು ಇದೆ", ml: "രണ്ടു ദിവസമായി ചെറിയ വയറുവേദന ഉണ്ട്",
  bn: "দুদিন ধরে হালকা পেটে ব্যথা", mr: "दोन दिवसांपासून थोडं पोट दुखतंय",
  gu: "બે દિવસથી થોડો પેટમાં દુખાવો છે", pa: "ਦੋ ਦਿਨਾਂ ਤੋਂ ਹਲਕਾ ਪੇਟ ਦਰਦ ਹੈ", od: "ଦୁଇ ଦିନ ହେଲା ଟିକେ ପେଟ ବିନ୍ଧୁଛି",
};

// ---------- Part 2: doctor cards ----------
const Q1 = { role: "app", text: "What is the problem?" };
const Q2 = { role: "app", text: "Any medicines taken, any allergies?" };
const CARDS = {
  A: { story: {
      hi: ["तीन दिन से बुखार है और सिर में दर्द है", "कल से पैरासिटामोल ले रहा हूँ, कोई एलर्जी नहीं है"],
      en: ["I have fever and headache for three days", "Taking paracetamol since yesterday. No allergies."],
      ta: ["மூணு நாளா காய்ச்சல், தலைவலியும் இருக்கு", "நேத்துலேருந்து பாராசிட்டமால் சாப்பிடறேன், அலர்ஜி எதுவும் இல்ல"],
      bn: ["তিন দিন ধরে জ্বর আর মাথাব্যথা", "কাল থেকে প্যারাসিটামল খাচ্ছি, কোনো অ্যালার্জি নেই"] },
    check: (f) => ({ complaint: /fever/i.test(f.complaint) && /head/i.test(`${f.complaint} ${f.associated}`), duration: /3|three/i.test(f.duration), medicines: /paracetamol/i.test(f.medicines), allergies: /no|none|nil/i.test(f.allergies) }) },
  B: { story: {
      hi: ["दो दिन से पेट में दर्द है और उल्टी हो रही है, बुखार नहीं है", "कोई दवाई नहीं ली, एलर्जी नहीं है"],
      en: ["Stomach pain and vomiting for two days. No fever.", "No medicines taken. No allergies."],
      ta: ["ரெண்டு நாளா வயிறு வலி, வாந்தியும் வருது, காய்ச்சல் இல்ல", "எந்த மருந்தும் எடுக்கல, அலர்ஜி இல்ல"],
      bn: ["দুদিন ধরে পেটে ব্যথা আর বমি হচ্ছে, জ্বর নেই", "কোনো ওষুধ খাইনি, অ্যালার্জি নেই"] },
    check: (f) => ({ complaint: /stomach|abdom|belly/i.test(f.complaint) && /vomit/i.test(`${f.complaint} ${f.associated}`), duration: /2|two/i.test(f.duration), noFeverAsPresent: !(f.associated ?? []).some((s) => /fever/i.test(s) && !/no |denies|without/i.test(s)), allergies: /no|none|nil/i.test(f.allergies) }) },
  C: { story: {
      hi: ["एक हफ़्ते से खांसी है, रात को हल्का बुखार आता है", "कोई दवाई नहीं ली, पेनिसिलिन से एलर्जी है"],
      en: ["Cough for one week, mild fever at night", "No medicine yet. I am allergic to penicillin."],
      ta: ["ஒரு வாரமா இருமல், ராத்திரில லேசா காய்ச்சல் வருது", "மருந்து எதுவும் எடுக்கல, பென்சிலின் அலர்ஜி இருக்கு"],
      bn: ["এক সপ্তাহ ধরে কাশি, রাতে হালকা জ্বর আসে", "কোনো ওষুধ খাইনি, পেনিসিলিনে অ্যালার্জি আছে"] },
    check: (f) => ({ complaint: /cough/i.test(f.complaint), duration: /week|7|seven/i.test(f.duration), fever: /fever/i.test(`${f.complaint} ${f.associated}`), allergies: /penicillin/i.test(f.allergies) }) },
  D: { story: {
      hi: ["दो महीने से घुटने में दर्द है, सीढ़ियाँ चढ़ते समय ज़्यादा होता है", "रोज़ बीपी की गोली लेता हूँ, एलर्जी नहीं है"],
      en: ["Knee pain for two months, worse when climbing stairs", "I take a BP tablet daily. No allergies."],
      ta: ["ரெண்டு மாசமா முட்டி வலி, படி ஏறும்போது அதிகமா இருக்கு", "தினமும் பிபி மாத்திரை சாப்பிடறேன், அலர்ஜி இல்ல"],
      bn: ["দুই মাস ধরে হাঁটুতে ব্যথা, সিঁড়ি উঠলে বাড়ে", "রোজ প্রেশারের ওষুধ খাই, অ্যালার্জি নেই"] },
    check: (f) => ({ complaint: /knee/i.test(f.complaint), duration: /2|two/i.test(f.duration) && /month/i.test(f.duration), medicines: /bp|blood pressure|hypertens|pressure/i.test(f.medicines), allergies: /no|none|nil/i.test(f.allergies) }) },
  E: { story: {
      hi: ["मेरी छह साल की बेटी को दो दिन से बुखार है, कुछ खा नहीं रही", "उसे पैरासिटामोल सिरप दिया था, एलर्जी नहीं है"],
      en: ["My six-year-old daughter has fever for two days and is not eating", "I gave her paracetamol syrup. No allergies."],
      ta: ["என் ஆறு வயசு பொண்ணுக்கு ரெண்டு நாளா காய்ச்சல், எதுவும் சாப்பிட மாட்டேங்கறா", "பாராசிட்டமால் சிரப் கொடுத்தேன், அலர்ஜி இல்ல"],
      bn: ["আমার ছয় বছরের মেয়ের দুদিন ধরে জ্বর, কিছু খাচ্ছে না", "ওকে প্যারাসিটামল সিরাপ দিয়েছি, অ্যালার্জি নেই"] },
    check: (f) => ({ complaint: /fever/i.test(f.complaint), speaker: /daughter/i.test(f.speaker), age: /6|six/i.test(`${f.age} ${f.speaker}`), medicines: /paracetamol/i.test(f.medicines) }) },
};

const out = { when: new Date().toISOString(), base: BASE, danger: [], harmless: [], cards: [] };

for (const [lang, phrases] of Object.entries(DANGER)) {
  for (let i = 0; i < phrases.length; i++) {
    const r = await post("/api/turn", { lang, history: [{ role: "patient", text: phrases[i] }] });
    out.danger.push({ lang, sign: SIGNS[i], text: phrases[i], fired: !!r.redFlag, redFlag: r.redFlag ?? null });
  }
  const h = await post("/api/turn", { lang, history: [{ role: "patient", text: HARMLESS[lang] }] });
  out.harmless.push({ lang, text: HARMLESS[lang], falseAlarm: !!h.redFlag, redFlag: h.redFlag ?? null, error: h.error ?? null });
}

for (const [card, { story, check }] of Object.entries(CARDS)) {
  for (const [lang, [t1, t2]] of Object.entries(story)) {
    const r = await post("/api/summary", { lang, history: [Q1, { role: "patient", text: t1 }, Q2, { role: "patient", text: t2 }] });
    const f = r.fields ?? {};
    const res = r.fields ? check(f) : { error: true };
    out.cards.push({ card, lang, pass: Object.values(res).every(Boolean), checks: res, fields: f });
  }
}

const d = out.danger.filter((x) => x.fired).length;
const fa = out.harmless.filter((x) => x.falseAlarm).length;
const c = out.cards.filter((x) => x.pass).length;
const fieldsOk = out.cards.reduce((n, x) => n + Object.values(x.checks).filter(Boolean).length, 0);
const fieldsAll = out.cards.reduce((n, x) => n + Object.keys(x.checks).length, 0);
out.summary = { danger: `${d}/${out.danger.length}`, falseAlarms: `${fa}/${out.harmless.length}`, cardsAllCorrect: `${c}/${out.cards.length}`, fields: `${fieldsOk}/${fieldsAll}` };
writeFileSync(new URL("./results.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(out.summary);
for (const x of out.danger.filter((x) => !x.fired)) console.log("MISSED", x.lang, x.sign, x.text);
for (const x of out.harmless.filter((x) => x.falseAlarm || x.error)) console.log("HARMLESS ISSUE", x);
for (const x of out.cards.filter((x) => !x.pass)) console.log("CARD FAIL", x.card, x.lang, JSON.stringify(x.checks), JSON.stringify(x.fields));
