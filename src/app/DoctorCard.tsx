"use client";

import type { Fields } from "@/lib/intake";
import type { Language } from "@/lib/languages";

const FACES = ["🙂", "😐", "😕", "😣", "😫"];

type Props = {
  lang: Language;
  fields: Fields;
  redFlags: string[];
  preparing: boolean;
  onRestart: () => void;
  onHear: () => void;
};

export function DoctorCard({ lang, fields, redFlags, preparing, onRestart, onHear }: Props) {
  const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const rows: [string, string | null | undefined][] = [
    ["Main complaint", fields.complaint],
    ["Since", fields.duration],
    ["Severity", fields.severity ? `${fields.severity} / 5 ${FACES[fields.severity - 1]}` : null],
    ["Other symptoms", fields.associated?.length ? fields.associated.join(", ") : null],
    ["Taking now", fields.medicines],
    ["Allergies", fields.allergies],
    ["Pregnancy", fields.pregnancy],
    ["Age", fields.age],
    ["Notes", fields.notes],
  ];

  const plain = [
    `Bataiye intake · ${time} · spoke ${lang.name}`,
    redFlags.length ? `DANGER SIGN: ${redFlags.join(", ")}` : null,
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    fields.patientQuote ? `In their words: "${fields.patientQuote}"` : null,
    "Not a diagnosis.",
  ]
    .filter(Boolean)
    .join("\n");

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: "Bataiye — for the doctor", text: plain }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(plain)}`, "_blank", "noopener");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-10 pt-6">
      <p className="text-center text-xl font-semibold text-teal-900">{lang.s.showDoctor}</p>

      <article className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm print:shadow-none">
        <header className="flex items-baseline justify-between border-b border-dashed border-stone-200 pb-3">
          <h1 className="text-lg font-semibold text-stone-900">For the doctor</h1>
          <span className="text-sm text-stone-500">
            {time} · {lang.name}
          </span>
        </header>

        {redFlags.length > 0 && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-semibold text-red-800">
            Danger sign reported: {redFlags.join(", ")}
          </p>
        )}

        {preparing && (
          <p className="mt-4 animate-pulse text-base text-stone-500">{lang.s.thinking}</p>
        )}

        <dl className="mt-3 divide-y divide-stone-100">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5">
                <dt className="text-sm text-stone-500">{k}</dt>
                <dd className="text-base font-medium text-stone-900">{v}</dd>
              </div>
            ))}
        </dl>

        {fields.patientQuote && (
          <blockquote className="mt-4 border-l-4 border-amber-400 pl-4 text-lg text-stone-800" lang={lang.code}>
            &ldquo;{fields.patientQuote}&rdquo;
            <span className="mt-1 block text-sm text-stone-500">In the patient&apos;s own words</span>
          </blockquote>
        )}
      </article>

      {fields.summaryLocal && (
        <section className="mt-5 rounded-2xl bg-teal-50 p-4" lang={lang.code}>
          <p className="text-lg leading-relaxed text-teal-950">{fields.summaryLocal}</p>
          <button onClick={onHear} className="mt-2 text-base font-medium text-teal-800 underline">
            {lang.s.again}
          </button>
        </section>
      )}

      <p className="mt-5 text-center text-sm text-stone-500">{lang.s.notDx}</p>

      <div className="mt-6 flex flex-col gap-3 print:hidden">
        <button onClick={share} className="rounded-full bg-teal-800 px-6 py-4 text-lg font-semibold text-white">
          Share with doctor (WhatsApp)
        </button>
        <button onClick={() => window.print()} className="rounded-full border border-stone-300 px-6 py-3 text-base">
          Print / save as PDF
        </button>
        <button onClick={onRestart} className="py-2 text-base text-stone-600 underline">
          {lang.s.restart}
        </button>
      </div>
    </main>
  );
}
