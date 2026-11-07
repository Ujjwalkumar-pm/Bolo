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
    const r = parseReply('Sure!\n```json\n{"say":"Achha. Kitna dard hai?","ask":"severity","fields":{}}\n```');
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
