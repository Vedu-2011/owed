// Takes the app screenshots that the gallery cards (reply writer, packet, check-up, phone, Oklahoma) put inside their frame.
// Run with the app running:  BASE_URL=http://localhost:3039 node scripts/gallery-cards/shots.ts
// Writes docs/gf/gallery-cards/shots/*.png (committed, so render.ts works without a server).
// ext-card.png (card 5) is the picture tests/extension/ext.spec.ts takes of the Chrome extension on ProPublica (docs/gallery/ext-1.png),
// cropped below ProPublica's banner with PIL: crop (32, 315, 772, 760). ext.png is an older hand-taken one, not used on a card.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/gallery-cards/shots");
const BASE = process.env.BASE_URL ?? "http://localhost:3039";
// The real example group used across the Devpost (same EIN as docs/gf/fill.ts).
const EXAMPLE_EIN = "770039617";
const CHECKUP_IDS = ["address", "checks", "handoff", "search", "closed", "refunds", "fee"];
// Answers for the check-up picture: a mix, so the to-do list has a few items (not all seven).
const CHECKUP_NO = new Set(["checks", "search", "fee"]);

async function shoot(page: Page, file: string, locator?: string, pad = 24) {
  // Hide the Next.js dev-mode badge (bottom-left) so pictures show the page as a visitor sees it.
  await page.addStyleTag({ content: "nextjs-portal{display:none !important} header{position:static !important}" });
  const target = path.join(OUT, file);
  if (!locator) {
    await page.screenshot({ path: target });
  } else {
    // Element pictures leave out the site menu so it never shows as a cut-off strip at the top.
    await page.addStyleTag({ content: "header.print\\:hidden{display:none !important}" });
    // A little page around the element, so its edges are not cut off.
    const box = await page.locator(locator).first().boundingBox();
    if (!box) throw new Error(`Cannot see ${locator} for ${file}`);
    // boundingBox is measured from the visible window; a full-page clip is measured from the top of the page.
    const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const x = Math.max(0, box.x + scroll.x - pad);
    const y = Math.max(0, box.y + scroll.y - pad);
    await page.screenshot({ path: target, fullPage: true, clip: { x, y, width: box.width + 2 * pad, height: box.height + 2 * pad } });
  }
  console.log("wrote", file);
}

// The top of the one verdict box (CSS pixels at 1280 wide): label, "Stop", what you keep, and the first bullet
// ("They want 25% … $197.13 more than the law allows"). It stops right above that bullet's source line.
const THUMB_SHOT_HEIGHT = 284;
// Space above the verdict box in the phone picture (CSS pixels).
const PHONE_TOP_PAD = 16;

// Picture of the top part of an element (the verdict section is very long; the thumbnail needs only its top).
async function shootTop(page: Page, file: string, locator: string, height: number, pad = 24) {
  await page.addStyleTag({ content: "nextjs-portal{display:none !important} header{position:static !important}" });
  await page.locator(locator).first().scrollIntoViewIfNeeded();
  const box = await page.locator(locator).first().boundingBox();
  if (!box) throw new Error(`Cannot see ${locator} for ${file}`);
  const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
  await page.screenshot({
    path: path.join(OUT, file),
    fullPage: true,
    clip: { x: Math.max(0, box.x + scroll.x - pad), y: Math.max(0, box.y + scroll.y - pad), width: box.width + 2 * pad, height: Math.min(box.height, height) + pad },
  });
  console.log("wrote", file);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    const desk = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });

    // The thumbnail's tilted picture: the live /check verdict for the real example group.
    // ONLY=thumb BASE_URL=https://owed-ashen.vercel.app node scripts/gallery-cards/shots.ts  → just this one.
    // Only taken with ONLY=thumb, so a local gallery refresh never swaps the live picture for an unreleased build.
    if (process.env.ONLY === "thumb") {
      await desk.goto(`${BASE}/check?org=${EXAMPLE_EIN}`, { waitUntil: "networkidle" });
      await desk.getByTestId("sample-overCap").click();
      await desk.getByTestId("verdict").waitFor();
      await desk.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await shootTop(desk, "thumb-check.png", "[data-testid=check-result]", THUMB_SHOT_HEIGHT);
      return;
    }

    await desk.goto(`${BASE}/check/packet?org=${EXAMPLE_EIN}`, { waitUntil: "networkidle" });
    await desk.getByTestId("packet-total").waitFor();
    await shoot(desk, "packet.png", "[data-testid=packet]");

    await desk.goto(`${BASE}/check`, { waitUntil: "networkidle" });
    await desk.getByTestId("sample-overCap").click();
    await desk.getByTestId("reply-writer").waitFor();
    await desk.getByTestId("reply-writer").scrollIntoViewIfNeeded();
    await desk.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    // No padding here: the box around the reply writer has orange side edges that looked like a frame bug in card 04.
    await shoot(desk, "reply.png", "[data-testid=reply-writer]", 0);

    const phone = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
    await phone.goto(`${BASE}/checkup`, { waitUntil: "networkidle" });
    for (const id of CHECKUP_IDS) await phone.getByTestId(`q-${id}-${CHECKUP_NO.has(id) ? "no" : "yes"}`).check();
    await phone.getByTestId("checkup-tips").waitFor();
    await shoot(phone, "checkup.png", "[data-testid=checkup-result]");

    await phone.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await shoot(phone, "phone-home.png");
    await phone.goto(`${BASE}/org/${EXAMPLE_EIN}`, { waitUntil: "networkidle" });
    await shoot(phone, "phone-org.png");
    await phone.goto(`${BASE}/check?org=${EXAMPLE_EIN}`, { waitUntil: "networkidle" });
    await phone.getByTestId("sample-overCap").click();
    await phone.getByTestId("verdict").waitFor();
    // Start the picture at the top of the verdict box, so the card shows the label, "Stop", what you keep and the
    // first bullet ("They want 25% … $197.13 more than the law allows") above its bottom fade (MOCK-JUDGES-6 #5).
    await phone.evaluate((pad) => {
      const box = document.querySelector("[data-testid=check-result]");
      if (!box) throw new Error("No check-result box on /check");
      window.scrollTo(0, box.getBoundingClientRect().top + window.scrollY - pad);
    }, PHONE_TOP_PAD);
    // Drop the keyboard focus ring the click leaves, so the picture shows what a reader sees.
    await phone.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await shoot(phone, "phone-check.png");

    await desk.goto(`${BASE}/ok`, { waitUntil: "networkidle" });
    await shoot(desk, "ok.png", "main");
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
