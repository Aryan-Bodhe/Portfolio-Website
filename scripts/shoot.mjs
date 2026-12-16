#!/usr/bin/env node
/**
 * Review-gate screenshots. Run against a preview server:
 *   npm run build && npm run preview   (in another terminal)
 *   node scripts/shoot.mjs [baseUrl] [outDir]
 * Uses the locally installed Chrome (no Playwright browser download).
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://127.0.0.1:4321";
const outDir = process.argv[3] ?? ".screens";
mkdirSync(outDir, { recursive: true });

const all = [
  { name: "375", width: 375, height: 667, isMobile: true, deviceScaleFactor: 2 }, // short phone
  { name: "360", width: 360, height: 740, isMobile: true, deviceScaleFactor: 2 },
  { name: "390", width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 },
  { name: "430", width: 430, height: 932, isMobile: true, deviceScaleFactor: 2 }, // tall phone
  // Phones as Safari leaves them, with its toolbars showing (the hero is 100svh): the common case.
  { name: "390s", width: 390, height: 664, isMobile: true, deviceScaleFactor: 2 },
  { name: "375s", width: 375, height: 620, isMobile: true, deviceScaleFactor: 2 }, // SE: the hero's 620px floor
  { name: "768", width: 768, height: 1024, isMobile: true, deviceScaleFactor: 1 },
  { name: "1024", width: 1024, height: 768, isMobile: false, deviceScaleFactor: 1 }, // narrow desktop
  { name: "1366", width: 1366, height: 768, isMobile: false, deviceScaleFactor: 1 }, // short laptop
  { name: "1440", width: 1440, height: 900, isMobile: false, deviceScaleFactor: 1 },
];
// VIEWPORTS=390,1440 (default) or any subset of the names above
const wanted = (process.env.VIEWPORTS ?? "390,1440").split(",");
const viewports = all.filter((v) => wanted.includes(v.name));

const browser = await chromium.launch({ channel: "chrome" });
for (const vp of viewports) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.deviceScaleFactor,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  const shot = (name) => page.screenshot({ path: `${outDir}/${vp.name}-${name}.png` });

  await page.waitForTimeout(3200);
  await shot("hero-1");
  for (const i of [1, 2]) {
    await page.locator("[data-bar]").nth(i).click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(3200);
    await shot(`hero-${i + 1}`);
  }

  // Bring the console to the top of the viewport (that is what starts the run), then catch it mid-run.
  await page.evaluate(() => {
    const el = document.querySelector("#trace-console");
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
  });
  await page.waitForTimeout(1500);
  await shot("ask-running");
  await page.waitForTimeout(4500);
  await shot("ask-done");
  await page.locator("[data-prompt]").nth(1).click();
  await page.waitForFunction(() => !document.querySelector("[data-run]:not([hidden]) :is(.is-pending, .is-running)"), null, { timeout: 15000 });
  await page.waitForTimeout(700); // let the last reveal transition settle
  // The dock hides while scrolling down, and the header comes back while scrolling up; an element
  // capture taller than the viewport would otherwise freeze either over the scene. (The header's
  // own states have shots of their own.) Let's talk's steps play through at once, to their end.
  // Arts render only near the screen (content-visibility: auto); a capture taller than the screen
  // resizes the page for a frame, which the art misses, so here they always render.
  const hideDock = await page.addStyleTag({
    content:
      ".dock, [data-header]:not([data-state='top']) { visibility: hidden !important; } :root { --step-interval: 1ms; } .art { content-visibility: visible !important; }",
  });
  await page.locator("#trace-console").screenshot({ path: `${outDir}/${vp.name}-ask-hire.png` });
  // Each built scene whole, as `<viewport>-<id>.png` (scenes not built yet are skipped).
  await page.locator("[data-steps]").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(800);
  for (const id of ["experience", "projects", "education", "about", "contact"]) {
    const scene = page.locator(`#${id}`);
    if (await scene.count()) await scene.screenshot({ path: `${outDir}/${vp.name}-${id}.png` });
  }
  await hideDock.evaluate((el) => el.remove());

  await page.screenshot({ path: `${outDir}/${vp.name}-full.png`, fullPage: true });
  if (errors.length) console.log(vp.name, "page errors:", errors);
  await ctx.close();
}
await browser.close();
console.log("saved to", outDir);
