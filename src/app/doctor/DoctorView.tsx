"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { decodeHandoff, type Handoff } from "@/lib/handoff";
import { getLanguage } from "@/lib/languages";
import { CardBody, cardText } from "../CardBody";

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export default function DoctorView() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const [state, setState] = useState<{ hash: string; card: Handoff | null; mins: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!hash) return;
    let alive = true;
    decodeHandoff(hash).then((card) => {
      if (!alive) return;
      const mins = card ? Math.max(0, Math.round((Date.now() - card.at) / 60000)) : 0;
      setState({ hash, card, mins });
    });
    return () => {
      alive = false;
    };
  }, [hash]);

  const loading = Boolean(hash) && state?.hash !== hash;
  const card = state?.hash === hash ? state.card : null;

  if (loading) {
    return <main className="flex flex-1 items-center justify-center text-stone-500">Opening card…</main>;
  }

  if (!card) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">No card in this link</h1>
        <p className="mt-3 text-lg text-stone-600">Ask the patient to show the QR code on their phone again.</p>
      </main>
    );
  }

  const lang = getLanguage(card.lang);
  const time = new Date(card.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const mins = state?.mins ?? 0;

  const copy = async () => {
    await navigator.clipboard.writeText(cardText(card.fields, card.redFlags, lang.name, time));
    setCopied(true);
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-10 pt-6">
      <p className="text-sm font-medium tracking-wide text-teal-800/70">Bataiye · patient intake</p>
      <p className="mb-4 mt-1 text-base text-stone-600">
        Recorded {mins < 1 ? "just now" : `${mins} min ago`}. Opened from the patient&apos;s phone; nothing was stored
        on a server.
      </p>

      <CardBody fields={card.fields} redFlags={card.redFlags} langName={lang.name} langCode={lang.code} time={time} />

      {card.fields.summaryLocal && (
        <section className="mt-5 rounded-2xl bg-stone-100 p-4">
          <p className="text-sm text-stone-500">What the patient confirmed, in {lang.name}</p>
          <p className="mt-1 text-lg leading-relaxed text-stone-800" lang={lang.code}>
            {card.fields.summaryLocal}
          </p>
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <button onClick={copy} className="rounded-full bg-teal-800 px-6 py-3 text-base font-semibold text-white">
          {copied ? "Copied" : "Copy as text"}
        </button>
        <button onClick={() => window.print()} className="rounded-full border border-stone-300 px-6 py-3 text-base">
          Print
        </button>
      </div>

      <p className="mt-6 text-sm text-stone-500">
        Collected by voice before the consultation. It records what the patient said; it is not a diagnosis.
      </p>
    </main>
  );
}
