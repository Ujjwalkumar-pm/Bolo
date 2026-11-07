// Drives the local Bataiye app in a phone-sized Chrome and saves screenshots.
const puppeteer = require("puppeteer-core");
const OUT = process.argv[2];
const BASE = "http://localhost:3456";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function idle(page) {
  // wait until the app is not "thinking" (mic/send buttons enabled)
  for (let i = 0; i < 60; i++) {
    const busy = await page.evaluate(() => !!document.querySelector("main .animate-bounce"));
    if (!busy) return;
    await sleep(500);
  }
}
async function clickText(page, text) {
  await page.evaluate((t) => {
    const b = [...document.querySelectorAll("button,a")].find((x) => x.textContent.includes(t));
    if (!b) throw new Error("no button " + t);
    b.click();
  }, text);
}
async function micMode(page) {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "बटन दबाइए और बोलिए" && x.className.includes("underline"));
    if (b) b.click();
  });
  await sleep(400);
}
async function answer(page, text) {
  for (let i = 0; i < 20 && !(await page.$("input")); i++) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "लिखकर बताइए");
      if (b) b.click();
    });
    await sleep(500);
  }
  await page.waitForSelector("input");
  await page.click("input", { clickCount: 3 });
  await page.type("input", text, { delay: 10 });
  const resp = page.waitForResponse((r) => r.url().includes("/api/turn"), { timeout: 40000 });
  await page.keyboard.press("Enter");
  await resp;
  await sleep(1000);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: "new",
    args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  // block voice playback calls to keep it fast; app falls back silently
  await page.setRequestInterception(true);
  page.on("request", (r) => (r.url().includes("/api/speak") ? r.respond({ status: 502, body: "{}" }) : r.continue()));
  await page.evaluateOnNewDocument(() => {
    const st = document.createElement("style");
    st.textContent = "nextjs-portal{display:none!important}";
    document.addEventListener("DOMContentLoaded", () => document.head.appendChild(st));
  });
  await page.evaluateOnNewDocument(() => { window.speechSynthesis && (window.speechSynthesis.speak = (u) => setTimeout(() => u.onend && u.onend(), 50)); });

  await page.goto(BASE + "/?clinic=0", { waitUntil: "networkidle0" });
  await sleep(800);
  await page.screenshot({ path: `${OUT}/01-pick.png` });

  await clickText(page, "हिंदी में बात करें");
  await sleep(1500);
  await page.screenshot({ path: `${OUT}/02-greet.png` });

  await clickText(page, "लिखकर बताइए");
  await answer(page, "do din se pet mein dard hai aur ulti ho rahi hai");
  await micMode(page);
  await page.screenshot({ path: `${OUT}/03-followup.png` });

  // keep answering until faces appear or 3 tries
  for (let i = 0; i < 3; i++) {
    const faces = await page.evaluate(() => !!document.querySelector('[aria-label="How bad is it, 1 to 5"]'));
    if (faces) break;
    await answer(page, i === 0 ? "bukhar nahi hai" : "haan, kal se");
  }
  await micMode(page);
  await page.screenshot({ path: `${OUT}/04-severity.png` });
  const faces = await page.evaluate(() => !!document.querySelector('[aria-label="How bad is it, 1 to 5"]'));
  if (faces) {
    const resp = page.waitForResponse((r) => r.url().includes("/api/turn"), { timeout: 40000 });
    await page.evaluate(() => document.querySelectorAll('[aria-label="How bad is it, 1 to 5"] button')[3].click());
    await resp; await sleep(1000);
  }
  else await answer(page, "4/5");
  await answer(page, "koi dawai nahi li");
  await answer(page, "nahi, koi allergy nahi");
  for (let i = 0; i < 3; i++) {
    const card = await page.evaluate(() => document.body.innerText.includes("For the doctor"));
    if (card) break;
    await answer(page, i === 0 ? "meri umar 34 saal hai, bas itna hi" : "bas itna hi");
  }
  for (let i = 0; i < 20; i++) {
    const prep = await page.evaluate(() => !!document.querySelector("article .animate-pulse"));
    if (!prep) break;
    await sleep(500);
  }
  await sleep(800);
  await page.screenshot({ path: `${OUT}/05-card.png` });
  await clickText(page, "Show QR code for the doctor");
  await sleep(1500);
  await page.evaluate(() => document.querySelector("figure").scrollIntoView({ block: "center" }));
  await sleep(400);
  await page.screenshot({ path: `${OUT}/06-card-qr.png` });

  // doctor link from the QR: rebuild it via the app's own encoder in-page
  const svgPresent = await page.evaluate(() => !!document.querySelector("figure svg"));
  console.log("qr", svgPresent);
  const qrPng = await (await page.$("figure svg")).screenshot({ path: `${OUT}/qr-only.png` });
  const { PNG } = require("pngjs");
  const jsQR = require("jsqr");
  const img = PNG.sync.read(require("fs").readFileSync(`${OUT}/qr-only.png`));
  const url = jsQR(new Uint8ClampedArray(img.data), img.width, img.height).data;
  const doc = await browser.newPage();
  await doc.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
  await doc.evaluateOnNewDocument(() => {
    const st = document.createElement("style");
    st.textContent = "nextjs-portal{display:none!important}";
    document.addEventListener("DOMContentLoaded", () => document.head.appendChild(st));
  });
  await doc.goto(url, { waitUntil: "networkidle0" });
  await sleep(800);
  await doc.screenshot({ path: `${OUT}/08-doctor.png` });
  await doc.close();

  // red flag
  await page.goto(BASE + "/?clinic=0", { waitUntil: "networkidle0" });
  await clickText(page, "हिंदी में बात करें");
  await sleep(800);
  await clickText(page, "लिखकर बताइए");
  await answer(page, "subah se seene mein dard ho raha hai aur saans phool rahi hai");
  await sleep(600);
  await page.screenshot({ path: `${OUT}/07-red.png` });

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
