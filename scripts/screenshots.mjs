// Takes a screenshot of every tool in public/webdata.json and saves it to
// public/screenshots/<slug>.jpg, which the cards then use as their image.
//
//   npm run screenshots            only tools that don't have a screenshot yet
//   npm run screenshots -- --force retake all of them
//
// Uses the Chrome already installed on this machine (playwright-core does not
// download a browser).
import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  screenshotSlug,
  SCREENSHOT_DIR,
  SCREENSHOT_EXT,
} from "../src/utils/screenshot.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = path.join(root, "public", "webdata.json");
const outDir = path.join(root, "public", SCREENSHOT_DIR);
const force = process.argv.includes("--force");
const CONCURRENCY = 4;

// Buttons on cookie / consent banners we try to dismiss before the shot
const CONSENT_TEXT =
  /^(accept( all)?|agree|i agree|allow all|got it|ok|同意|接受|全部接受|我知道了)$/i;

async function dismissConsent(page) {
  try {
    const buttons = page.locator("button, a[role=button]");
    const count = Math.min(await buttons.count(), 50);
    for (let i = 0; i < count; i++) {
      const b = buttons.nth(i);
      const text = ((await b.innerText({ timeout: 500 })) || "").trim();
      if (CONSENT_TEXT.test(text) && (await b.isVisible())) {
        await b.click({ timeout: 1000 });
        await page.waitForTimeout(800);
        return;
      }
    }
  } catch {
    // No banner, or it went away on its own: nothing to do
  }
}

// Sites behind Cloudflare-style bot checks show a "checking your browser"
// page to automated browsers. Never save that as a screenshot: skip the site
// so its card keeps the hand-made image in its "img" field.
async function isBotCheck(page) {
  const title = await page.title().catch(() => "");
  if (/just a moment|attention required|請稍候/i.test(title)) return true;
  const text = await page
    .locator("body")
    .innerText({ timeout: 1000 })
    .catch(() => "");
  return /正在執行安全驗證|verify you are human|checking your browser|確認您是人類/i.test(
    text.slice(0, 2000),
  );
}

async function shoot(context, item) {
  const file = path.join(
    outDir,
    `${screenshotSlug(item.url)}.${SCREENSHOT_EXT}`,
  );
  if (!force) {
    try {
      await fs.access(file);
      return "skip";
    } catch {}
  }
  const page = await context.newPage();
  try {
    const response = await page.goto(item.url, {
      waitUntil: "load",
      timeout: 30000,
    });
    // 4xx/5xx: error pages (403 Forbidden, 404 Not Found...) are not worth keeping
    if (response && response.status() >= 400) {
      throw new Error(`HTTP ${response.status()}`);
    }
    // Single-page apps keep loading after "load": wait for the network to go quiet
    await page
      .waitForLoadState("networkidle", { timeout: 10000 })
      .catch(() => {});
    await page.waitForTimeout(2000); // let fonts, images and animations settle
    if (await isBotCheck(page)) {
      throw new Error("shows a bot-check page");
    }
    await dismissConsent(page);
    await page.screenshot({ path: file, type: "jpeg", quality: 75 });
    return "ok";
  } catch (err) {
    await fs.rm(file, { force: true }); // don't leave a stale or broken image behind
    throw err;
  } finally {
    await page.close();
  }
}

const data = JSON.parse(await fs.readFile(dataFile, "utf8"));
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 0.5, // 640x360 images: sharp enough for cards, small files
  locale: "zh-TW",
});

const queue = [...data];
const failed = [];
let done = 0;

async function worker() {
  while (queue.length) {
    const item = queue.shift();
    try {
      const result = await shoot(context, item);
      done++;
      console.log(`[${done}/${data.length}] ${result.padEnd(4)} ${item.name}`);
    } catch (err) {
      done++;
      failed.push(item);
      console.log(
        `[${done}/${data.length}] FAIL ${item.name}: ${err.message.split("\n")[0]}`,
      );
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
await browser.close();

// The site reads this list to know which tools have a screenshot
const files = (await fs.readdir(outDir))
  .filter((name) => name.endsWith(`.${SCREENSHOT_EXT}`))
  .map((name) => name.slice(0, -(SCREENSHOT_EXT.length + 1)))
  .sort();
await fs.writeFile(
  path.join(outDir, "index.json"),
  JSON.stringify(files, null, 2) + "\n",
);
console.log(`\n${files.length} screenshots listed in ${SCREENSHOT_DIR}/index.json`);

if (failed.length) {
  console.log(
    `\n${failed.length} failed; those cards keep using their "img" field:`,
  );
  failed.forEach((item) => console.log(`  - ${item.name}  ${item.url}`));
}
