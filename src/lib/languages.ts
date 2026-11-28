// Every patient-facing line, per language. Written the way people speak,
// not the way forms are written.

export type LangCode =
  | "hi" | "en" | "ta" | "te" | "kn" | "ml" | "bn" | "mr" | "gu" | "pa" | "od";

export type Strings = {
  tile: string; // spoken + shown on the language tile
  greet: string; // first thing the app says
  tap: string;
  listening: string;
  thinking: string;
  again: string; // hear the last question again
  type: string;
  send: string;
  notDx: string;
  showDoctor: string;
  redTitle: string;
  redBody: string;
  nudge: string;
  restart: string;
  done: string;
  privateNote: string; // spoken instead of a private question
  confirmQ: string; // asked after reading the summary back
  yes: string;
  change: string;
  whatChange: string;
  thanks: string; // after the patient confirms
  micBlocked: string;
  askAge: string; // asked by the app itself if the model forgot
  askSeverity: string; // same, for the 1-to-5 rating
  serviceDown: string; // the voice service is out (no credit, outage)
};

export type Language = {
  code: LangCode;
  sarvam: string; // BCP-47 code Sarvam expects
  name: string; // English name, for the doctor card
  native: string;
  s: Strings;
};

export const LANGUAGES: Language[] = [
  {
    code: "hi", sarvam: "hi-IN", name: "Hindi", native: "हिंदी",
    s: {
      tile: "हिंदी में बात करें",
      greet: "नमस्ते। मैं आपकी बात सुनने के लिए हूँ। आराम से बताइए, क्या तकलीफ़ है?",
      tap: "बटन दबाइए और बोलिए",
      listening: "सुन रही हूँ…",
      thinking: "एक पल…",
      again: "फिर से सुनाइए",
      type: "लिखकर बताइए",
      send: "भेजें",
      notDx: "यह डॉक्टर की मदद के लिए है, यह इलाज या जाँच नहीं है।",
      showDoctor: "यह स्क्रीन डॉक्टर को दिखाइए",
      redTitle: "अभी स्टाफ़ को बताइए",
      redBody: "आपकी बात ज़रूरी है। कृपया अभी पास के स्टाफ़ या डॉक्टर को बताइए। लाइन में इंतज़ार मत कीजिए।",
      nudge: "जब तैयार हों, नीचे गोल बटन दबाइए।",
      restart: "नए मरीज़ के लिए शुरू करें",
      done: "हो गया",
      privateNote: "यह सवाल निजी है, स्क्रीन पर लिखा है। चाहें तो लिखकर जवाब दें।",
      confirmQ: "क्या यह सही है?",
      yes: "हाँ, सही है",
      change: "बदलना है",
      whatChange: "ठीक है, क्या बदलना है? बताइए।",
      thanks: "धन्यवाद। अब यह स्क्रीन डॉक्टर को दिखाइए।",
      micBlocked: "माइक बंद है। ब्राउज़र में माइक की अनुमति दीजिए, या नीचे लिखकर बताइए।",
      askAge: "एक आख़िरी बात, उम्र कितनी है?",
      askSeverity: "तकलीफ़ कितनी है, 1 से 5 में बताइए? 1 मतलब थोड़ी, 5 मतलब बहुत ज़्यादा।",
      serviceDown: "बोलू अभी नहीं चल रहा। कृपया काउंटर पर स्टाफ़ को अपनी तकलीफ़ बताइए।",
    },
  },
  {
    code: "en", sarvam: "en-IN", name: "English", native: "English",
    s: {
      tile: "Talk in English",
      greet: "Hello. I'm here to listen. Take your time — what's troubling you today?",
      tap: "Tap and speak",
      listening: "Listening…",
      thinking: "One moment…",
      again: "Hear that again",
      type: "Type instead",
      send: "Send",
      notDx: "This helps your doctor. It is not a diagnosis.",
      showDoctor: "Show this screen to the doctor",
      redTitle: "Tell the staff right now",
      redBody: "What you said is important. Please tell the nearest staff member or doctor now. Don't wait in the queue.",
      nudge: "Whenever you're ready, tap the round button.",
      restart: "Start for the next patient",
      done: "Done",
      privateNote: "This one is private, so it is only on the screen. You can type your answer if you prefer.",
      confirmQ: "Is this right?",
      yes: "Yes, that's right",
      change: "Change something",
      whatChange: "Okay, what should I change? Please tell me.",
      thanks: "Thank you. Please show this screen to the doctor.",
      micBlocked: "The microphone is blocked. Allow it in your browser settings, or type below.",
      askAge: "One last thing, how old is the patient?",
      askSeverity: "How bad is it, from 1 to 5? 1 is a little, 5 is very bad.",
      serviceDown: "Boloo isn't working right now. Please tell the staff at the counter about your problem.",
    },
  },
  {
    code: "ta", sarvam: "ta-IN", name: "Tamil", native: "தமிழ்",
    s: {
      tile: "தமிழில் பேசுங்கள்",
      greet: "வணக்கம். உங்கள் பேச்சைக் கேட்க நான் இருக்கிறேன். நிதானமாகச் சொல்லுங்கள், என்ன பிரச்சனை?",
      tap: "பட்டனை அழுத்திப் பேசுங்கள்",
      listening: "கேட்கிறேன்…",
      thinking: "ஒரு நிமிடம்…",
      again: "மீண்டும் கேட்க",
      type: "டைப் செய்யுங்கள்",
      send: "அனுப்பு",
      notDx: "இது உங்கள் மருத்துவருக்கு உதவும். இது நோயறிதல் அல்ல.",
      showDoctor: "இந்தத் திரையை மருத்துவரிடம் காட்டுங்கள்",
      redTitle: "உடனே ஊழியரிடம் சொல்லுங்கள்",
      redBody: "நீங்கள் சொன்னது முக்கியம். அருகிலுள்ள ஊழியர் அல்லது மருத்துவரிடம் இப்போதே சொல்லுங்கள். வரிசையில் காத்திருக்க வேண்டாம்.",
      nudge: "தயாரானதும், கீழே உள்ள வட்டப் பட்டனை அழுத்துங்கள்.",
      restart: "அடுத்த நோயாளிக்குத் தொடங்கு",
      done: "முடிந்தது",
      privateNote: "இது தனிப்பட்ட கேள்வி, திரையில் உள்ளது. விரும்பினால் டைப் செய்து பதில் சொல்லலாம்.",
      confirmQ: "இது சரியா?",
      yes: "ஆமாம், சரி",
      change: "மாற்ற வேண்டும்",
      whatChange: "சரி, எதை மாற்ற வேண்டும்? சொல்லுங்கள்.",
      thanks: "நன்றி. இந்தத் திரையை டாக்டரிடம் காட்டுங்கள்.",
      micBlocked: "மைக் தடுக்கப்பட்டுள்ளது. பிரவுசரில் அனுமதி கொடுங்கள், அல்லது கீழே டைப் செய்யுங்கள்.",
      askAge: "கடைசியாக ஒன்று, வயது என்ன?",
      askSeverity: "எவ்வளவு கஷ்டமா இருக்கு, 1 முதல் 5 வரை சொல்லுங்கள்? 1 என்றால் கொஞ்சம், 5 என்றால் ரொம்ப அதிகம்.",
      serviceDown: "Boloo இப்போது வேலை செய்யவில்லை. தயவுசெய்து கவுண்டரில் உள்ள ஊழியரிடம் உங்கள் பிரச்சனையைச் சொல்லுங்கள்.",
    },
  },
  {
    code: "te", sarvam: "te-IN", name: "Telugu", native: "తెలుగు",
    s: {
      tile: "తెలుగులో మాట్లాడండి",
      greet: "నమస్కారం. మీ మాట వినడానికి నేను ఉన్నాను. నెమ్మదిగా చెప్పండి, ఏం ఇబ్బంది?",
      tap: "బటన్ నొక్కి మాట్లాడండి",
      listening: "వింటున్నాను…",
      thinking: "ఒక్క క్షణం…",
      again: "మళ్ళీ వినండి",
      type: "టైప్ చేయండి",
      send: "పంపు",
      notDx: "ఇది మీ డాక్టర్‌కు సహాయం కోసం. ఇది రోగ నిర్ధారణ కాదు.",
      showDoctor: "ఈ స్క్రీన్‌ను డాక్టర్‌కు చూపించండి",
      redTitle: "వెంటనే సిబ్బందికి చెప్పండి",
      redBody: "మీరు చెప్పింది ముఖ్యం. దగ్గర్లోని సిబ్బందికి లేదా డాక్టర్‌కు ఇప్పుడే చెప్పండి. లైన్‌లో వేచి ఉండకండి.",
      nudge: "సిద్ధమైనప్పుడు, కింద ఉన్న గుండ్రటి బటన్ నొక్కండి.",
      restart: "తదుపరి రోగికి ప్రారంభించండి",
      done: "అయిపోయింది",
      privateNote: "ఇది వ్యక్తిగత ప్రశ్న, స్క్రీన్‌పై ఉంది. కావాలంటే టైప్ చేసి జవాబు ఇవ్వండి.",
      confirmQ: "ఇది సరైనదేనా?",
      yes: "అవును, సరైనదే",
      change: "మార్చాలి",
      whatChange: "సరే, ఏమి మార్చాలి? చెప్పండి.",
      thanks: "ధన్యవాదాలు. ఈ స్క్రీన్‌ను డాక్టర్‌కు చూపించండి.",
      micBlocked: "మైక్ బ్లాక్ అయింది. బ్రౌజర్‌లో అనుమతి ఇవ్వండి, లేదా కింద టైప్ చేయండి.",
      askAge: "చివరిగా ఒక్కటి, వయస్సు ఎంత?",
      askSeverity: "ఎంత ఇబ్బందిగా ఉంది, 1 నుంచి 5 లో చెప్పండి? 1 అంటే కొంచెం, 5 అంటే చాలా ఎక్కువ.",
      serviceDown: "Boloo ఇప్పుడు పనిచేయడం లేదు. దయచేసి కౌంటర్ వద్ద సిబ్బందికి మీ సమస్య చెప్పండి.",
    },
  },
  {
    code: "kn", sarvam: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ",
    s: {
      tile: "ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ",
      greet: "ನಮಸ್ಕಾರ. ನಿಮ್ಮ ಮಾತು ಕೇಳಲು ನಾನಿದ್ದೇನೆ. ನಿಧಾನವಾಗಿ ಹೇಳಿ, ಏನು ತೊಂದರೆ?",
      tap: "ಬಟನ್ ಒತ್ತಿ ಮಾತನಾಡಿ",
      listening: "ಕೇಳುತ್ತಿದ್ದೇನೆ…",
      thinking: "ಒಂದು ಕ್ಷಣ…",
      again: "ಮತ್ತೆ ಕೇಳಿ",
      type: "ಟೈಪ್ ಮಾಡಿ",
      send: "ಕಳುಹಿಸಿ",
      notDx: "ಇದು ನಿಮ್ಮ ವೈದ್ಯರಿಗೆ ಸಹಾಯಕ್ಕಾಗಿ. ಇದು ರೋಗನಿರ್ಣಯವಲ್ಲ.",
      showDoctor: "ಈ ಪರದೆಯನ್ನು ವೈದ್ಯರಿಗೆ ತೋರಿಸಿ",
      redTitle: "ಈಗಲೇ ಸಿಬ್ಬಂದಿಗೆ ತಿಳಿಸಿ",
      redBody: "ನೀವು ಹೇಳಿದ್ದು ಮುಖ್ಯ. ಹತ್ತಿರದ ಸಿಬ್ಬಂದಿ ಅಥವಾ ವೈದ್ಯರಿಗೆ ಈಗಲೇ ತಿಳಿಸಿ. ಸಾಲಿನಲ್ಲಿ ಕಾಯಬೇಡಿ.",
      nudge: "ಸಿದ್ಧರಾದಾಗ, ಕೆಳಗಿನ ವೃತ್ತದ ಬಟನ್ ಒತ್ತಿ.",
      restart: "ಮುಂದಿನ ರೋಗಿಗೆ ಪ್ರಾರಂಭಿಸಿ",
      done: "ಆಯಿತು",
      privateNote: "ಇದು ಖಾಸಗಿ ಪ್ರಶ್ನೆ, ಪರದೆಯ ಮೇಲೆ ಇದೆ. ಬೇಕಾದರೆ ಟೈಪ್ ಮಾಡಿ ಉತ್ತರಿಸಿ.",
      confirmQ: "ಇದು ಸರಿಯೇ?",
      yes: "ಹೌದು, ಸರಿ",
      change: "ಬದಲಾಯಿಸಬೇಕು",
      whatChange: "ಸರಿ, ಏನು ಬದಲಾಯಿಸಬೇಕು? ಹೇಳಿ.",
      thanks: "ಧನ್ಯವಾದಗಳು. ಈ ಸ್ಕ್ರೀನ್ ಅನ್ನು ಡಾಕ್ಟರ್‌ಗೆ ತೋರಿಸಿ.",
      micBlocked: "ಮೈಕ್ ಬ್ಲಾಕ್ ಆಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿ ಕೊಡಿ, ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
      askAge: "ಕೊನೆಯದಾಗಿ ಒಂದು, ವಯಸ್ಸು ಎಷ್ಟು?",
      askSeverity: "ಎಷ್ಟು ತೊಂದರೆ ಇದೆ, 1 ರಿಂದ 5 ರಲ್ಲಿ ಹೇಳಿ? 1 ಅಂದರೆ ಸ್ವಲ್ಪ, 5 ಅಂದರೆ ತುಂಬಾ ಜಾಸ್ತಿ.",
      serviceDown: "Boloo ಈಗ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೌಂಟರ್‌ನಲ್ಲಿರುವ ಸಿಬ್ಬಂದಿಗೆ ನಿಮ್ಮ ತೊಂದರೆ ಹೇಳಿ.",
    },
  },
  {
    code: "ml", sarvam: "ml-IN", name: "Malayalam", native: "മലയാളം",
    s: {
      tile: "മലയാളത്തിൽ സംസാരിക്കൂ",
      greet: "നമസ്കാരം. നിങ്ങൾ പറയുന്നത് കേൾക്കാൻ ഞാനുണ്ട്. പതുക്കെ പറഞ്ഞോളൂ, എന്താണ് ബുദ്ധിമുട്ട്?",
      tap: "ബട്ടൺ അമർത്തി സംസാരിക്കൂ",
      listening: "കേൾക്കുന്നു…",
      thinking: "ഒരു നിമിഷം…",
      again: "വീണ്ടും കേൾക്കൂ",
      type: "ടൈപ്പ് ചെയ്യൂ",
      send: "അയയ്ക്കൂ",
      notDx: "ഇത് നിങ്ങളുടെ ഡോക്ടറെ സഹായിക്കാനാണ്. ഇതൊരു രോഗനിർണയമല്ല.",
      showDoctor: "ഈ സ്ക്രീൻ ഡോക്ടറെ കാണിക്കൂ",
      redTitle: "ഇപ്പോൾ തന്നെ സ്റ്റാഫിനോട് പറയൂ",
      redBody: "നിങ്ങൾ പറഞ്ഞത് പ്രധാനമാണ്. അടുത്തുള്ള സ്റ്റാഫിനോടോ ഡോക്ടറോടോ ഇപ്പോൾ തന്നെ പറയൂ. ക്യൂവിൽ കാത്തുനിൽക്കേണ്ട.",
      nudge: "തയ്യാറാകുമ്പോൾ, താഴെയുള്ള വട്ടത്തിലുള്ള ബട്ടൺ അമർത്തൂ.",
      restart: "അടുത്ത രോഗിക്കായി തുടങ്ങൂ",
      done: "കഴിഞ്ഞു",
      privateNote: "ഇതൊരു സ്വകാര്യ ചോദ്യമാണ്, സ്ക്രീനിൽ ഉണ്ട്. വേണമെങ്കിൽ ടൈപ്പ് ചെയ്ത് മറുപടി നൽകാം.",
      confirmQ: "ഇത് ശരിയാണോ?",
      yes: "അതെ, ശരിയാണ്",
      change: "മാറ്റണം",
      whatChange: "ശരി, എന്താണ് മാറ്റേണ്ടത്? പറയൂ.",
      thanks: "നന്ദി. ഈ സ്ക്രീൻ ഡോക്ടറെ കാണിക്കൂ.",
      micBlocked: "മൈക്ക് ബ്ലോക്ക് ആണ്. ബ്രൗസറിൽ അനുമതി നൽകൂ, അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യൂ.",
      askAge: "അവസാനമായി ഒന്ന്, പ്രായം എത്രയാണ്?",
      askSeverity: "എത്ര ബുദ്ധിമുട്ടുണ്ട്, 1 മുതൽ 5 വരെ പറയൂ? 1 എന്നാൽ കുറച്ച്, 5 എന്നാൽ വളരെ കൂടുതൽ.",
      serviceDown: "Boloo ഇപ്പോൾ പ്രവർത്തിക്കുന്നില്ല. ദയവായി കൗണ്ടറിലെ ജീവനക്കാരോട് നിങ്ങളുടെ പ്രശ്നം പറയൂ.",
    },
  },
  {
    code: "bn", sarvam: "bn-IN", name: "Bengali", native: "বাংলা",
    s: {
      tile: "বাংলায় কথা বলুন",
      greet: "নমস্কার। আমি আপনার কথা শুনতে আছি। ধীরে ধীরে বলুন, কী অসুবিধা হচ্ছে?",
      tap: "বোতাম টিপে বলুন",
      listening: "শুনছি…",
      thinking: "এক মুহূর্ত…",
      again: "আবার শুনুন",
      type: "লিখে জানান",
      send: "পাঠান",
      notDx: "এটা আপনার ডাক্তারকে সাহায্য করার জন্য। এটা রোগনির্ণয় নয়।",
      showDoctor: "এই স্ক্রিনটা ডাক্তারকে দেখান",
      redTitle: "এখনই স্টাফকে জানান",
      redBody: "আপনার কথাটা জরুরি। কাছের স্টাফ বা ডাক্তারকে এখনই জানান। লাইনে অপেক্ষা করবেন না।",
      nudge: "তৈরি হলে নিচের গোল বোতামটা টিপুন।",
      restart: "পরের রোগীর জন্য শুরু করুন",
      done: "হয়ে গেছে",
      privateNote: "এটা ব্যক্তিগত প্রশ্ন, স্ক্রিনে লেখা আছে। চাইলে লিখে উত্তর দিন।",
      confirmQ: "এটা কি ঠিক আছে?",
      yes: "হ্যাঁ, ঠিক আছে",
      change: "বদলাতে হবে",
      whatChange: "আচ্ছা, কী বদলাতে হবে? বলুন।",
      thanks: "ধন্যবাদ। এই স্ক্রিনটা ডাক্তারকে দেখান।",
      micBlocked: "মাইক বন্ধ আছে। ব্রাউজারে অনুমতি দিন, বা নিচে লিখে জানান।",
      askAge: "শেষ একটা কথা, বয়স কত?",
      askSeverity: "কষ্ট কতটা, ১ থেকে ৫-এর মধ্যে বলুন? 1 মানে অল্প, 5 মানে খুব বেশি।",
      serviceDown: "Boloo এখন কাজ করছে না। দয়া করে কাউন্টারে কর্মীদের আপনার সমস্যা বলুন।",
    },
  },
  {
    code: "mr", sarvam: "mr-IN", name: "Marathi", native: "मराठी",
    s: {
      tile: "मराठीत बोला",
      greet: "नमस्कार. मी तुमचं ऐकायला इथे आहे. सावकाश सांगा, काय त्रास होतोय?",
      tap: "बटण दाबा आणि बोला",
      listening: "ऐकतेय…",
      thinking: "एक क्षण…",
      again: "पुन्हा ऐका",
      type: "लिहून सांगा",
      send: "पाठवा",
      notDx: "हे तुमच्या डॉक्टरांच्या मदतीसाठी आहे. हे निदान नाही.",
      showDoctor: "ही स्क्रीन डॉक्टरांना दाखवा",
      redTitle: "आत्ताच स्टाफला सांगा",
      redBody: "तुम्ही सांगितलेलं महत्त्वाचं आहे. जवळच्या स्टाफला किंवा डॉक्टरांना आत्ताच सांगा. रांगेत थांबू नका.",
      nudge: "तयार झालात की खालचं गोल बटण दाबा.",
      restart: "पुढच्या रुग्णासाठी सुरू करा",
      done: "झालं",
      privateNote: "हा खाजगी प्रश्न आहे, स्क्रीनवर लिहिला आहे. हवं तर लिहून उत्तर द्या.",
      confirmQ: "हे बरोबर आहे का?",
      yes: "हो, बरोबर आहे",
      change: "बदलायचं आहे",
      whatChange: "ठीक आहे, काय बदलायचं? सांगा.",
      thanks: "धन्यवाद. ही स्क्रीन डॉक्टरांना दाखवा.",
      micBlocked: "माइक बंद आहे. ब्राउझरमध्ये परवानगी द्या, किंवा खाली लिहून सांगा.",
      askAge: "शेवटचं एक, वय किती आहे?",
      askSeverity: "त्रास किती आहे, 1 ते 5 मध्ये सांगा? 1 म्हणजे थोडा, 5 म्हणजे खूप जास्त.",
      serviceDown: "Boloo सध्या चालत नाही. कृपया काउंटरवरील कर्मचाऱ्यांना तुमचा त्रास सांगा.",
    },
  },
  {
    code: "gu", sarvam: "gu-IN", name: "Gujarati", native: "ગુજરાતી",
    s: {
      tile: "ગુજરાતીમાં વાત કરો",
      greet: "નમસ્તે. હું તમારી વાત સાંભળવા માટે છું. શાંતિથી કહો, શું તકલીફ છે?",
      tap: "બટન દબાવીને બોલો",
      listening: "સાંભળું છું…",
      thinking: "એક ક્ષણ…",
      again: "ફરી સાંભળો",
      type: "લખીને કહો",
      send: "મોકલો",
      notDx: "આ તમારા ડૉક્ટરની મદદ માટે છે. આ નિદાન નથી.",
      showDoctor: "આ સ્ક્રીન ડૉક્ટરને બતાવો",
      redTitle: "હમણાં જ સ્ટાફને કહો",
      redBody: "તમે કહ્યું તે મહત્વનું છે. નજીકના સ્ટાફ અથવા ડૉક્ટરને હમણાં જ કહો. લાઇનમાં રાહ ન જુઓ.",
      nudge: "તૈયાર હો ત્યારે નીચેનું ગોળ બટન દબાવો.",
      restart: "આગળના દર્દી માટે શરૂ કરો",
      done: "થઈ ગયું",
      privateNote: "આ ખાનગી પ્રશ્ન છે, સ્ક્રીન પર લખેલો છે. ઇચ્છો તો લખીને જવાબ આપો.",
      confirmQ: "શું આ બરાબર છે?",
      yes: "હા, બરાબર છે",
      change: "બદલવું છે",
      whatChange: "સારું, શું બદલવું છે? કહો.",
      thanks: "આભાર. આ સ્ક્રીન ડૉક્ટરને બતાવો.",
      micBlocked: "માઇક બંધ છે. બ્રાઉઝરમાં પરવાનગી આપો, અથવા નીચે લખીને જણાવો.",
      askAge: "છેલ્લી એક વાત, ઉંમર કેટલી છે?",
      askSeverity: "તકલીફ કેટલી છે, 1 થી 5 માં કહો? 1 એટલે થોડી, 5 એટલે ખૂબ વધારે.",
      serviceDown: "Boloo હમણાં ચાલતું નથી. કૃપા કરીને કાઉન્ટર પર સ્ટાફને તમારી તકલીફ કહો.",
    },
  },
  {
    code: "pa", sarvam: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ",
    s: {
      tile: "ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰੋ",
      greet: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ। ਮੈਂ ਤੁਹਾਡੀ ਗੱਲ ਸੁਣਨ ਲਈ ਹਾਂ। ਆਰਾਮ ਨਾਲ ਦੱਸੋ, ਕੀ ਤਕਲੀਫ਼ ਹੈ?",
      tap: "ਬਟਨ ਦਬਾਓ ਤੇ ਬੋਲੋ",
      listening: "ਸੁਣ ਰਹੀ ਹਾਂ…",
      thinking: "ਇੱਕ ਪਲ…",
      again: "ਫਿਰ ਸੁਣੋ",
      type: "ਲਿਖ ਕੇ ਦੱਸੋ",
      send: "ਭੇਜੋ",
      notDx: "ਇਹ ਤੁਹਾਡੇ ਡਾਕਟਰ ਦੀ ਮਦਦ ਲਈ ਹੈ। ਇਹ ਇਲਾਜ ਜਾਂ ਜਾਂਚ ਨਹੀਂ ਹੈ।",
      showDoctor: "ਇਹ ਸਕ੍ਰੀਨ ਡਾਕਟਰ ਨੂੰ ਦਿਖਾਓ",
      redTitle: "ਹੁਣੇ ਸਟਾਫ਼ ਨੂੰ ਦੱਸੋ",
      redBody: "ਤੁਹਾਡੀ ਗੱਲ ਜ਼ਰੂਰੀ ਹੈ। ਨੇੜੇ ਦੇ ਸਟਾਫ਼ ਜਾਂ ਡਾਕਟਰ ਨੂੰ ਹੁਣੇ ਦੱਸੋ। ਲਾਈਨ ਵਿੱਚ ਉਡੀਕ ਨਾ ਕਰੋ।",
      nudge: "ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ, ਹੇਠਾਂ ਗੋਲ ਬਟਨ ਦਬਾਓ।",
      restart: "ਅਗਲੇ ਮਰੀਜ਼ ਲਈ ਸ਼ੁਰੂ ਕਰੋ",
      done: "ਹੋ ਗਿਆ",
      privateNote: "ਇਹ ਨਿੱਜੀ ਸਵਾਲ ਹੈ, ਸਕ੍ਰੀਨ 'ਤੇ ਲਿਖਿਆ ਹੈ। ਚਾਹੋ ਤਾਂ ਲਿਖ ਕੇ ਜਵਾਬ ਦਿਓ।",
      confirmQ: "ਕੀ ਇਹ ਠੀਕ ਹੈ?",
      yes: "ਹਾਂ, ਠੀਕ ਹੈ",
      change: "ਬਦਲਣਾ ਹੈ",
      whatChange: "ਠੀਕ ਹੈ, ਕੀ ਬਦਲਣਾ ਹੈ? ਦੱਸੋ।",
      thanks: "ਧੰਨਵਾਦ। ਇਹ ਸਕ੍ਰੀਨ ਡਾਕਟਰ ਨੂੰ ਦਿਖਾਓ।",
      micBlocked: "ਮਾਈਕ ਬੰਦ ਹੈ। ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ, ਜਾਂ ਹੇਠਾਂ ਲਿਖ ਕੇ ਦੱਸੋ।",
      askAge: "ਆਖ਼ਰੀ ਗੱਲ, ਉਮਰ ਕਿੰਨੀ ਹੈ?",
      askSeverity: "ਤਕਲੀਫ਼ ਕਿੰਨੀ ਹੈ, 1 ਤੋਂ 5 ਵਿੱਚ ਦੱਸੋ? 1 ਮਤਲਬ ਥੋੜ੍ਹੀ, 5 ਮਤਲਬ ਬਹੁਤ ਜ਼ਿਆਦਾ।",
      serviceDown: "Boloo ਹੁਣ ਕੰਮ ਨਹੀਂ ਕਰ ਰਿਹਾ। ਕਿਰਪਾ ਕਰਕੇ ਕਾਊਂਟਰ 'ਤੇ ਸਟਾਫ਼ ਨੂੰ ਆਪਣੀ ਤਕਲੀਫ਼ ਦੱਸੋ।",
    },
  },
  {
    code: "od", sarvam: "od-IN", name: "Odia", native: "ଓଡ଼ିଆ",
    s: {
      tile: "ଓଡ଼ିଆରେ କଥା ହୁଅନ୍ତୁ",
      greet: "ନମସ୍କାର। ମୁଁ ଆପଣଙ୍କ କଥା ଶୁଣିବାକୁ ଅଛି। ଧୀରେ ଧୀରେ କୁହନ୍ତୁ, କ'ଣ ଅସୁବିଧା?",
      tap: "ବଟନ୍ ଦବାଇ କୁହନ୍ତୁ",
      listening: "ଶୁଣୁଛି…",
      thinking: "ଗୋଟେ ମୁହୂର୍ତ୍ତ…",
      again: "ପୁଣି ଶୁଣନ୍ତୁ",
      type: "ଲେଖି କୁହନ୍ତୁ",
      send: "ପଠାନ୍ତୁ",
      notDx: "ଏହା ଆପଣଙ୍କ ଡାକ୍ତରଙ୍କୁ ସାହାଯ୍ୟ ପାଇଁ। ଏହା ରୋଗ ନିର୍ଣ୍ଣୟ ନୁହେଁ।",
      showDoctor: "ଏହି ସ୍କ୍ରିନ୍ ଡାକ୍ତରଙ୍କୁ ଦେଖାନ୍ତୁ",
      redTitle: "ଏବେ ହିଁ ଷ୍ଟାଫଙ୍କୁ କୁହନ୍ତୁ",
      redBody: "ଆପଣ କହିଥିବା କଥା ଜରୁରୀ। ପାଖରେ ଥିବା ଷ୍ଟାଫ କିମ୍ବା ଡାକ୍ତରଙ୍କୁ ଏବେ ହିଁ କୁହନ୍ତୁ। ଧାଡ଼ିରେ ଅପେକ୍ଷା କରନ୍ତୁ ନାହିଁ।",
      nudge: "ପ୍ରସ୍ତୁତ ହେଲେ, ତଳେ ଥିବା ଗୋଲ ବଟନ୍ ଦବାନ୍ତୁ।",
      restart: "ପରବର୍ତ୍ତୀ ରୋଗୀ ପାଇଁ ଆରମ୍ଭ କରନ୍ତୁ",
      done: "ହୋଇଗଲା",
      privateNote: "ଏହା ଏକ ବ୍ୟକ୍ତିଗତ ପ୍ରଶ୍ନ, ସ୍କ୍ରିନରେ ଲେଖା ଅଛି। ଚାହିଁଲେ ଲେଖି ଉତ୍ତର ଦିଅନ୍ତୁ।",
      confirmQ: "ଏହା ଠିକ୍ କି?",
      yes: "ହଁ, ଠିକ୍ ଅଛି",
      change: "ବଦଳାଇବାକୁ ଅଛି",
      whatChange: "ଠିକ୍ ଅଛି, କଣ ବଦଳାଇବା? କୁହନ୍ତୁ।",
      thanks: "ଧନ୍ୟବାଦ। ଏହି ସ୍କ୍ରିନ୍ ଡାକ୍ତରଙ୍କୁ ଦେଖାନ୍ତୁ।",
      micBlocked: "ମାଇକ୍ ବନ୍ଦ ଅଛି। ବ୍ରାଉଜରରେ ଅନୁମତି ଦିଅନ୍ତୁ, କିମ୍ବା ତଳେ ଲେଖି ଜଣାନ୍ତୁ।",
      askAge: "ଶେଷରେ ଗୋଟିଏ କଥା, ବୟସ କେତେ?",
      askSeverity: "କଷ୍ଟ କେତେ, 1 ରୁ 5 ମଧ୍ୟରେ କୁହନ୍ତୁ? 1 ମାନେ ଟିକେ, 5 ମାନେ ବହୁତ ବେଶି।",
      serviceDown: "Boloo ଏବେ କାମ କରୁନାହିଁ। ଦୟାକରି କାଉଣ୍ଟରରେ ଥିବା କର୍ମଚାରୀଙ୍କୁ ଆପଣଙ୍କ ସମସ୍ୟା କୁହନ୍ତୁ।",
    },
  },
];

