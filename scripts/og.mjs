#!/usr/bin/env node
/**
 * The default share image (public/og.png, 1200 × 630): the home page's first hero slide as it
 * renders, with only the byline, the headline and the art kept, so the preview a link unfurls into
 * is the site's own first screen. Run against a preview server after a build:
 *   make preview && node scripts/og.mjs [baseUrl]
 * Run it again when the first slide or the header changes.
 */
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await page.goto(base, { waitUntil: "networkidle" });
await page.addStyleTag({
  content: `
    .header nav, .dock, .hero .controls, .hero .caption-wrap, .hero .sub, .hero .cta, .skip-link { display: none !important; }
    .hero .copy { bottom: 64px !important; }
    /* A preview is shown at about half size in a feed: type a size up from the page's. */
    .hero .headline { font-size: 5.5rem !important; }
    .header { padding-top: 48px !important; }
    .byline { font-size: 2rem !important; }
    .byline .role { font-size: 1.375rem !important; }
  `,
});
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("public/og.png");
