import { describe, expect, it } from "vitest";
import { extractJson, mergeFields, parseReply, patientTurns, toChatMessages } from "@/lib/intake";
import { getLanguage } from "@/lib/languages";

describe("parseReply", () => {
  it("parses clean JSON", () => {
    const r = parseReply('{"say":"Kab se?","done":false,"redFlag":null,"ask":null,"fields":{"complaint":"fever"}}');
    expect(r.say).toBe("Kab se?");
    expect(r.fields.complaint).toBe("fever");
  });

  it("survives code fences and chatter", () => {
    const r = parseReply('Sure!\n```json\n{"say":"Achha. Kitna dard hai, 1 se 5 mein?","ask":"severity","fields":{}}\n```');
    expect(r.ask).toBe("severity");
    expect(r.done).toBe(false);
  });

  it("handles braces inside strings", () => {
    expect(extractJson('x {"say":"a } b","fields":{}} y')).toEqual({ say: "a } b", fields: {} });
  });

  it("coerces severity strings and single associated", () => {
    const r = parseReply('{"say":"ok","fields":{"severity":"4","associated":"vomiting"}}');
    expect(r.fields.severity).toBe(4);
    expect(r.fields.associated).toEqual(["vomiting"]);
  });

  it("rejects replies with nothing to say", () => {
    expect(() => parseReply('{"say":"","fields":{}}')).toThrow();
    expect(() => parseReply("no json here")).toThrow();
  });
});

describe("mergeFields", () => {
  it("keeps earlier answers the model forgot", () => {
    const m = mergeFields({ complaint: "fever", duration: "3 days" }, { duration: null, severity: 3, associated: [] });
    expect(m).toEqual({ complaint: "fever", duration: "3 days", severity: 3 });
  });
});

describe("conversation helpers", () => {
  it("counts patient turns and maps roles", () => {
    const h = [
      { role: "app" as const, text: "Namaste" },
      { role: "patient" as const, text: "bukhar" },
    ];
    expect(patientTurns(h)).toBe(1);
    const msgs = toChatMessages(getLanguage("hi"), h);
    expect(msgs[0].role).toBe("system");
    expect(msgs[0].content).toContain("Hindi");
    expect(msgs.slice(1).map((m) => m.role)).toEqual(["assistant", "user", "system"]);
    expect(JSON.parse(msgs[1].content)).toEqual({ say: "Namaste" });
  });
});

import { parseFields } from "@/lib/intake";
describe("parseFields", () => {
  it("accepts a bare fields object or one wrapped in fields", () => {
    expect(parseFields('{"complaint":"cough","severity":"2"}')).toMatchObject({ complaint: "cough", severity: 2 });
    expect(parseFields('{"fields":{"duration":"1 week"}}')).toMatchObject({ duration: "1 week" });
  });
});

describe("severity detection", () => {
  it("shows faces when the model forgets ask", () => {
    expect(parseReply('{"say":"दर्द कितना है, 1 से 5 में से?","fields":{}}').ask).toBe("severity");
    expect(parseReply('{"say":"On a scale of 1 to 5, how bad?","fields":{}}').ask).toBe("severity");
    expect(parseReply('{"say":"Since how many days? 15?","fields":{}}').ask).toBeFalsy();
  });
});

import { asksSomething } from "@/lib/intake";
describe("asksSomething", () => {
  it("needs a question mark", () => {
    expect(asksSomething("कब से है?")).toBe(true);
    expect(asksSomething("अच्छा, तीन दिन से खांसी और बुखार है।")).toBe(false);
  });
});

import { cardRows } from "@/app/CardBody";
describe("cardRows", () => {
  it("hides fields the model filled with 'not asked'", () => {
    const rows = cardRows({ complaint: "fever", pregnancy: "not asked", age: "Unknown", allergies: "none" });
    expect(rows.map((r) => r[0])).toEqual(["Main complaint", "Allergies"]);
  });
});

import { fromDetected } from "@/lib/languages";
describe("fromDetected", () => {
  it("maps Sarvam's detected codes to our languages", () => {
    expect(fromDetected("ta-IN")?.code).toBe("ta");
    expect(fromDetected("hi-IN")?.code).toBe("hi");
    expect(fromDetected("od-IN")?.code).toBe("od");
    expect(fromDetected("or-IN")?.code).toBe("od");
    expect(fromDetected("fr-FR")).toBeNull();
    expect(fromDetected(null)).toBeNull();
  });
});

describe("severity detection in Indian languages", () => {
  it("shows faces when the question mentions five or faces", () => {
    expect(parseReply('{"say":"வலி எவ்வளவு கடுமையா இருக்கு? இந்த அஞ்சு முகத்துல எது?","fields":{}}').ask).toBe("severity");
    expect(parseReply('{"say":"দর্দ কতটা? পাঁচের মধ্যে বলুন।","fields":{}}').ask).toBe("severity");
    expect(parseReply('{"say":"कब से है?","fields":{}}').ask).toBeFalsy();
  });
});

import { dropDenied } from "@/lib/intake";
describe("dropDenied", () => {
  it("removes symptoms the patient denied", () => {
    expect(dropDenied({ associated: ["fever", "vomiting"], notes: "Denies fever." }).associated).toEqual(["vomiting"]);
    expect(dropDenied({ associated: ["cough", "fever"], notes: "Denies fever and cough" }).associated).toEqual([]);
    expect(dropDenied({ associated: ["vomiting"], notes: "Pain worse at night" }).associated).toEqual(["vomiting"]);
  });
});

