#!/usr/bin/env node
/**
 * Share images (1200 × 630), the pictures a link unfurls into, drawn from the pages themselves:
 * - public/og.png, the default: the home page's first hero slide as it renders, with only the
 *   byline, the headline and the art kept, so the preview is the site's own first screen.
 * - public/og/<project>.png, one per case study, in the same layout: the byline, the project's
 *   name and the first sentence of its summary, and its drawing on the right.
 * Run against a preview server after a build, and again when the hero, the header or a project's
 * name, summary or art changes:
 *   make preview && node scripts/og.mjs [baseUrl]
 */
import { mkdirSync, readdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:4321";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });

/* A preview is shown at about half size in a feed, so the type is set a size up from the page's. */
const byline = `
  .header nav, .header .menu-open, .dock, .skip-link { display: none !important; }
  .header { padding-top: 48px !important; }
  .byline { font-size: 2rem !important; }
  .byline .role { font-size: 1.375rem !important; }
`;

async function shoot(path) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path });
  console.log(path);
}

await page.goto(base, { waitUntil: "networkidle" });
await page.addStyleTag({
  content: `${byline}
    .hero .controls, .hero .caption-wrap, .hero .sub, .hero .cta { display: none !important; }
    .hero .copy { bottom: 64px !important; }
    .hero .headline { font-size: 5.5rem !important; }
    /* The headline is set a size up here, so Lucy's spiral moves right to keep its yellow end
       and the dotted wait clear of it, as they are on the page. */
    .hero .art--loop svg:not(.portrait) { transform: translateX(220px); }
  `,
});
await shoot("public/og.png");

mkdirSync("public/og", { recursive: true });
const projects = readdirSync("src/content/projects").filter((f) => /\.mdx?$/.test(f)).map((f) => f.replace(/\.mdx?$/, ""));
for (const slug of projects) {
  await page.goto(`${base}/projects/${slug}/`, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `${byline}
      .back, .pin > :not(.thumb), .story, .next, footer, [data-case] ~ * { display: none !important; }
      /* The words, one block at the bottom left: the name, then the first sentence of the summary.
         A black halo keeps the letters clean where the drawing reaches behind them. */
      .case .head { position: absolute !important; left: 64px; bottom: 64px; width: 760px; margin: 0 !important;
        padding: 0 !important; z-index: 1; display: grid; gap: 20px; text-shadow: 0 0 .08em #000, 0 0 .2em #000, 0 0 .4em #000; }
      .case .head h1 { font-size: 5.5rem !important; text-wrap: balance; }
      .case .head .summary { font-size: 1.625rem !important; line-height: 1.3 !important; max-width: 34ch; margin: 0; }
      /* The drawing, whole, in the card's upper right, fading out toward the words. */
      .case .body { position: static !important; }
      .case .side { position: absolute !important; top: 0; right: 0; width: 66%; height: 80%; margin: 0 !important; }
      .case .pin { position: static !important; }
      .case .thumb { position: absolute !important; inset: 0 !important; width: auto !important; height: auto !important;
        max-width: none !important; margin: 0 !important;
        aspect-ratio: auto !important; background: none !important; border: 0 !important; border-radius: 0 !important;
        mask-image: linear-gradient(to right, transparent 0, #000 35%), linear-gradient(to top, transparent 0, #000 35%);
        mask-composite: intersect; }
      /* The card servicing agent's art is a solid card, not open lines: faded behind the name it
         read as a collision, so it gets a smaller box clear of the words, unfaded. */
      .case .side:has(.art--handoff) { width: 46%; height: 64%; top: 24px; right: 24px; }
      .case .side:has(.art--handoff) .thumb { mask-image: none; }
    `,
  });
  /* The summary joins the name (it sits in the write-up's column on the page), cut to its first
     sentence: the card is read at a glance. */
  await page.evaluate(() => {
    const s = document.querySelector(".case .summary");
    if (!s) return;
    s.textContent = s.textContent.split(/(?<=\.)\s/)[0];
    document.querySelector(".case .head")?.append(s);
  });
  await shoot(`public/og/${slug}.png`);
}
await browser.close();
