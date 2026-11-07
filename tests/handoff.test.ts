import { describe, expect, it } from "vitest";
import { decodeHandoff, encodeHandoff } from "@/lib/handoff";

describe("card handoff", () => {
  const card = {
    lang: "ta",
    at: 1794083000000,
    redFlags: ["Chest pain"],
    fields: {
      complaint: "stomach ache and vomiting",
      duration: "2 days",
      severity: 4,
      associated: ["loose motions"],
      patientQuote: "ரெண்டு நாளா வயிறு வலி, வாந்தி வருது",
      summaryLocal: "உங்களுக்கு இரண்டு நாட்களாக வயிறு வலியும் வாந்தியும் இருக்கு.",
    },
  };

  it("round-trips a card, including Indian scripts", async () => {
    const token = await encodeHandoff(card);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(await decodeHandoff(token)).toEqual(card);
  });

  it("stays small enough for a phone-scannable QR code", async () => {
    const token = await encodeHandoff(card);
    expect(token.length).toBeLessThan(900);
  });

  it("rejects junk instead of crashing", async () => {
    expect(await decodeHandoff("not-a-card")).toBeNull();
    expect(await decodeHandoff("")).toBeNull();
  });
});