export function getLanguage(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

// Sarvam returns codes like "ta-IN" when it detects the spoken language.
export function fromDetected(code: string | null | undefined): Language | null {
  if (!code) return null;
  const c = code.toLowerCase();
  return (
    LANGUAGES.find((l) => l.sarvam.toLowerCase() === c) ??
    LANGUAGES.find((l) => c.startsWith(l.code + "-") || c === l.code) ??
    (c.startsWith("or") ? LANGUAGES.find((l) => l.code === "od") ?? null : null)
  );
}

// Each language's own script, so we can tell if a reply came back in Roman letters.
const SCRIPTS: Record<LangCode, RegExp> = {
  hi: /[\u0900-\u097F]/, mr: /[\u0900-\u097F]/, ta: /[\u0B80-\u0BFF]/, te: /[\u0C00-\u0C7F]/,
  kn: /[\u0C80-\u0CFF]/, ml: /[\u0D00-\u0D7F]/, bn: /[\u0980-\u09FF]/, gu: /[\u0A80-\u0AFF]/,
  pa: /[\u0A00-\u0A7F]/, od: /[\u0B00-\u0B7F]/, en: /^[^\u0900-\u0D7F]*$/,
};
export function inOwnScript(code: LangCode, text: string): boolean {
  return SCRIPTS[code].test(text);
}