describe("private questions", () => {
  it("flags pregnancy and period questions even if the model forgets", () => {
    expect(parseReply('{"say":"क्या आप गर्भवती हैं?","fields":{}}').ask).toBe("private");
    expect(parseReply('{"say":"When was your last period?","fields":{}}').ask).toBe("private");
    expect(parseReply('{"say":"கடைசி மாதவிடாய் எப்போது?","fields":{}}').ask).toBe("private");
    expect(parseReply('{"say":"Since when do you have fever?","fields":{}}').ask).toBeFalsy();
  });
  it("accepts a speaker note for family members", () => {
    expect(parseReply('{"say":"Beti ko kab se bukhar hai?","fields":{"speaker":"for their 6-year-old daughter"}}').fields.speaker).toContain("daughter");
  });
});

describe("faces only for severity questions", () => {
  it("drops a wrong severity flag on a temperature question", () => {
    expect(parseReply('{"say":"कितनी तेज़ बुखार है, मापा है?","ask":"severity","fields":{}}').ask).toBeFalsy();
    expect(parseReply('{"say":"दर्द कितना है, 1 से 5 में?","ask":"severity","fields":{}}').ask).toBe("severity");
  });
});

import { keepSpeakerOnlyIfSaid } from "@/lib/intake";
describe("keepSpeakerOnlyIfSaid", () => {
  const f = { speaker: "for their 3-year-old daughter" };
  it("keeps it when the patient mentioned family", () => {
    expect(keepSpeakerOnlyIfSaid(f, [{ role: "patient", text: "meri beti ko bukhar hai" }]).speaker).toBeTruthy();
    expect(keepSpeakerOnlyIfSaid(f, [{ role: "patient", text: "My mother has knee pain" }]).speaker).toBeTruthy();
    expect(keepSpeakerOnlyIfSaid(f, [{ role: "patient", text: "என் அம்மாவுக்கு காய்ச்சல்" }]).speaker).toBeTruthy();
  });
  it("drops a guessed speaker", () => {
    expect(keepSpeakerOnlyIfSaid(f, [{ role: "patient", text: "I have had a cough for a week" }, { role: "patient", text: "3" }]).speaker).toBeNull();
  });
});

import { dropUnaskedDenials } from "@/lib/intake";
describe("dropUnaskedDenials", () => {
  const h = (t: string) => [{ role: "app" as const, text: t }, { role: "patient" as const, text: "nahi" }];
  it("removes a denial that never came up", () => {
    expect(dropUnaskedDenials({ notes: "Denies blood in phlegm. Denies fever." }, h("Any blood in the phlegm?")).notes).toBe("Denies blood in phlegm.");
  });
  it("keeps denials asked in any language", () => {
    expect(dropUnaskedDenials({ notes: "Denies fever." }, h("क्या बुखार भी है?")).notes).toBe("Denies fever.");
    expect(dropUnaskedDenials({ notes: "Denies fever." }, h("காய்ச்சல் இருக்கா?")).notes).toBe("Denies fever.");
  });
  it("leaves other notes alone", () => {
    expect(dropUnaskedDenials({ notes: "Pain worse on stairs." }, h("Where is the pain?")).notes).toBe("Pain worse on stairs.");
  });
});

import { inOwnScript } from "@/lib/languages";
import { sensibleQuote } from "@/lib/intake";
describe("script and quote checks", () => {
  it("knows when a reply is in the right script", () => {
    expect(inOwnScript("hi", "अच्छा, कब से है?")).toBe(true);
    expect(inOwnScript("hi", "Achha, kab se hai?")).toBe(false);
    expect(inOwnScript("ta", "எப்போது முதல்?")).toBe(true);
    expect(inOwnScript("en", "Since when?")).toBe(true);
    expect(inOwnScript("en", "कब से?")).toBe(false);
  });
  it("replaces a filler quote with the first complaint", () => {
    const h = [{ role: "patient" as const, text: "teen din se pet ke neeche dard hai" }, { role: "patient" as const, text: "Bas itna hi." }];
    expect(sensibleQuote({ patientQuote: "Bas itna hi." }, h).patientQuote).toBe("teen din se pet ke neeche dard hai");
  });
});

import { keepSeverityOnlyIfRated } from "@/lib/intake";
describe("keepSeverityOnlyIfRated", () => {
  const p = (t: string) => ({ role: "patient" as const, text: t });
  const a = (t: string) => ({ role: "app" as const, text: t });
  it("drops a severity the model guessed from 'mild'", () => {
    const h = [a("வணக்கம், என்ன பிரச்சனை?"), p("ஒரு வாரமா இருமல், ராத்திரி லேசா காய்ச்சல்"), a("ஏதாவது மருந்து ஒவ்வாமை இருக்கா?"), p("பெனிசிலின் அலர்ஜி")];
    expect(keepSeverityOnlyIfRated({ severity: 2 }, h).severity).toBeNull();
  });
  it("keeps it when the app asked for a 1 to 5 rating", () => {
    expect(keepSeverityOnlyIfRated({ severity: 4 }, [a("दर्द कितना है, 1 से 5 में?"), p("4")]).severity).toBe(4);
    expect(keepSeverityOnlyIfRated({ severity: 3 }, [a("எவ்வளவு வலி, ஒன்று முதல் ஐந்து வரை?"), p("மூணு")]).severity).toBe(3);
  });
  it("keeps it when the patient rated it out of 5 unasked", () => {
    expect(keepSeverityOnlyIfRated({ severity: 4 }, [a("What is the problem?"), p("Headache, about 4 out of 5")]).severity).toBe(4);
    expect(keepSeverityOnlyIfRated({ severity: 3 }, [a("क्या तकलीफ़ है?"), p("pet dard 3/5 hai")]).severity).toBe(3);
  });
});
