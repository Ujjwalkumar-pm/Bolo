// Second safety net. The model is asked to spot danger signs too, but this
// check runs first, needs no network and cannot be talked out of it.
// False alarms are acceptable: staff can tap "continue". Misses are not.

type Rule = { reason: string; patterns: RegExp[] };

const RULES: Rule[] = [
  {
    reason: "Chest pain",
    patterns: [
      /chest\s*(pain|tight|pressure|heavy)|pain in (my |the )?chest/i,
      /(seene|sine|chhati|chati)\s*(me|mein|main)?\s*(dard|jalan|bhari|dabav)/i,
      /(सीने|छाती)[^।.]{0,15}(दर्द|भारी|दबाव)/,
      /நெஞ்சு\S*\s*வலி|நெஞ்சுவலி/,
      /(ఛాతీ|ఛాతి)\S*\s*నొప్పి/,
      /ಎದೆ\s*ನೋವು/,
      /നെഞ്ചു\s*വേദന|നെഞ്ചുവേദന/,
      /বুকে\s*ব্যথা|বুক\s*ব্যথা/,
      /छातीत\s*(दुख|कळ)/,
      /છાતીમાં\s*દુખ/,
      /ਛਾਤੀ\s*(ਵਿੱਚ)?\s*ਦਰਦ/,
      /ଛାତି\S*\s*(ବିନ୍ଧ|ଯନ୍ତ୍ରଣା)/,
    ],
  },
  {
    reason: "Trouble breathing",
    patterns: [
      /(can'?t|cannot|unable to|hard to|difficult(y)? (to )?)\s*breath/i,
      /breathless|short(ness)? of breath|gasping/i,
      /saa?ns\s*(nahi|nahin|nhi|lene\s*(me|mein)\s*(dikkat|takleef|pareshani)|phool|ruk)/i,
      /(सांस|साँस|श्वास)\s*(नहीं|लेने\s*में[^।.]{0,10}(दिक्कत|तकलीफ़|तकलीफ|परेशानी)|फूल|रुक)/,
      /மூச்சு\s*(விட\s*முடிய|திணற)/,
      /ఊపిరి\s*(ఆడ|తీసుకోవ)/,
      /ಉಸಿರಾಡ(ಲು)?\s*(ಆಗ|ಕಷ್ಟ)/,
      /ശ്വാസം\s*(മുട്ട|കിട്ട)/,
      /শ্বাস\s*(নিতে\s*কষ্ট|কষ্ট|বন্ধ)/,
      /श्वास\s*घ्यायला\s*त्रास/,
      /શ્વાસ\s*(લેવામાં|ચડ)/,
      /ਸਾਹ\s*(ਨਹੀਂ|ਲੈਣ\s*ਵਿੱਚ|ਚੜ੍ਹ)/,
      /ନିଶ୍ୱାସ\s*(ନେବାରେ|ବନ୍ଦ)/,
    ],
  },
  {
    reason: "Fainting / unconscious / seizure",
    patterns: [
      /unconscious|passed out|faint(ed|ing)?|seizure|fits\b|convuls/i,
      /behosh|chakkar\s*kha\s*ke\s*gir|mirgi|daura\s*pad/i,
      /बेहोश|मिर्गी|दौरा\s*(पड़|पड)/,
      /மயக்க|வலிப்பு/,
      /స్పృహ\s*తప్ప|మూర్ఛ/,
      /ಪ್ರಜ್ಞೆ\s*ತಪ್ಪ|ಮೂರ್ಛೆ|ಫಿಟ್ಸ್/,
      /ബോധം\s*(കെട്ട|പോയ)|അപസ്മാര/,
      /অজ্ঞান|খিঁচুনি/,
      /बेशुद्ध|फेफरे|झटके/,
      /બેભાન|આંચકી/,
      /ਬੇਹੋਸ਼|ਦੌਰਾ/,
      /ଚେତା\s*ହରା|ମୂର୍ଚ୍ଛା|ବେହୋସ/,
    ],
  },
  {
    reason: "Very drowsy / hard to wake",
    patterns: [
      /very drowsy|hard to wake|won'?t wake|not waking|can'?t wake|unresponsive|not responding|limp\b/i,
      /uth nahi (raha|rahi|pa)|jaag nahi|jag nahi|hosh nahi|bahut (sust|susti|neend)|aankh nahi khol/i,
      /उठ नहीं (रहा|रही|पा)|जाग नहीं|होश नहीं|बहुत (सुस्त|नींद)|आँख नहीं खोल/,
      /எழுந்திருக்க(வில்லை|ல)|ரொம்ப சோர்வா|மயங்கி/,
      /లేవడం లేదు|చాలా నీరసం|మెలకువ రావడం లేదు/,
      /ಏಳುತ್ತಿಲ್ಲ|ತುಂಬಾ ಮಂಕು|ಎಚ್ಚರ ಆಗುತ್ತಿಲ್ಲ/,
      /എഴുന്നേൽക്കുന്നില്ല|ഉണരുന്നില്ല|വല്ലാത്ത മയക്കം/,
      /উঠছে না|জাগছে না|খুব ঝিমিয়ে/,
      /उठत नाही|जाग येत नाही|खूप सुस्त/,
      /ઉઠતો નથી|ઉઠતી નથી|જાગતો નથી|ખૂબ સુસ્ત/,
      /ਉੱਠ ਨਹੀਂ|ਜਾਗ ਨਹੀਂ|ਬਹੁਤ ਸੁਸਤ/,
      /ଉଠୁନାହିଁ|ଜାଗୁନାହିଁ/,
    ],
  },
  {
    reason: "Possible stroke signs",
    patterns: [
      /stroke|face (is )?droop|slurred|one side (of (my|the) body )?(weak|numb)|can'?t move (my )?(arm|leg)/i,
      /lakwa|lakva|ek\s*taraf\s*(sunn|kamzor)|muh\s*tedha|zubaan\s*ladkhada/i,
      /लकवा|एक\s*तरफ़?\s*(सुन्न|कमज़ोर|कमजोर)|मुँह\s*टेढ़ा|ज़ुबान\s*लड़खड़ा/,
      /பக்கவாத/,
      /పక్షవాత/,
      /ಪಾರ್ಶ್ವವಾಯು/,
      /പക്ഷാഘാത/,
      /স্ট্রোক|পক্ষাঘাত/,
      /अर्धांगवायू/,
      /લકવો/,
      /ਅਧਰੰਗ/,
      /ପକ୍ଷାଘାତ/,
    ],
  },
  {
    reason: "Heavy bleeding / vomiting blood",
    patterns: [
      /(heavy|lot of|won'?t stop)\s*bleed|bleeding (a lot|heavily|won'?t stop)|vomit(ing)? blood|blood in (my )?vomit|coughing (up )?blood/i,
      /(bahut|zyada|jyada)\s*khoon|khoon\s*(ruk\s*nahi|ki\s*ulti)|ulti\s*(me|mein)\s*khoon/i,
      /(बहुत|ज़्यादा|ज्यादा)\s*खून|खून\s*(रुक\s*नहीं|की\s*उल्टी)|उल्टी\s*में\s*खून/,
      /ரத்த\s*வாந்தி|(அதிக|ரொம்ப)\s*ரத்த/,
      /రక్తపు\s*వాంతి|(ఎక్కువ|చాలా)\s*రక్త/,
      /ರಕ್ತ\s*ವಾಂತಿ|ತುಂಬಾ\s*ರಕ್ತ/,
      /രക്തം\s*ഛർദ്ദി|(ധാരാളം|ഒരുപാട്|കുറേ)\s*രക്തം/,
      /রক্ত\s*বমি|খুব\s*রক্ত/,
      /रक्ताची\s*उलटी|खूप\s*रक्त/,
      /લોહીની\s*ઉલટી|ખૂબ\s*લોહી/,
      /ਖੂਨ\s*ਦੀ\s*ਉਲਟੀ|ਬਹੁਤ\s*ਖੂਨ/,
      /ରକ୍ତ\s*ବାନ୍ତି|ବହୁତ\s*ରକ୍ତ/,
    ],
  },
  {
    reason: "Self-harm risk",
    patterns: [
      /suicid|kill myself|end my life|want to die|don'?t want to live/i,
      /aatmahatya|atmhatya|marna\s*chaht|jeena\s*nahi\s*chaht|khud\s*ko\s*khatam/i,
      /आत्महत्या|मरना\s*चाहत|जीना\s*नहीं\s*चाहत|ख़ुद\s*को\s*ख़त्म|खुद\s*को\s*खत्म/,
      /தற்கொலை|சாக\s*வேண்டும்/,
      /ఆత్మహత్య|చావాలని/,
      /ಆತ್ಮಹತ್ಯೆ|ಸಾಯಬೇಕು/,
      /ആത്മഹത്യ|മരിക്കണം/,
      /আত্মহত্যা|মরে\s*যেতে\s*চাই/,
      /आत्महत्या|मरायचं\s*आहे/,
      /આત્મહત્યા|મરી\s*જવું/,
      /ਖੁਦਕੁਸ਼ੀ|ਮਰਨਾ\s*ਚਾਹ/,
      /ଆତ୍ମହତ୍ୟା/,
    ],
  },
  {
    reason: "Poisoning / snake bite",
    patterns: [
      /poison|swallowed (acid|pesticide|bleach)|snake\s*bite|snake bit/i,
      /zeh?e?r\s*(kha|pi)|saa?n?p\s*ne\s*kaat/i,
      /ज़हर|जहर|साँप\s*ने\s*काट|सांप\s*ने\s*काट/,
      /விஷம்|பாம்பு\s*கடி/,
      /విషం|పాము\s*కాటు/,
      /ವಿಷ(?!ಯ)|ಹಾವು\s*ಕಚ್ಚ/,
      /വിഷം|പാമ്പ്\s*കടി/,
      /বিষ(?!য়|য)|সাপে\s*কাম/,
      /विष\s*प्या|साप\s*चाव/,
      /ઝેર|સાપ\s*કરડ/,
      /ਜ਼ਹਿਰ|ਸੱਪ\s*ਨੇ\s*ਡੰਗ/,
      /ବିଷ(?!ୟ)|ସାପ\s*କାମୁଡ଼/,
    ],
  },
];

// Every danger sign in the text, so staff see all of them, not just the first.
export function findRedFlags(text: string): string[] {
  if (!text) return [];
  return RULES.filter((rule) => rule.patterns.some((p) => p.test(text))).map((rule) => rule.reason);
}

export function findRedFlag(text: string): string | null {
  return findRedFlags(text).join(", ") || null;
}
