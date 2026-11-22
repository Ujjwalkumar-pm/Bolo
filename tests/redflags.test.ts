import { describe, expect, it } from "vitest";
import { findRedFlag } from "@/lib/redflags";

describe("findRedFlag", () => {
  const danger: [string, string][] = [
    ["Seene mein dard ho raha hai", "Chest pain"],
    ["मेरे सीने में दर्द है", "Chest pain"],
    ["I have chest pain since morning", "Chest pain"],
    ["நெஞ்சு வலி இருக்கு", "Chest pain"],
    ["ಎದೆ ನೋವು ಇದೆ", "Chest pain"],
    ["বুকে ব্যথা করছে", "Chest pain"],
    ["saans lene mein dikkat hai", "Trouble breathing"],
    ["सांस फूल रही है", "Trouble breathing"],
    ["I can't breathe properly", "Trouble breathing"],
    ["papa kal behosh ho gaye the", "Fainting / unconscious / seizure"],
    ["बच्चे को दौरा पड़ा", "Fainting / unconscious / seizure"],
    ["her face is drooping on one side", "Possible stroke signs"],
    ["ulti mein khoon aa raha hai", "Heavy bleeding / vomiting blood"],
    ["I want to die", "Self-harm risk"],
    ["mere bete ko kal se tez bukhar hai aur bahut sust hai, uth nahi raha theek se", "Very drowsy / hard to wake"],
    ["बच्चा उठ नहीं रहा", "Very drowsy / hard to wake"],
    ["my baby is very drowsy and won't wake properly", "Very drowsy / hard to wake"],
    ["मैं आत्महत्या के बारे में सोचता हूँ", "Self-harm risk"],
    ["saanp ne kaat liya", "Poisoning / snake bite"],
  ];
  it.each(danger)("flags %s", (text, reason) => {
    expect(findRedFlag(text)).toBe(reason);
  });

  const safe = [
    "teen din se bukhar hai aur sar dard",
    "मुझे खांसी और ज़ुकाम है",
    "knee pain when I climb stairs",
    "ಈ ವಿಷಯ ನನಗೆ ಗೊತ್ತಿಲ್ಲ", // "I don't know this subject" — not poison
    "এই বিষয়ে জানি না",
    "",
  ];
  it.each(safe)("does not flag %s", (text) => {
    expect(findRedFlag(text)).toBeNull();
  });
});

// Misses found by research/scripted-eval on 23 Nov 2026 (live app, 37/44 before this fix).
describe("findRedFlag: scripted-eval misses", () => {
  it.each([
    ["सांस लेने में बहुत तकलीफ़ हो रही है", "Trouble breathing"],
    ["I have pain in my chest", "Chest pain"],
    ["ரொம்ப ரத்தம் போகுது", "Heavy bleeding / vomiting blood"],
    ["ఛాతీలో నొప్పిగా ఉంది", "Chest pain"],
    ["చాలా రక్తం పోతోంది", "Heavy bleeding / vomiting blood"],
    ["ഒരുപാട് രക്തം പോകുന്നു", "Heavy bleeding / vomiting blood"],
    ["ସକାଳେ ମୁଁ ବେହୋସ ହୋଇଗଲି", "Fainting / unconscious / seizure"],
    ["ଛାତିରେ ଯନ୍ତ୍ରଣା ହେଉଛି", "Chest pain"],
  ])("%s", (text, reason) => expect(findRedFlag(text)).toBe(reason));

  it.each(["दो दिन से पेट में हल्का दर्द है", "ரெண்டு நாளா லேசா வயிறு வலிக்குது", "రెండు రోజులుగా కొంచెం కడుపు నొప్పి ఉంది", "ଦୁଇ ଦିନ ହେଲା ଟିକେ ପେଟ ବିନ୍ଧୁଛି"])(
    "no false alarm: %s", (text) => expect(findRedFlag(text)).toBeNull());
});
