import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Bataiye",
  description: "Why Bataiye exists, how it works, and how it keeps patients safe.",
};

const sections: { h: string; body: React.ReactNode }[] = [
  {
    h: "The problem",
    body: (
      <>
        In a government clinic the patient waits for an hour and then gets about two minutes with the doctor (Irving
        et al., BMJ Open, 2017). In that time they have to explain what is wrong, often not in their own language.
        Things get missed: the vomiting since yesterday, the tablet they already took, the allergy.
      </>
    ),
  },
  {
    h: "What Bataiye does",
    body: (
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>The patient scans a QR code on the clinic wall, taps one big button and just speaks. Bataiye works out which of 11 languages it is.</li>
        <li>A calm voice asks what is wrong. They just talk, Hinglish included.</li>
        <li>It asks five or six short follow-ups, one at a time, chosen for the complaint: phlegm and breathing for a cough, water and urine for a child, injury details for a fall.</li>
        <li>Family members can speak for the patient (&ldquo;meri beti ko&hellip;&rdquo;). The card notes who spoke and describes the patient.</li>
        <li>Private questions, such as periods or pregnancy, are shown only on the screen with an option to type, never read aloud in the queue.</li>
        <li>The phone shows a short English card for the doctor, and reads a summary back to the patient so they can check it.</li>
        <li>The doctor reads the card on the patient&apos;s phone, or scans its QR code to open it on their own screen and add notes, typed or dictated with Wispr Flow.</li>
      </ol>
    ),
  },
  {
    h: "Why voice",
    body: (
      <>
        A form assumes the patient can read, write and spell their symptoms. Many people in that queue cannot. Anyone
        can describe how they feel when someone asks them in their own language. Typing is there only as a fallback.
      </>
    ),
  },
  {
    h: "Safety",
    body: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          Danger signs stop the questions at once: chest pain, trouble breathing, fainting, fits, stroke signs, heavy
          bleeding, poisoning, snake bite, thoughts of self-harm. The screen turns red and tells the patient to go to the
          staff now.
        </li>
        <li>A keyword check in all 11 languages runs before any AI model sees what was said. The model watches for the same signs as a second check.</li>
        <li>It never diagnoses and never suggests medicine.</li>
        <li>
          Bataiye keeps no records: no login, no database. Speech is sent to Sarvam AI, an Indian AI company, only to
          turn it into text and reply. The doctor&apos;s QR code carries the card inside the link itself, in the part
          browsers never send to a server.
        </li>
      </ul>
    ),
  },
  {
    h: "For clinics",
    body: (
      <>
        Patients without a smartphone can use a shared tablet at the registration desk. Open{" "}
        <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">bataiye.vercel.app/?clinic=1</code> once on the
        tablet. It then clears itself after each patient and whenever someone walks away mid-way.
      </>
    ),
  },
  {
    h: "How it is built",
    body: (
      <>
        Next.js on Vercel (Mumbai region), with Sarvam AI models for listening, the conversation and the voice. Built by
        Ujjwal Kumar for the Scaler × Wispr hackathon &ldquo;India Runs on Voice&rdquo;, Healthcare track.
      </>
    ),
  },
];

export default function About() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-14 pt-8">
      <Link href="/" className="text-sm text-teal-800 underline">
        ← Back to Bataiye
      </Link>
      <h1 className="mt-4 text-3xl font-semibold leading-tight text-stone-900">Bataiye · बताइए</h1>
      <p className="mt-2 text-lg text-stone-600">Tell the doctor, in your own language.</p>
      {sections.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-lg font-semibold text-teal-900">{s.h}</h2>
          <div className="mt-2 text-base leading-relaxed text-stone-700">{s.body}</div>
        </section>
      ))}
    </main>
  );
}
