<p align="center"><img src="docs/images/banner.png" alt="Boloo · बोलो: tell the doctor first, in your own language" width="100%"></p>

<p align="center">
  <a href="https://boloo.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/live-boloo.vercel.app-115e59"></a>
  <a href="https://youtu.be/2PnThVETbzo"><img alt="Demo video" src="https://img.shields.io/badge/demo%20video-2%3A58-b91c1c"></a>
  <a href="https://github.com/Ujjwalkumar-pm/Bolo/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Ujjwalkumar-pm/Bolo/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="11 Indian languages" src="https://img.shields.io/badge/languages-11%20Indian-0f3f3c">
  <img alt="Runs with docker compose" src="https://img.shields.io/badge/run-docker%20compose%20up-334155">
</p>

# Boloo · बोलो

**Tell the doctor first, in your own language.**

Boloo is a voice-first symptom intake for Indian government clinics (PHCs and CHCs). While a patient waits in the OPD queue, they scan a QR code, tap one button and **speak** in any of 11 Indian languages. Boloo asks five or six short questions out loud, one at a time, reads a summary back and asks *"Sahi hai?"*. The doctor then gets a clear English card: complaint, since when, how bad, other symptoms, medicines, allergies and age. If the patient mentions a danger sign, Boloo stops at once and sends them to the staff.

