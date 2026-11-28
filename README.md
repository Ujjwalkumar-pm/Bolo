# Bolo (बताइए)

**Tell the doctor, in your own language.**

Bolo is a voice-first symptom intake for Indian clinics. A patient waiting in the queue scans a QR code, picks one of 11 Indian languages, and talks. A warm voice asks a few short questions, one at a time. When they are done, the phone shows a clear English card for the doctor and a short summary in the patient's language, so they can check it.

Live: https://boloo.vercel.app

Built for the Scaler × Wispr hackathon **India Runs on Voice**, Healthcare track.

## What it does
- Tap once and speak. Bolo detects the language: Hindi, English, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi or Odia. Code-mixed speech is fine.
- Recording stops by itself when the patient goes quiet, so nobody has to hold a button. Patients can also type instead.
- Danger signs (chest pain, trouble breathing, fainting, stroke signs, heavy bleeding, self-harm, poisoning) stop the questions at once. A red screen tells the patient to inform staff now. A local keyword check runs before the model, in every language.
- Pain is rated on a 1 to 5 face scale for patients who don't read.
- Follow-up questions fit the complaint (cough → phlegm and breathing; child → drinking and urine).
- Family members can speak for the patient; the card notes who spoke.
- Private questions (periods, pregnancy, mood) appear only on screen with a typing option.
- Doctors open the card from a QR code and can dictate notes with Wispr Flow.
- Bolo keeps no records. There is no login and no database. Speech is sent to Sarvam AI only to be understood; the card lives on the patient's phone, and they can share it or show the doctor a QR code.
- It never diagnoses and never suggests medicine.

## Stack
Next.js 16 · TypeScript · Tailwind · [Sarvam AI](https://sarvam.ai) (`saarika:v2.5` speech-to-text, `sarvam-105b` chat, `bulbul:v3` voice). All Sarvam calls run on the server, so the key never reaches the browser.

## Run with Docker (one command)
```bash
docker compose up --build
```
Open http://localhost:3000. The app starts without any keys and shows "Voice key not set". To turn on voice, copy `.env.example` to `.env`, put in your Sarvam key, and run the command again.

## Run locally without Docker
```bash
npm install --legacy-peer-deps
echo "SARVAM_API_KEY=your_key" > .env.local
npm run dev
npm test
```
