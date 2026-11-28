import { describe, expect, it } from "vitest";
import { severityFromWords, yesNo } from "../src/lib/answers";

describe("severityFromWords", () => {
  it.each([
    ["bahut zyada", 5],
    ["बहुत ज़्यादा दर्द है", 5],
    ["bardasht nahi hota", 5],
    ["very bad", 5],
    ["zyada hai", 4],
    ["theek thaak", 3],
    ["thoda sa", 2],
    ["halka hai", 2],
    ["bahut halka", 1],
    ["ரொம்ப அதிகம்", 5],
  ])("%s -> %i", (text, n) => expect(severityFromWords(text)).toBe(n));

  it("leaves numbers and unrelated answers alone", () => {
    expect(severityFromWords("4/5")).toBeNull();
    expect(severityFromWords("teen din se")).toBeNull();
    expect(severityFromWords("halka bukhar hai")).toBeNull();
    expect(severityFromWords("thoda sa sar dard aur khansi")).toBeNull();
    expect(severityFromWords("bahut zyada dard hai")).toBe(5);
  });
});

describe("yesNo", () => {
  it.each([
    ["haan", "yes"],
    ["हाँ, सही है", "yes"],
    ["yes that's right", "yes"],
    ["ஆமாம்", "yes"],
    ["nahi", "no"],
    ["theek nahi hai", "no"],
    ["badalna hai", "no"],
    ["இல்லை", "no"],
    ["nahi, bukhar chaar din se hai, teen se nahi", "other"],
    ["meri umar 45 saal hai", "other"],
    ["", "other"],
  ])("%s -> %s", (text, want) => expect(yesNo(text)).toBe(want));
});

import { needsAge } from "../src/lib/intake";
describe("needsAge", () => {
  const app = (text: string) => ({ role: "app" as const, text });
  const pt = (text: string) => ({ role: "patient" as const, text });
  it("asks when nobody mentioned age", () => expect(needsAge([app("क्या तकलीफ़ है?"), pt("bukhar hai")], {})).toBe(true));
  it("skips when the model already asked", () => expect(needsAge([app("आपकी उम्र कितनी है?"), pt("pata nahi")], {})).toBe(false));
  it("skips when the patient said it", () => expect(needsAge([pt("meri beti 6 saal ki hai, bukhar hai")], {})).toBe(false));
  it("skips when the field is filled", () => expect(needsAge([], { age: "40" })).toBe(false));
});

import { keepSpeakerOnlyIfSaid } from "../src/lib/intake";
describe("keepSpeakerOnlyIfSaid", () => {
  const pt = (text: string) => ({ role: "patient" as const, text });
  it("keeps 'my six-year-old daughter'", () =>
    expect(keepSpeakerOnlyIfSaid({ speaker: "for their daughter" }, [pt("My six-year-old daughter has fever")]).speaker).toBe("for their daughter"));
  it("keeps Tamil ponnu", () =>
    expect(keepSpeakerOnlyIfSaid({ speaker: "for their daughter" }, [pt("என் ஆறு வயசு பொண்ணுக்கு காய்ச்சல்")]).speaker).toBe("for their daughter"));
});

describe("speaker fallback", () => {
  const pt = (text: string) => ({ role: "patient" as const, text });
  it("fills it when the model left it out", () =>
    expect(keepSpeakerOnlyIfSaid({}, [pt("My six-year-old daughter has fever")]).speaker).toBe("for their daughter"));
  it("Hindi", () => expect(keepSpeakerOnlyIfSaid({}, [pt("meri beti ko bukhar hai")]).speaker).toBe("for their daughter"));
  it("stays empty for the patient themselves", () => expect(keepSpeakerOnlyIfSaid({}, [pt("mujhe bukhar hai")]).speaker).toBeUndefined());
});

import { fillAllergyNone } from "../src/lib/intake";
describe("fillAllergyNone", () => {
  const pt = (text: string) => ({ role: "patient" as const, text });
  const app = (text: string) => ({ role: "app" as const, text });
  it.each([
    "रोज़ बीपी की गोली लेता हूँ, एलर्जी नहीं है",
    "I take a BP tablet daily. No allergies.",
    "தினமும் பிபி மாத்திரை சாப்பிடறேன், அலர்ஜி இல்ல",
    "রোজ প্রেশারের ওষুধ খাই, অ্যালার্জি নেই",
  ])("%s", (text) => expect(fillAllergyNone({}, [pt(text)]).allergies).toBe("none known"));
  it("bare no after the question", () => expect(fillAllergyNone({}, [app("किसी दवा से एलर्जी है?"), pt("nahi")]).allergies).toBe("none known"));
  it("does not invent it", () => expect(fillAllergyNone({}, [pt("penicillin se allergy hai")]).allergies).toBeUndefined());
  it("keeps a real allergy", () => expect(fillAllergyNone({ allergies: "penicillin" }, [pt("no")]).allergies).toBe("penicillin"));
});

import { needsSeverity, looksLikeSeverityQuestion } from "../src/lib/intake";
import { LANGUAGES } from "../src/lib/languages";
describe("needsSeverity", () => {
  const pt = (text: string) => ({ role: "patient" as const, text });
  const app = (text: string) => ({ role: "app" as const, text });
  it("asks when never rated", () => expect(needsSeverity([pt("pet dard")], {})).toBe(true));
  it("skips when asked", () => expect(needsSeverity([app("1 से 5 में कितना?"), pt("pata nahi")], {})).toBe(false));
  it("skips when rated", () => expect(needsSeverity([pt("4/5")], {})).toBe(false));
  it("every language's own question shows the faces", () => {
    for (const l of LANGUAGES) expect(looksLikeSeverityQuestion(l.s.askSeverity), l.code).toBe(true);
  });
});

import { unsafeWomansQuestion } from "../src/lib/intake";
describe("unsafeWomansQuestion", () => {
  const pt = (text: string) => ({ role: "patient" as const, text });
  it("blocks pregnancy question for unknown gender", () =>
    expect(unsafeWomansQuestion("आप गर्भवती तो नहीं हैं?", [pt("do din se pet dard"), pt("Crocin li thi")])).toBe(true));
  it("allows it when she said so", () =>
    expect(unsafeWomansQuestion("आखिरी पीरियड कब आया था?", [pt("main bahut thak gayi hoon, pet ke neeche dard")])).toBe(false));
  it("ignores other questions", () => expect(unsafeWomansQuestion("कितने दिन से?", [])).toBe(false));
});
