---
title: "Bataiye - Idea (Round 1)"
---

## The problem

In a government clinic, the patient waits for an hour and then gets about two minutes with the doctor. A 2017 study in BMJ Open put the average primary care consultation in India at around two minutes. In that time the patient has to explain what is wrong, often not in their own language, to a doctor who is also filling a register. Things get missed. The vomiting since yesterday, the tablet they already took, the allergy they forgot to mention.

## Who has it, where and how often

Mostly elderly patients, daily-wage workers, first-time smartphone users and people who don't read well. It happens at PHCs, CHCs and small private clinics, every OPD day, in every queue. A Tamil-speaking worker at a Bengaluru clinic or a Bhojpuri-speaking farmer in a Patna OPD goes through this every single visit. The doctor feels it too, because every consultation starts from zero.

## The voice-first product

Bataiye (it means "please tell me"). There is a QR code on the clinic wall.

1. The patient scans it, taps one big button and says what is wrong in their own words, Hinglish included - "do din se pet mein dard hai, ulti bhi ho rahi hai". There is no menu to read: it works out the language on its own, from 11 Indian languages.
2. A calm voice answers in that same language and asks five or six short follow-ups, one at a time: since when, how bad (1 to 5, with faces to tap), other symptoms, medicines already taken, allergies.
3. If they mention chest pain, breathlessness, fainting or heavy bleeding, it stops asking and tells them to go to the staff right now.
4. At the end, the phone shows a short English card for the doctor and reads a summary back to the patient in their language, so they can check it.

There is no login, and Bataiye keeps no records. Speech goes to Sarvam AI only to be understood. A working prototype is live at bataiye.vercel.app.

## Why voice comes first

A form assumes the patient can read, write and spell their symptoms. Many people in that queue can't. But anyone can describe how they feel when someone asks them in their own language. That is how a good nurse takes a history, and Bataiye does the same while the patient is waiting anyway. Typing is only a fallback. Take the voice out and the product stops working for the people it is built for.
