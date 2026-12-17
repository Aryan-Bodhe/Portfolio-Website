#!/usr/bin/env node
/**
 * The site's icons, drawn from public/favicon.svg (the mark), for places that won't take an SVG:
 * - favicon.ico (32 × 32), for older browsers and tools that only look for /favicon.ico;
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

/** An .ico holding one PNG image: a 6-byte header, one 16-byte entry, then the PNG itself. */
function ico(png, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt8(0, 8); // no palette
  head.writeUInt8(0, 9);
  head.writeUInt16LE(1, 10); // colour planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18); // the PNG starts right after the entry
  return Buffer.concat([head, png]);
}

writeFileSync("public/favicon.ico", ico(await draw(32), 32));
writeFileSync("public/apple-touch-icon.png", await draw(180));
writeFileSync("public/icon-192.png", await draw(192));
writeFileSync("public/icon-512.png", await draw(512));
await browser.close();
console.log("public/favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png");
