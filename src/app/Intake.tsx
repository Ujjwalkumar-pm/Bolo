"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGES, type Language } from "@/lib/languages";
import { mergeFields, type Fields, type Reply, type Turn } from "@/lib/intake";
import { DoctorCard } from "./DoctorCard";
import { Recorder } from "./recorder";

type Phase = "pick" | "talk" | "card" | "red";
type Status = "idle" | "speaking" | "listening" | "thinking";

const FACES = ["🙂", "😐", "😕", "😣", "😫"];

// Clinic tablet mode: one shared device at the registration desk.
// Turn on with ?clinic=1 (remembered on the device), off with ?clinic=0.
const CLINIC_KEY = "bataiye-clinic";
function readClinic(): boolean {
  const q = new URLSearchParams(window.location.search).get("clinic");
  if (q === "1") return true;
  if (q === "0") return false;
  return window.localStorage.getItem(CLINIC_KEY) === "1";
}
const noSubscribe = () => () => {};
const IDLE_RESET_MS = { talk: 180_000, card: 120_000, red: 600_000 } as const;

export default function Intake() {
  const [phase, setPhase] = useState<Phase>("pick");
  const [lang, setLang] = useState<Language>(LANGUAGES[0]);
  const [history, setHistory] = useState<Turn[]>([]);
  const [fields, setFields] = useState<Fields>({});
  const [redFlags, setRedFlags] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [ask, setAsk] = useState<Reply["ask"]>(null);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [nudge, setNudge] = useState(false);
  const [hiccup, setHiccup] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [micBlocked, setMicBlocked] = useState(false);
  const clinic = useSyncExternalStore(noSubscribe, readClinic, () => false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<Recorder | null>(null);
  const nudgeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nudgedOnce = useRef(false);

  const lastApp = [...history].reverse().find((t) => t.role === "app")?.text ?? "";
  const lastPatient = [...history].reverse().find((t) => t.role === "patient")?.text ?? "";

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("clinic");
    if (q === "1") window.localStorage.setItem(CLINIC_KEY, "1");
    if (q === "0") window.localStorage.removeItem(CLINIC_KEY);
  }, []);

  // ---------- voice out ----------
  const say = useCallback(
    async (text: string, l: Language = lang) => {
      setStatus("speaking");
      try {
        const res = await fetch("/api/speak", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang: l.code, text }),
        });
        if (!res.ok) throw new Error("tts");
        const { audio } = (await res.json()) as { audio: string };
        const el = audioRef.current ?? new Audio();
        audioRef.current = el;
        el.src = `data:audio/wav;base64,${audio}`;
        await new Promise<void>((resolve) => {
          // Never let a stuck audio element lock the screen.
          const guard = setTimeout(resolve, 30000);
          const done = () => {
            clearTimeout(guard);
            resolve();
          };
          el.onended = done;
          el.onerror = done;
          el.onpause = done; // patient started answering
          el.play().catch(done);
        });
      } catch {
        // Fallback: the phone's own voice, so the patient is never left in silence.
        await new Promise<void>((resolve) => {
          if (!("speechSynthesis" in window)) return resolve();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = l.sarvam;
          u.rate = 0.9;
          u.onend = () => resolve();
          u.onerror = () => resolve();
          window.speechSynthesis.speak(u);
        });
      }
      // Only clear "speaking": if the patient already answered, keep "thinking".
      setStatus((st) => (st === "speaking" ? "idle" : st));
    },
    [lang],
  );

  // ---------- gentle nudge when the patient is quiet ----------
  useEffect(() => {
    if (phase !== "talk" || status !== "idle" || typing) return;
    nudgeTimer.current = setTimeout(() => {
      setNudge(true);
      if (!nudgedOnce.current) {
        nudgedOnce.current = true;
        void say(lang.s.nudge);
      }
    }, 10000);
    return () => {
      if (nudgeTimer.current) clearTimeout(nudgeTimer.current);
      setNudge(false);
    };
  }, [phase, status, typing, history.length, lang, say]);

  // ---------- conversation ----------
  const start = useCallback(
    (l: Language) => {
      // Create the audio element inside the tap, so phones allow playback.
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.play().catch(() => {});
      }
      setLang(l);
      setHistory([{ role: "app", text: l.s.greet }]);
      setFields({});
      setRedFlags([]);
      setAsk(null);
      nudgedOnce.current = false;
      setPhase("talk");
      void say(l.s.greet, l);
    },
    [say],
  );

  // Build the doctor card from the whole conversation with a focused pass.
  const openCard = useCallback(
    async (hist: Turn[], base: Fields) => {
      setPhase("card");
      setPreparing(true);
      try {
        const res = await fetch("/api/summary", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang: lang.code, history: hist }),
        });
        if (res.ok) {
          const { fields: f } = (await res.json()) as { fields: Fields };
          setFields(mergeFields(base, f));
        }
      } finally {
        setPreparing(false);
      }
    },
    [lang],
  );

  const send = useCallback(
    async (patientText: string) => {
      const text = patientText.trim();
      if (!text) return;
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
      const next: Turn[] = [...history, { role: "patient", text }];
      setHistory(next);
      setAsk(null);
      setStatus("thinking");
      setHiccup(false);
      try {
        const res = await fetch("/api/turn", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang: lang.code, history: next }),
        });
        if (!res.ok) throw new Error("turn");
        const reply = (await res.json()) as Reply;
        const merged = mergeFields(fields, reply.fields ?? {});
        setFields(merged);
        setHistory([...next, { role: "app", text: reply.say }]);
        if (reply.redFlag) {
          setRedFlags((r) => (r.includes(reply.redFlag!) ? r : [...r, reply.redFlag!]));
          setPhase("red");
          setStatus("idle");
          void say(reply.say);
          return;
        }
        setAsk(reply.ask ?? null);
        if (reply.done) {
          void openCard([...next, { role: "app", text: reply.say }], merged);
          void say(reply.say);
          return;
        }
        await say(reply.say);
      } catch {
        setStatus("idle");
        setHiccup(true);
      }
    },
    [history, lang, fields, say, openCard],
  );

  const toggleMic = useCallback(async () => {
    if (status === "listening") {
      recorderRef.current?.stop();
      return;
    }
    if (status === "thinking") return;
    // Patients may answer before the voice finishes: stop it and listen.
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setStatus("listening");
    try {
      const rec = new Recorder();
      recorderRef.current = rec;
      const blob = await rec.record();
      setStatus("thinking");
      const form = new FormData();
      form.append("audio", blob);
      form.append("lang", lang.code);
      const res = await fetch("/api/listen", { method: "POST", body: form });
      if (!res.ok) throw new Error("stt");
      const { text } = (await res.json()) as { text: string };
      if (!text) {
        setStatus("idle");
        setHiccup(true);
        return;
      }
      await send(text);
    } catch (err) {
      setStatus("idle");
      setTyping(true); // no mic or no network: let them type
      if ((err as DOMException)?.name === "NotAllowedError") setMicBlocked(true);
      else setHiccup(true);
    }
  }, [status, lang, send]);

  const restart = useCallback(() => {
    audioRef.current?.pause();
    recorderRef.current?.stop();
    window.speechSynthesis?.cancel();
    setPhase("pick");
    setHistory([]);
    setFields({});
    setRedFlags([]);
    setStatus("idle");
    setAsk(null);
    setTyping(false);
    setDraft("");
    setHiccup(false);
    setMicBlocked(false);
    setPreparing(false);
  }, []);

  // On a shared clinic tablet, clear the screen if the last patient walked away.
  useEffect(() => {
    if (!clinic || phase === "pick") return;
    const t = setTimeout(restart, IDLE_RESET_MS[phase]);
    return () => clearTimeout(t);
  }, [clinic, phase, history.length, status, restart]);

  // ---------- screens ----------
  if (phase === "pick") {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-10 pt-8">
        <header className="mb-6">
          <p className="text-sm font-medium tracking-wide text-teal-800/70">
            Bataiye · बताइए{clinic && <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 text-xs">Clinic tablet</span>}
          </p>
          <h1 className="mt-1 text-[1.7rem] font-semibold leading-tight text-stone-900">
            Doctor se pehle, apni baat bataiye.
          </h1>
          <p className="mt-2 text-base text-stone-600">
            Tell us what&apos;s wrong in your own language. Your doctor will read it before you go in.
          </p>
          <ol className="mt-5 grid grid-cols-3 gap-2 text-center text-sm text-stone-600" aria-label="How it works">
            {[
              ["1", "भाषा चुनें", "Pick language"],
              ["2", "बोलकर बताइए", "Speak"],
              ["3", "डॉक्टर को दिखाइए", "Show doctor"],
            ].map(([n, hi, en]) => (
              <li key={n} className="rounded-xl bg-white/70 px-2 py-2.5">
                <span className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                  {n}
                </span>
                <span className="block font-medium text-stone-800">{hi}</span>
                <span className="block text-xs">{en}</span>
              </li>
            ))}
          </ol>
        </header>
        <ul className="grid grid-cols-2 gap-3" aria-label="Choose your language">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                onClick={() => start(l)}
                className="flex h-full w-full flex-col items-start rounded-2xl border border-stone-200 bg-white px-4 py-4 text-left shadow-[0_1px_0_rgba(0,0,0,0.04)] transition active:scale-[0.98] active:bg-teal-50"
              >
                <span className="text-2xl font-semibold text-stone-900">{l.native}</span>
                <span className="mt-1 text-[0.95rem] leading-snug text-stone-600">{l.s.tile}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-stone-500">
          Nothing is saved. This helps your doctor; it is not a diagnosis.
        </p>
        {!clinic && (
          <a href="/about" className="mt-2 self-center py-2 text-sm text-teal-800 underline">
            About Bataiye
          </a>
        )}
      </main>
    );
  }

  if (phase === "red") {
    return (
      <main className="flex flex-1 flex-col bg-red-700 px-6 pb-10 pt-12 text-white" role="alert">
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-4xl" aria-hidden>
            !
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-tight">{lang.s.redTitle}</h1>
          <p className="mt-4 text-xl leading-relaxed text-white/95">{lang.s.redBody}</p>
          <p className="mt-6 rounded-xl bg-black/20 px-4 py-3 text-lg">
            <span className="font-semibold">For staff:</span> danger sign reported — {redFlags.join(", ")}.
            Please see this patient now.
          </p>
          {lastPatient && (
            <p className="mt-4 text-base text-white/80">
              &ldquo;{lastPatient}&rdquo;
            </p>
          )}
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <button
              onClick={() => say(lang.s.redBody)}
              className="rounded-full bg-white px-6 py-4 text-lg font-semibold text-red-800"
            >
              {lang.s.again}
            </button>
            <button
              onClick={() => openCard(history, fields)}
              className="rounded-full border border-white/50 px-6 py-3 text-base text-white"
            >
              Staff: open the doctor card
            </button>
            <button onClick={() => setPhase("talk")} className="py-2 text-sm text-white/75 underline">
              Staff: continue the questions
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "card") {
    return (
      <DoctorCard
        lang={lang}
        fields={fields}
        redFlags={redFlags}
        preparing={preparing}
        clinic={clinic}
        onRestart={restart}
        onHear={() => fields.summaryLocal && say(fields.summaryLocal)}
      />
    );
  }

  // talk
  const busy = status === "thinking" || status === "speaking";
  const micLabel =
    status === "listening" ? lang.s.listening : status === "thinking" ? lang.s.thinking : lang.s.tap;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <button onClick={restart} className="rounded-full px-3 py-2 text-sm text-stone-600 active:bg-stone-100">
          ← {lang.native}
        </button>
        <Progress turns={history.filter((t) => t.role === "patient").length} />
      </div>

      <section className="mt-6 flex-1" aria-live="polite">
        {lastPatient && (
          <div className="mb-6 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-teal-50 px-4 py-3 text-lg text-teal-950">
            {lastPatient}
          </div>
        )}
        <p className="text-[1.65rem] font-medium leading-snug text-stone-900">{lastApp}</p>
        <button
          onClick={() => say(lastApp)}
          disabled={busy || status === "listening"}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-base text-stone-700 disabled:opacity-40"
        >
          <SpeakerIcon /> {lang.s.again}
        </button>

        {ask === "severity" && status === "idle" && (
          <div className="mt-8 grid grid-cols-5 gap-2" role="group" aria-label="How bad is it, 1 to 5">
            {FACES.map((f, i) => (
              <button
                key={f}
                onClick={() => send(`${i + 1}/5`)}
                className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white py-3 active:bg-amber-50"
              >
                <span className="text-4xl" aria-hidden>
                  {f}
                </span>
                <span className="mt-1 text-sm font-semibold text-stone-600">{i + 1}</span>
              </button>
            ))}
          </div>
        )}

        {micBlocked && (
          <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-base text-amber-900">
            🎤 Microphone is blocked. Allow it in your browser settings, or type below. · {lang.s.type}
          </p>
        )}

        {hiccup && status === "idle" && (
          <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-base text-amber-900">
            {lang.code === "en" ? "Sorry, I didn't catch that. Please try once more." : lang.s.nudge}
          </p>
        )}
      </section>

      {typing ? (
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = draft;
            setDraft("");
            void send(t);
          }}
        >
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            lang={lang.code}
            className="min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-5 py-4 text-lg outline-none focus:border-teal-700"
            aria-label={lang.s.type}
          />
          <button
            disabled={status === "thinking" || !draft.trim()}
            className="rounded-full bg-teal-800 px-6 text-lg font-semibold text-white disabled:opacity-40"
          >
            {lang.s.send}
          </button>
        </form>
      ) : (
        <div className="mt-4 flex flex-col items-center">
          <button
            onClick={toggleMic}
            disabled={status === "thinking"}
            aria-label={micLabel}
            className={`relative flex h-28 w-28 items-center justify-center rounded-full text-white shadow-lg transition active:scale-95 disabled:opacity-60 ${
              status === "listening" ? "bg-red-600" : "bg-teal-800"
            }`}
          >
            {(status === "listening" || nudge) && (
              <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-20" aria-hidden />
            )}
            {status === "thinking" ? <Dots /> : status === "listening" ? <StopIcon /> : <MicIcon />}
          </button>
          <p className="mt-3 text-lg font-medium text-stone-700">{micLabel}</p>
        </div>
      )}
      <button onClick={() => setTyping((t) => !t)} className="mt-3 self-center py-2 text-base text-teal-800 underline">
        {typing ? lang.s.tap : lang.s.type}
      </button>
    </main>
  );
}

function Progress({ turns }: { turns: number }) {
  const total = 6;
  return (
    <div className="flex gap-1.5" aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`h-1.5 w-5 rounded-full ${i < turns ? "bg-teal-700" : "bg-stone-200"}`} />
      ))}
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
function StopIcon() {
  return <span className="block h-9 w-9 rounded-md bg-white" aria-hidden />;
}
function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M4 10v4h4l5 4V6L8 10H4zM16 9a4 4 0 0 1 0 6" />
    </svg>
  );
}
function Dots() {
  return (
    <span className="flex gap-1.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-3 w-3 animate-bounce rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
