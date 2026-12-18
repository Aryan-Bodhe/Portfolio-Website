#!/usr/bin/env node
/**
 * The site's icons, drawn from public/favicon.svg (the mark), for places that won't take an SVG:
 * - favicon.ico (32 × 32 and 48 × 48), for older browsers and tools that only look for /favicon.ico,
 *   and for Google's search results, which show a site's icon only if it is a multiple of 48 px;
 * - apple-touch-icon.png (180 × 180), when someone adds the site to an iPhone's home screen;
 * - icon-192.png and icon-512.png, for Android and site.webmanifest.
 * The mark's black square fills each icon to its edges, as iOS and Android round the corners
 * themselves. Run it again whenever favicon.svg changes: node scripts/icons.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const svg = readFileSync("public/favicon.svg", "utf8");
const browser = await chromium.launch({ channel: "chrome" });

async function draw(size) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:#000}svg{display:block;width:${size}px;height:${size}px}</style>` +
      svg.replace(/rx="[^"]*"/, 'rx="0"'),
  );
  const png = await page.screenshot({ type: "png" });
  await page.close();
  return png;
}

/** An .ico holding PNG images: a 6-byte header, a 16-byte entry for each, then the PNGs. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ png, size }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt8(0, at + 2); // no palette
    head.writeUInt8(0, at + 3);
    head.writeUInt16LE(1, at + 4); // colour planes
    head.writeUInt16LE(32, at + 6); // bits per pixel
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.png)]);
}

const sizes = [32, 48];
writeFileSync("public/favicon.ico", ico(await Promise.all(sizes.map(async (size) => ({ png: await draw(size), size })))));
writeFileSync("public/apple-touch-icon.png", await draw(180));
writeFileSync("public/icon-192.png", await draw(192));
writeFileSync("public/icon-512.png", await draw(512));
await browser.close();
console.log("public/favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png");
