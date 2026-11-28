"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANGUAGES, fromDetected, type Language } from "@/lib/languages";
import { keepSeverityOnlyIfRated, mergeFields, type Fields, type Reply, type Turn } from "@/lib/intake";
import { DoctorCard } from "./DoctorCard";
import { severityFromWords, yesNo } from "@/lib/answers";
import { Recorder } from "./recorder";

type Phase = "pick" | "talk" | "card" | "red";
type Status = "idle" | "speaking" | "listening" | "thinking";

const FACES = ["🙂", "😐", "😕", "😣", "😫"];

// Clinic tablet mode: one shared device at the registration desk.
// Turn on with ?clinic=1 (remembered on the device), off with ?clinic=0.
const CLINIC_KEY = "bolo-clinic";
const LEGACY_CLINIC_KEY = "bataiye-clinic"; // tablets set up before the rename
function readClinic(): boolean {
  const q = new URLSearchParams(window.location.search).get("clinic");
  if (q === "1") return true;
  if (q === "0") return false;
  return window.localStorage.getItem(CLINIC_KEY) === "1" || window.localStorage.getItem(LEGACY_CLINIC_KEY) === "1";
}
const noSubscribe = () => () => {};
const IDLE_RESET_MS = { talk: 180_000, card: 120_000, red: 600_000 } as const;

// "Speak in any language" in every script we support, shown under the mic.
const SPEAK_WORDS = ["बोलिए", "Speak", "பேசுங்கள்", "మాట్లాడండి", "ಮಾತನಾಡಿ", "സംസാരിക്കൂ", "বলুন", "बोला", "બોલો", "ਬੋਲੋ", "କୁହନ୍ତୁ"];

