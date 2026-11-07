---
title: "Bataiye - tell the doctor, in your own language"
---

**Track:** Healthcare (symptom intake in regional languages)\
**Built by:** Ujjwal Kumar\
**Live:** [bataiye.vercel.app](https://bataiye.vercel.app) - open it on any phone, no login

## The moment I am building for

Picture a primary health centre on a weekday morning. Forty people are in the queue. A man in his late fifties has had fever for three days and some vomiting since yesterday. He speaks Bhojpuri at home and some Hindi. When his turn comes, the doctor has a few minutes, a register to fill and the next patient already at the door.

He forgets to mention the vomiting. He doesn't know the name of the tablet he has been taking. The doctor asks in Hindi and he answers in half sentences, because he is nervous and the room is loud.

Nothing in this story is unusual. Studies put the average primary care consultation in India at around two minutes (Irving et al., BMJ Open, 2017). Most of that time goes into getting the basic history. The patient waits for an hour and then has two minutes to explain. Bataiye is built to use that waiting time.

## What Bataiye does

There is a QR code on the clinic wall. The patient scans it while waiting.

1. **They tap once and speak.** There is no menu to read. Bataiye works out the language from what they say: Hindi, English, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi or Odia. Language tiles are there as a fallback.
2. **A calm voice answers in their language.** It replies the way a nurse would, for example in Hindi "Achha, do din se pet mein dard hai. Dard kitna hai?" Recording stops by itself when the patient goes quiet, so nobody has to hold a button.
3. **It asks a few short follow-ups, one at a time.** Since when, how bad (1 to 5, with faces to tap), any other symptoms, medicines already taken, allergies, and pregnancy only when it's relevant. It stops as soon as it has enough, usually after five or six questions.
4. **The phone shows a card for the doctor.** Complaint, duration, severity, other symptoms, medicines, allergies, and one line in the patient's own words. Under it is a short summary in the patient's language, read out to them, so they can check it is right.

The patient shows the screen to the doctor, or shares it on WhatsApp. The doctor reads it in about fifteen seconds and starts from there.

## Why voice

A form assumes the patient can read, write and spell symptoms in English or in a formal register. Many of the people in that queue cannot, and they should not have to.

Speaking is how people already describe illness - "do din se pet mein dard hai, ulti bhi ho rahi hai". Bataiye listens to that as it is, mixed Hindi and English included, and asks back in the same everyday language. It doesn't use clinical words or government Hindi. It speaks slowly, in a woman's voice, and repeats the question whenever the patient asks.

Typing is there as a fallback for people who prefer it, or when the clinic is too noisy.

## Safety first

This was the part I spent the most time on.

- **Danger signs stop everything.** If the patient mentions chest pain, trouble breathing, fainting, fits, stroke signs, heavy bleeding, poisoning, snake bite or thoughts of self-harm, the app stops asking questions. The screen turns red and tells them, in their language, to go to the staff now and not wait in the queue.
- **There are two checks.** A keyword check runs first on what the patient said, in all 11 languages, before any AI model sees it. It takes milliseconds and cannot be skipped. The AI model is asked to watch for the same signs as a second net.
- **No diagnosis, no medicine advice.** The model is told never to name a likely disease or suggest a tablet. Every screen says "This helps your doctor. It is not a diagnosis."
- **Bataiye keeps no records.** There is no login and no database. Speech goes to Sarvam AI only to be understood, and the card lives on the patient's phone until they close it.

## What works today

The prototype is live and I have tested it end to end on my own phone.

- 11 Indian languages for speaking, listening and the on-screen text.
- In my tests, each question comes back in about one to two seconds. The servers run in Mumbai, next to the Sarvam AI models it uses for listening, the conversation and the voice.
- Full test conversations in Hindi and Tamil produced correct doctor cards, for example "fever with headache, 3 days, severity 4/5, vomiting and body ache, paracetamol since yesterday, no known allergies, age 58".
- The red-flag screen comes up for chest pain described in Hindi, Hinglish, English, Tamil, Kannada and Bengali. There are 32 automated tests covering the danger-sign check and the conversation logic.
- An A4 poster with the QR code is ready to print for the clinic wall.

## What I don't know yet

- **Real patients.** All testing so far has been by me and with scripted conversations. The next step is to sit in one PHC for a morning and watch ten people use it.
- **Shared phones.** Some patients won't have a smartphone or data. A clinic tablet at the registration desk, used by one person after another, is the obvious answer. I want to test it before I build it.
- **The keyword list.** It covers the common ways people describe the danger signs, but not every dialect. I'd want a doctor and an ASHA worker to review it for each language.
- **Doctors' trust.** The card is only useful if doctors find it accurate. I'd measure that by asking them to mark each card as useful, partly useful or wrong.

## What's next

1. Pilot in one clinic with a doctor who agrees to read the cards, and fix what breaks.
2. Add a clinic tablet mode and print the card on a small thermal printer for patients without phones.
3. Add dialects such as Bhojpuri and Marwari as speech models start to support them, and widen the danger-sign list for each.
4. Optionally, send the card straight to the clinic's system (ABDM / eSanjeevani) once there is consent and the clinic wants it.

## In short

Bataiye gives the patient time to explain, in the language they think in, while they are already waiting. The doctor gets a clear note before the patient sits down. It is free to use, needs no login and keeps no records, and it is live today at **bataiye.vercel.app**.
