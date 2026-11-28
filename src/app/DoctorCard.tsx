"use client";

import { useMemo, useState } from "react";
import type { Fields } from "@/lib/intake";
import type { Language } from "@/lib/languages";
import { CardBody, cardText } from "./CardBody";
import { HandoffQr } from "./HandoffQr";

type Props = {
  lang: Language;
  fields: Fields;
  redFlags: string[];
  preparing: boolean;
  clinic: boolean;
  onRestart: () => void;
  onHear: () => void;
  confirmed: boolean;
  listening: boolean;
  thinking: boolean;
  micBlocked: boolean;
  onYes: () => void;
  onChange: () => void;
  onVoice: () => void;
};

export function DoctorCard({
  lang, fields, redFlags, preparing, clinic, onRestart, onHear,
  confirmed, listening, thinking, micBlocked, onYes, onChange, onVoice,
}: Props) {
  const [at] = useState(() => Date.now());
  const [showQr, setShowQr] = useState(clinic);
  const time = new Date(at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const handoff = useMemo(() => ({ lang: lang.code, at, redFlags, fields }), [lang.code, at, redFlags, fields]);

  const share = async () => {
    const text = cardText(fields, redFlags, lang.name, time, confirmed);
    if (navigator.share) {
      await navigator.share({ title: "Boloo — for the doctor", text }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-10 pt-6">
      <p className="text-center text-xl font-semibold text-teal-900">{lang.s.showDoctor}</p>

      <div className="mt-5">
        <CardBody
          fields={fields}
          redFlags={redFlags}
          langName={lang.name}
          langCode={lang.code}
          time={time}
          preparing={preparing}
          preparingText={lang.s.thinking}
          confirmed={confirmed}
        />
      </div>

      {fields.summaryLocal && (
        <section className="mt-5 rounded-2xl bg-teal-50 p-4" lang={lang.code}>
          <p className="text-lg leading-relaxed text-teal-950">{fields.summaryLocal}</p>
          <button onClick={onHear} className="mt-2 text-base font-medium text-teal-800 underline">
            {lang.s.again}
          </button>
        </section>
      )}

      {!preparing && !confirmed && (
        <section className="mt-5 rounded-2xl border-2 border-teal-700 bg-white p-4 print:hidden" aria-live="polite" lang={lang.code}>
          <p className="text-center text-2xl font-semibold text-stone-900">{lang.s.confirmQ}</p>
          <div className="mt-4 flex justify-center">
            <button
              onClick={onVoice}
              disabled={thinking}
              aria-label={listening ? lang.s.listening : lang.s.tap}
              className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition active:scale-95 disabled:opacity-60 ${
                listening ? "bg-red-600" : "bg-teal-800"
              }`}
            >
              {listening ? <span className="block h-7 w-7 rounded-md bg-white" aria-hidden /> : thinking ? "…" : <Mic />}
            </button>
          </div>
          <p className="mt-2 text-center text-base text-stone-600">
            {listening ? lang.s.listening : thinking ? lang.s.thinking : lang.s.tap}
          </p>
          {micBlocked && <p className="mt-2 text-center text-sm text-amber-900">🎤 {lang.s.micBlocked}</p>}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button onClick={onYes} className="rounded-full bg-teal-800 px-4 py-3 text-lg font-semibold text-white">
              ✓ {lang.s.yes}
            </button>
            <button onClick={onChange} className="rounded-full border border-stone-400 px-4 py-3 text-lg text-stone-800">
              ✎ {lang.s.change}
            </button>
          </div>
        </section>
      )}

      {!preparing && showQr && (
        <div className="mt-5">
          <HandoffQr handoff={handoff} label="Doctor: scan to open this card on your screen" />
        </div>
      )}

      <p className="mt-5 text-center text-sm text-stone-500">{lang.s.notDx}</p>

      <div className="mt-6 flex flex-col gap-3 print:hidden">
        {clinic ? (
          <button onClick={onRestart} className="rounded-full bg-teal-800 px-6 py-4 text-lg font-semibold text-white">
            {lang.s.done} · {lang.s.restart}
          </button>
        ) : (
          <>
            <button onClick={share} className="rounded-full bg-teal-800 px-6 py-4 text-lg font-semibold text-white">
              Share with doctor (WhatsApp)
            </button>
            {!showQr && (
              <button
                onClick={() => setShowQr(true)}
                className="rounded-full border border-teal-800 px-6 py-3 text-base font-medium text-teal-900"
              >
                Show QR code for the doctor
              </button>
            )}
            <button onClick={() => window.print()} className="rounded-full border border-stone-300 px-6 py-3 text-base">
              Print / save as PDF
            </button>
            <button onClick={onRestart} className="py-2 text-base text-stone-600 underline">
              {lang.s.restart}
            </button>
          </>
        )}
      </div>
    </main>
  );
}

function Mic() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
