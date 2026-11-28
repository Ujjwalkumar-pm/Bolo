// Small local readers for short spoken answers. They run before (or instead of)
// the model, so common answers work even when the network is slow.

// "Bahut zyada" is an answer to "how bad, 1 to 5?". Turn common words into the
// number so the card gets a severity instead of asking again.
const SEVERITY_WORDS: [number, RegExp][] = [
  [5, /bahut\s*(zyada|jyada|tez|dard)|bardasht\s*nahi|sehan\s*nahi|unbearable|worst|very\s*(bad|severe|much)|extreme|बहुत\s*(ज़्यादा|ज्यादा|तेज़|तेज)|बर्दाश्त\s*नहीं|सहन\s*नहीं|খুব\s*বেশি|ખૂબ\s*વધારે|ਬਹੁਤ\s*ਜ਼ਿਆਦਾ|खूप\s*जास्त|ரொம்ப\s*அதிகம்|చాలా\s*ఎక్కువ|ತುಂಬಾ\s*ಜಾಸ್ತಿ|വളരെ\s*കൂടുതൽ|ବହୁତ\s*ବେଶି/i],
  [4, /\b(zyada|jyada|tez|severe|bad|a lot)\b|ज़्यादा|ज्यादा|तेज़|বেশি|વધારે|ਜ਼ਿਆਦਾ|जास्त|அதிகம்|ఎక్కువ|ಜಾಸ್ತಿ|കൂടുതൽ|ବେଶି/i],
  [3, /\b(theek\s*thaak|thik\s*thak|medium|moderate|beech|so so|bichh?)\b|ठीक[-\s]*ठाक|बीच|মাঝারি|મધ્યમ|ਦਰਮਿਆਨਾ|मध्यम|நடுத்தர|మధ్యస్థ|ಮಧ್ಯಮ|ഇടത്തരം|ମଧ୍ୟମ/i],
  [1, /bahut\s*(halka|kam)|very\s*(mild|little)|बहुत\s*(हल्का|कम)/i],
  [2, /\b(thoda|thodi|halka|halki|mild|little|kam)\b|थोड़ा|थोड़ी|हल्का|हल्की|অল্প|થોડું|ਥੋੜ੍ਹਾ|थोडं|கொஞ்சம்|కొంచెం|ಸ್ವಲ್ಪ|കുറച്ച്|ଟିକେ/i],
];

// Words that may sit around a rating without changing it.
const FILLER = /\b(hai|he|h|hain|sa|si|se|ji|bhi|dard|pain|it'?s|is|it|the|hota|hoti|ho\s*raha|ho\s*rahi|lag\s*raha|lagta|takleef)\b|है|हैं|सा|सी|जी|भी|दर्द|तकलीफ़|तकलीफ|हो रहा|हो रही|लग रहा/gi;

export function severityFromWords(text: string): number | null {
  const t = text.trim();
  if (/(^|\D)[1-5](\D|$)/.test(t)) return null; // they already gave a number
  // Check the strongest phrases first: "bahut zyada" must not read as plain "zyada".
  for (const [n, re] of SEVERITY_WORDS) {
    if (!re.test(t)) continue;
    // Only a pure rating counts. "Halka bukhar hai" is a new symptom, not "2 out of 5".
    const rest = t
      .replace(new RegExp(re.source, "gi"), " ")
      .replace(FILLER, " ")
      .replace(/[\s.,!?।]+/g, "");
    return rest ? null : n;
  }
  return null;
}

// "Is this right?" Read a short yes or no in any of our languages.
const NO = /\b(nahi|nahin|nhi|na|no|nope|galat|badal\w*|wrong|change)\b|नहीं|नही|गलत|ग़लत|बदल|இல்ல|தப்பு|மாற்ற|లేదు|కాదు|తప్పు|మార్చ|ಇಲ್ಲ|ತಪ್ಪು|ಬದಲ|ഇല്ല|അല്ല|തെറ്റ്|മാറ്റ|না|ভুল|বদল|नाही|चूक|ના|ખોટું|બદલ|ਨਹੀਂ|ਗਲਤ|ਬਦਲ|ନା|ଭୁଲ|ବଦଳ/i;
const YES = /\b(haan|haa|ha|hanji|ji|sahi|theek|thik|yes|yeah|yep|correct|right|ok|okay|ho|aama|sari)\b|हाँ|हां|हा|सही|ठीक|ஆமா|ஆமாம்|சரி|అవును|సరే|సరి|ಹೌದು|ಸರಿ|അതെ|ശരി|হ্যাঁ|হাঁ|ঠিক|हो|बरोबर|હા|બરાબર|ਹਾਂ|ਠੀਕ|ହଁ|ଠିକ/i;

export type YesNo = "yes" | "no" | "other";

export function yesNo(text: string): YesNo {
  const t = text.trim();
  if (!t) return "other";
  const words = t.split(/\s+/).length;
  if (NO.test(t)) return words <= 4 ? "no" : "other"; // a longer answer is the correction itself
  if (YES.test(t) && words <= 5) return "yes";
  return "other";
}