// A short two-note chime: "I'm listening now". Works without any words.
function playChime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.13;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.13);
    });
    setTimeout(() => void ctx.close(), 600);
  } catch {
    // no audio: the visual ring still shows we are listening
  }
}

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
  const [startMsg, setStartMsg] = useState<"" | "nohear" | "mic" | "error">("");
  const clinic = useSyncExternalStore(noSubscribe, readClinic, () => false);
  const [keyMissing, setKeyMissing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [down, setDown] = useState(false); // voice service out: send them to the counter
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { keySet?: boolean }) => setKeyMissing(d.keySet === false))
      .catch(() => {});
  }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<Recorder | null>(null);
  const nudgeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nudgedOnce = useRef(false);
  const levelRef = useRef<HTMLSpanElement | null>(null);
  const showLevel = useCallback((v: number) => {
    if (levelRef.current) levelRef.current.style.transform = `scale(${1 + v * 0.45})`;
  }, []);

  const lastApp = [...history].reverse().find((t) => t.role === "app")?.text ?? "";
  const lastPatient = [...history].reverse().find((t) => t.role === "patient")?.text ?? "";

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("clinic");
    if (q === "1") window.localStorage.setItem(CLINIC_KEY, "1");
    if (q === "0") {
      window.localStorage.removeItem(CLINIC_KEY);
      window.localStorage.removeItem(LEGACY_CLINIC_KEY);
    }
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
    async (hist: Turn[], base: Fields, L: Language) => {
      setPhase("card");
      setConfirmed(false);
    setDown(false);
      setPreparing(true);
      try {
        const res = await fetch("/api/summary", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang: L.code, history: hist }),
        });
        const f = res.ok ? ((await res.json()) as { fields: Fields }).fields : {};
        const final = keepSeverityOnlyIfRated(mergeFields(base, f), hist);
        setFields(final);
        setPreparing(false);
        // Read it back and ask "is this right?", so the patient checks the card by ear.
        void say(`${final.summaryLocal ?? ""} ${L.s.confirmQ}`.trim(), L);
      } catch {
        setPreparing(false);
      }
    },
    [say],
  );

  const send = useCallback(
    async (patientText: string, opts?: { lang: Language; base: Turn[] }) => {
      let text = patientText.trim();
      if (!text) return;
      const L = opts?.lang ?? lang;
      // "Bahut zyada" answers the 1-to-5 question: record it as a number.
      const level = ask === "severity" ? severityFromWords(text) : null;
      if (level) text = `${text} (${level}/5)`;
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
      const next: Turn[] = [...(opts?.base ?? history), { role: "patient", text }];
      setHistory(next);
      setAsk(null);
      setStatus("thinking");
      setHiccup(false);
      try {
        const res = await fetch("/api/turn", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ lang: L.code, history: next }),
        });
        if (res.status === 503) setDown(true);
        if (!res.ok) throw new Error("turn");
        const reply = (await res.json()) as Reply;
        const merged = mergeFields(fields, reply.fields ?? {});
        setFields(merged);
        setHistory([...next, { role: "app", text: reply.say }]);
        if (reply.redFlag) {
          setRedFlags((r) => (r.includes(reply.redFlag!) ? r : [...r, reply.redFlag!]));
          setPhase("red");
          setStatus("idle");
          void say(reply.say, L);
          return;
        }
        setAsk(reply.ask ?? null);
        if (reply.ask === "private" && !reply.done) {
          // Private question: show it on screen only, offer typing, speak a gentle note.
          setTyping(true);
          await say(L.s.privateNote, L);
          return;
        }
        if (reply.done) {
          setStatus("idle");
          void openCard([...next, { role: "app", text: reply.say }], merged, L);
          return;
        }
        await say(reply.say, L);
      } catch {
        setStatus("idle");
        setHiccup(true);
      }
    },
    [history, lang, fields, ask, say, openCard],
  );

  // ---------- "is this right?" on the card ----------
  const confirmYes = useCallback(() => {
    setConfirmed(true);
    void say(lang.s.thanks);
  }, [lang, say]);

  const confirmChange = useCallback(
    (correction?: string) => {
      const base: Turn[] = [...history, { role: "app", text: lang.s.whatChange }];
      setPhase("talk");
      if (correction) {
        void send(correction, { lang, base });
      } else {
        setHistory(base);
        void say(lang.s.whatChange);
      }
    },
    [history, lang, send, say],
  );

  const confirmByVoice = useCallback(async () => {
    if (status === "listening") {
      recorderRef.current?.stop();
      return;
    }
    if (status === "thinking") return;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setStatus("listening");
    try {
      const rec = new Recorder();
      recorderRef.current = rec;
      const blob = await rec.record(showLevel);
      setStatus("thinking");
      const form = new FormData();
      form.append("audio", blob);
      form.append("lang", lang.code);
      const res = await fetch("/api/listen", { method: "POST", body: form });
      if (res.status === 503) setDown(true);
      if (!res.ok) throw new Error("stt");
      const { text } = (await res.json()) as { text: string };
      setStatus("idle");
      const answer = yesNo(text ?? "");
      if (answer === "yes") confirmYes();
      else if (answer === "no") confirmChange();
      else if (text?.trim()) confirmChange(text);
    } catch (err) {
      setStatus("idle");
      if ((err as DOMException)?.name === "NotAllowedError") setMicBlocked(true);
    }
  }, [status, lang, showLevel, confirmYes, confirmChange]);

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
      const blob = await rec.record(showLevel);
      setStatus("thinking");
      const form = new FormData();
      form.append("audio", blob);
      form.append("lang", lang.code);
      const res = await fetch("/api/listen", { method: "POST", body: form });
      if (res.status === 503) setDown(true);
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
  }, [status, lang, send, showLevel]);

  // Speak-first start: one tap, talk in any language, we work out which.
  const startByVoice = useCallback(async () => {
    if (status === "listening") {
      recorderRef.current?.stop();
      return;
    }
    if (status !== "idle") return;
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.play().catch(() => {});
    }
    setStartMsg("");
    playChime();
    await new Promise((r) => setTimeout(r, 300));
    setStatus("listening");
    try {
      const rec = new Recorder();
      recorderRef.current = rec;
      const blob = await rec.record(showLevel);
      setStatus("thinking");
      const form = new FormData();
      form.append("audio", blob);
      form.append("lang", "auto");
      const res = await fetch("/api/listen", { method: "POST", body: form });
      if (res.status === 503) setDown(true);
      if (!res.ok) throw new Error("stt");
      const { text, language } = (await res.json()) as { text: string; language: string | null };
      const L = fromDetected(language);
      if (!text || !L) {
        setStatus("idle");
        setStartMsg("nohear");
        return;
      }
      const base: Turn[] = [{ role: "app", text: L.s.greet }];
      setLang(L);
      setFields({});
      setRedFlags([]);
      setAsk(null);
      nudgedOnce.current = false;
      setPhase("talk");
      await send(text, { lang: L, base });
    } catch (err) {
      setStatus("idle");
      setStartMsg((err as DOMException)?.name === "NotAllowedError" ? "mic" : "error");
    }
  }, [status, send, showLevel]);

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
    setConfirmed(false);
    setStartMsg("");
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
    const listening = status === "listening";
    const thinking = status === "thinking";
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-10 pt-6">
        <p className="text-center text-sm font-medium tracking-wide text-teal-800/70">
          Boloo · बोलो{clinic && <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 text-xs">Clinic tablet</span>}
        </p>
        <h1 className="mt-3 text-center text-[1.9rem] font-semibold leading-tight text-stone-900">
          डॉक्टर से पहले, अपनी बात बताइए
        </h1>
        <p className="mt-1 text-center text-base text-stone-600">Tell the doctor first, in your own language.</p>
        {keyMissing && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-100 px-3 py-2 text-center text-sm text-amber-900">
            Voice key not set. Add SARVAM_API_KEY to .env (see .env.example) to turn on listening and speaking.
          </p>
        )}

        <section className="mt-8 flex flex-col items-center" aria-live="polite">
          <button
            onClick={startByVoice}
            disabled={thinking}
            aria-label="Tap and speak in any language"
            className={`relative flex h-44 w-44 items-center justify-center rounded-full text-white shadow-xl transition active:scale-95 disabled:opacity-70 ${
              listening ? "bg-red-600" : "bg-teal-800"
            }`}
          >
            <span
              ref={levelRef}
              aria-hidden
              className={`absolute inset-0 rounded-full transition-transform duration-75 ${listening ? "bg-red-600/25" : "bg-teal-800/15"}`}
            />
            {!listening && !thinking && (
              <span className="absolute inset-0 animate-ping rounded-full bg-teal-700 opacity-15" aria-hidden />
            )}
            <span className="relative">{thinking ? <Dots /> : listening ? <StopIcon /> : <MicIcon size={64} />}</span>
          </button>

          <p className="mt-5 text-2xl font-semibold text-stone-900">
            {listening ? "सुन रहे हैं… बोलते रहिए" : thinking ? "एक पल…" : "दबाइए और बोलिए"}
          </p>
          <p className="mt-1 text-base text-stone-600">
            {listening ? "Listening. Speak in your language." : thinking ? "Understanding…" : "Tap and speak in any language"}
          </p>
          <p className="mt-4 max-w-sm text-center text-lg leading-relaxed text-teal-900/80" aria-hidden>
            {SPEAK_WORDS.join(" · ")}
          </p>

          {startMsg && (
            <p className="mt-5 w-full rounded-xl bg-amber-50 px-4 py-3 text-center text-base text-amber-900" role="alert">
              {startMsg === "nohear" && "आवाज़ साफ़ नहीं आई। फिर से दबाइए और बोलिए। · We didn't catch that. Tap and try again, or pick your language below."}
              {startMsg === "mic" && "🎤 Microphone is blocked. Allow it in your browser settings, or pick your language below and type."}
              {startMsg === "error" &&
                (down
                  ? `${LANGUAGES[0].s.serviceDown} · ${LANGUAGES[1].s.serviceDown}`
                  : "Network is slow. Please try again, or pick your language below.")}
            </p>
          )}
        </section>

        <details className="group mt-8" open={startMsg !== ""}>
          <summary className="flex cursor-pointer list-none items-center justify-center gap-2 py-2 text-base font-medium text-teal-800">
            या अपनी भाषा चुनें · Or choose your language
            <span className="transition group-open:rotate-180" aria-hidden>
              ▾
            </span>
          </summary>
          <ul className="mt-3 grid grid-cols-2 gap-3" aria-label="Choose your language">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <button
                  onClick={() => start(l)}
                  className="flex h-full w-full flex-col items-start rounded-2xl border border-stone-200 bg-white px-4 py-3 text-left transition active:scale-[0.98] active:bg-teal-50"
                >
                  <span className="text-xl font-semibold text-stone-900">{l.native}</span>
                  <span className="mt-0.5 text-sm leading-snug text-stone-600">{l.s.tile}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>

        <p className="mt-8 text-center text-sm leading-relaxed text-stone-500">
          Boloo keeps nothing: no login, no records. Your voice is sent to Sarvam AI only to understand it. This
          helps your doctor; it is not a diagnosis.
        </p>
        {!clinic && (
          <a href="/about" className="mt-2 self-center py-2 text-sm text-teal-800 underline">
            About Boloo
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
              onClick={() => openCard(history, fields, lang)}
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
        onHear={() => say(`${fields.summaryLocal ?? ""} ${confirmed ? "" : lang.s.confirmQ}`.trim())}
        confirmed={confirmed}
        listening={status === "listening"}
        thinking={status === "thinking"}
        micBlocked={micBlocked}
        onYes={confirmYes}
        onChange={() => confirmChange()}
        onVoice={confirmByVoice}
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
          ← {lang.native} · <span className="underline">change</span>
        </button>
        <Progress turns={history.filter((t) => t.role === "patient").length} />
      </div>

      <section className="mt-6 flex-1" aria-live="polite">
        {ask === "private" && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-sm font-medium text-violet-900">
            🔒 {lang.s.privateNote}
          </p>
        )}
        {lastPatient && (
          <div className="mb-6 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-teal-50 px-4 py-3 text-lg text-teal-950">
            {lastPatient}
          </div>
        )}
        <p className="text-[1.65rem] font-medium leading-snug text-stone-900">{lastApp}</p>
{ask !== "private" && (
        <button
          onClick={() => say(lastApp)}
          disabled={busy || status === "listening"}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-base text-stone-700 disabled:opacity-40"
        >
          <SpeakerIcon /> {lang.s.again}
        </button>
        )}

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

        {down && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-lg font-medium text-red-900">
            {lang.s.serviceDown}
          </p>
        )}

        {micBlocked && (
          <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-base text-amber-900">
            🎤 {lang.s.micBlocked}{lang.code !== "en" && " · Microphone is blocked. Allow it in your browser, or type below."}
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
            <span
              ref={levelRef}
              aria-hidden
              className="absolute inset-0 rounded-full bg-current opacity-20 transition-transform duration-75"
            />
            {nudge && status !== "listening" && (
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

function MicIcon({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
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