- **Live:** https://boloo.vercel.app
- **Demo video (2:58):** https://youtu.be/2PnThVETbzo
- **Theme:** Healthcare access · Scaler × Wispr Flow hackathon *India Runs on Voice*, Round 2
- **Built by voice:** I dictated the product brief, prompts and fixes with [Wispr Flow](https://wisprflow.ai), and AI coding tools (Claude) built the app from them. Doctors can also dictate card notes with Wispr Flow on the doctor's view. Patients' speech is understood by Sarvam.

## See it in action

<table>
<tr>
<td width="34%" align="center"><img src="docs/images/demo.gif" alt="A real run: the patient speaks Hindi, Boloo asks a follow-up, and the doctor's English card appears" width="280"><br><sub>A real run on the live app: speak → a follow-up question → the doctor's card</sub></td>
<td width="66%" align="center"><a href="https://youtu.be/2PnThVETbzo"><img src="docs/images/video-thumbnail.jpg" alt="Watch the 2:58 demo video" width="100%"></a><br><sub>▶ Watch the 2:58 demo: five patients, three languages, a family member and a danger sign</sub></td>
</tr>
</table>

## The problem

A doctor at a busy PHC sees 50 to 100 OPD patients a day, about two minutes each, often in the doctor's language rather than the patient's. An elderly mother or a daily-wage worker who can't read the form on the wall struggles to explain how long the fever has lasted, which tablet they took last night, or that penicillin gives them a rash. Those details get lost. Patients already wait an hour in the queue, and Boloo makes use of that hour.

## Run it (one command)

```bash
docker compose up --build
```

Open **http://localhost:3000**. The app starts **without any keys** and shows "Voice key not set". To turn voice on:

```bash
cp .env.example .env        # put your Sarvam key in .env
docker compose up --build
```

| Variable | Needed for | Where to get it |
|---|---|---|
| `SARVAM_API_KEY` | listening, speaking, the questions and the card | https://dashboard.sarvam.ai |

Without Docker: `npm install --legacy-peer-deps`, put the key in `.env.local`, then `npm run dev`. Run the tests with `npm test`.

## The voice flow

<p align="center"><img src="docs/images/how-it-works@2x.png" alt="Four steps: speak, answer, confirm, hand over" width="100%"></p>

1. **Speak first.** One big button. The patient just talks, and Boloo detects the language (Hindi, English, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia; code-mixed speech is fine). There's also a language list for anyone who prefers it.
2. **Short spoken questions.** A warm voice asks one thing at a time and repeats back what it heard. It skips anything already said, and fits the follow-ups to the complaint (cough → phlegm and breathing; child → drinking and urine). Recording stops by itself when the patient goes quiet.
3. **Pain on a face scale.** "1 to 5" comes with five faces to tap. Spoken answers like *"bahut zyada"* count as a rating.
4. **Read back and confirm by voice.** The summary is spoken in the patient's language, then *"Kya yeh sahi hai?"*. The patient says *"haan"* or *"nahi"*, or speaks the correction (*"do din nahi, chaar din se"*), and Boloo updates the card.
5. **Doctor card.** English, with the patient's own words quoted. It can be shared on WhatsApp, opened by the doctor from a QR code, or printed. Clinic-tablet mode (`?clinic=1`) resets itself between patients.

## Safety by design

<p align="center"><img src="docs/images/safety-languages-family@2x.png" alt="The red danger screen, a Tamil conversation, and a card noting a son speaking for his father" width="100%"></p>

- **Danger signs are checked by plain code before any AI.** Chest pain, breathlessness, fainting or seizures, stroke signs, heavy bleeding, self-harm, poisoning or snake bite, and a very drowsy child are matched in all 11 languages by plain code on the server that makes no AI call and can't be talked out of an alert. A full red screen tells the patient to go to the staff now and lists every sign for the staff.
- **Instructed never to diagnose or suggest medicine,** and the card says "Not a diagnosis".
- **Private questions** (periods, pregnancy, mood) appear on screen only, with a typing option, so they aren't spoken aloud in a crowded queue.
- **Accuracy guards around the model.** Boloo never records a severity the patient didn't give, never notes a denial for something that wasn't asked, fills "speaking for their daughter" and "no allergies" from the patient's own words, and asks age itself if the model forgot.
- **Keeps nothing.** No login, no database. Speech goes to Sarvam AI (an Indian company) only to be understood. The card lives on the patient's phone.
- **When things fail.** If the microphone is blocked, the patient types (with the message in their language). If a sentence isn't heard, Boloo asks again more simply and then moves on. If the network fails, it asks them to try again. If the voice service is down (no credit, a bad key or an outage), the patient sees in their own language that Boloo isn't working and they should tell the staff, while typed answers are still checked for danger signs. This was tested for real on 29 Nov. If no key is set, the app still opens.

## Does it work? (tested, not assumed)

<p align="center"><img src="docs/images/test-results@2x.png" alt="44/44 danger-sign tests caught, 80/80 key card fields right, 0/11 false alarms" width="100%"></p>

`research/scripted-eval/run.mjs` runs the real API end to end.

| Check | 23 Nov | 29 Nov |
|---|---|---|
| Danger-sign tests caught (4 key signs × 11 languages; rules cover 8 signs) | 44/44 | **44/44** |
| False alarms on harmless phrases (11 languages) | 0/11 | **0/11** |
| Doctor-card key fields correct (5 role-play patients × 4 languages × 4 key fields) | 75/80 | **80/80** |

The same scripts were used to find and fix misses, so the clinic pilot is the real test. There are also 112 unit tests (`npm test`) covering the danger-sign rules, yes/no and severity words in many languages, the age, allergy and speaker guards, and the card handoff. GitHub Actions runs them, plus the Docker build, on every push.

## How it's built

```mermaid
flowchart LR
    P["📱 Patient's phone<br/>(any browser)"] -->|audio| L["/api/listen"]
    L --> STT["Sarvam saarika<br/>speech-to-text + language"]
    P -->|text| T["/api/turn"]
    T --> RF{"Danger-sign check<br/>(plain code, no AI)"}
    RF -->|danger| RED["🔴 Red screen:<br/>tell staff now"]
    RF -->|ok| LLM["Sarvam chat<br/>next question (JSON)"]
    P -->|text| SP["/api/speak"] --> TTS["Sarvam bulbul<br/>voice"]
    P -->|transcript| SUM["/api/summary"] --> EX["Sarvam chat<br/>focused extraction"] --> G["Accuracy guards<br/>(plain code)"] --> CARD["🩺 English card<br/>QR · WhatsApp · print"]
```

Next.js 16 · TypeScript · Tailwind · Zod. All Sarvam calls run on the server, so the key never reaches the browser.

| Path | What it is |
|---|---|
| `src/app/Intake.tsx` | The whole patient flow: speak, questions, confirm, red screen |
| `src/lib/redflags.ts` | The local danger-sign check, in 11 languages |
| `src/lib/intake.ts` | Model prompts, reply parsing and the accuracy guards |
| `src/lib/answers.ts` | Reading short spoken answers locally (yes/no, "bahut zyada") |
| `src/lib/languages.ts` | Every patient-facing line, in 11 languages |
| `src/app/doctor/` | The doctor's view, opened from the QR code |

## Limits we know about

- Tested with scripted and role-play patients, not yet in a real clinic. The next step is a four-week PHC pilot.
- Bhojpuri and other dialects aren't covered yet.
- In gendered languages the AI sometimes still uses feminine forms for a patient it can't place. The prompt tells it not to guess, and pregnancy questions are hard-blocked unless the patient's own words show a woman.
- Needs a smartphone or the clinic's shared tablet, plus a network connection.
