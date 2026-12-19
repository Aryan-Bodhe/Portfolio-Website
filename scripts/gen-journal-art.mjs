#!/usr/bin/env node
/**
 * Draws the journal's art: the view north from Rohtang Pass (32.3716 N, 77.2466 E, 3,974 m) at
 * 00:30 IST on 11 May 2024, the night the strongest solar storm in twenty years carried the
 * northern lights as far south as Ladakh. The ridges and the stars are real; the aurora's shape is
 * drawn (no record of it from here exists), as rays low over the northern ridges, in folds.
 *
 * Sources, downloaded into local/night/ (gitignored) the first time:
 * - elevation: AWS Terrain Tiles (terrarium PNGs, zoom 11), here from SRTM (public domain);
 * - stars: the HYG database v4.1 by David Nash (CC BY-SA 4.0), every star to magnitude 7.6.
 *   The star positions in the output are adapted from it, so the output is shared under
 *   CC BY-SA 4.0 too, and the page credits HYG in the art's caption.
 *
 * The drawing: a panorama 110° wide from due north, heights drawn taller near the horizon and less
 * so higher up (one curve for the land and the sky), the sky running up to 62° so a tall screen
 * still has stars to its top. The page sets it by its skyline (`low` and `rise`), just above the
 * heading, and keeps the middle 79% of the width.
 *
 * It comes in layers so the browser can play it without repainting (as one drawing of ~4,000 shapes,
 * every twinkling star and moving strip of light repainted the whole of it, every frame):
 *   land     the ridges, far to near, and the skyline: one svg, still once it has drawn in
 *   stars    the steady stars in five brightness steps, each fading in as one svg
 *   twinkle  the twinkling stars, each its own small box
 *   strips   the aurora in strips 2.5° wide, each its own svg in a box the page moves
 * Rays and stars stop at the skyline, so nothing needs the land to hide it.
 *
 * Writes src/assets/art/journal-aurora.json (committed).   npm run art:journal
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cache = join(root, "local/night");
const W = 1920, H = 1080;
const f = (n) => Math.round(n * 10) / 10;
const deg = 180 / Math.PI, rad = Math.PI / 180;

const [LAT, LON] = [32.3716, 77.2466];
const NIGHT = Date.parse("2024-05-11T00:30:00+05:30");
const MAX_MAG = 7.6;

/* ---------------------------------------------------------------- data */
const Z = 11, TILES = 2 ** Z;
const tileOf = (lat, lon) => {
  const l = lat * rad;
  return [((lon + 180) / 360) * TILES, ((1 - Math.log(Math.tan(l) + 1 / Math.cos(l)) / Math.PI) / 2) * TILES];
};
async function fetchRetry(url) {
  for (let k = 0; ; k++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (k === 3) throw e;
      await new Promise((r) => setTimeout(r, 800));
    }
  }
}
async function ensureData() {
  mkdirSync(join(cache, "tiles"), { recursive: true });
  // 11 × 11 tiles around the pass: about 90 km in every direction
  const [cx, cy] = tileOf(LAT, LON).map(Math.floor);
  const jobs = [];
  for (let x = cx - 5; x <= cx + 5; x++)
    for (let y = cy - 5; y <= cy + 5; y++) {
      const file = join(cache, "tiles", `${Z}-${x}-${y}.png`);
      if (!existsSync(file)) jobs.push(async () => writeFileSync(file, await fetchRetry(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`)));
    }
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((j) => j()));
  const hyg = join(cache, "hygdata_v41.csv");
  if (!existsSync(hyg)) writeFileSync(hyg, await fetchRetry("https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv"));
}
await ensureData();

// elevation (m) anywhere in the tiles, bilinear
const tiles = new Map();
for (const name of readdirSync(join(cache, "tiles"))) {
  const [, x, y] = name.replace(".png", "").split("-").map(Number);
  const { data, info } = await sharp(join(cache, "tiles", name)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const e = new Float32Array(256 * 256);
  for (let i = 0; i < 256 * 256; i++) e[i] = data[i * info.channels] * 256 + data[i * info.channels + 1] + data[i * info.channels + 2] / 256 - 32768;
  tiles.set(`${x},${y}`, e);
}
const cell = (gx, gy) => {
  const tx = Math.floor(gx / 256), ty = Math.floor(gy / 256);
  const t = tiles.get(`${tx},${ty}`);
  return t ? t[(gy - ty * 256) * 256 + (gx - tx * 256)] : NaN;
};
const elev = (lat, lon) => {
  const [tx, ty] = tileOf(lat, lon);
  const gx = tx * 256, gy = ty * 256, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  return (cell(x0, y0) * (1 - fx) + cell(x0 + 1, y0) * fx) * (1 - fy) + (cell(x0, y0 + 1) * (1 - fx) + cell(x0 + 1, y0 + 1) * fx) * fy;
};

// stars: [ra°, dec°, V], in the catalogue's order (the Sun, entry 0, left out)
const stars = [];
{
  const [head, ...rows] = readFileSync(join(cache, "hygdata_v41.csv"), "utf8").trim().split(/\r?\n/);
  const keys = head.split(",").map((k) => k.replaceAll('"', ""));
  const [iId, iRa, iDec, iMag] = ["id", "ra", "dec", "mag"].map((k) => keys.indexOf(k));
  for (const r of rows) {
    const c = r.split(",");
    const v = Number(c[iMag]);
    if (c[iId] === "0" || !(v <= MAX_MAG)) continue;
    stars.push({ ra: Number(c[iRa]) * 15, dec: Number(c[iDec]), v });
  }
}

/* ---------------------------------------------------------------- the frame */
const AZ0 = 0, FOV = 110, HY = 640, EXAG = 2.5, H0 = 10;
const P = W / FOV;
const g = (alt) => P * (alt + (EXAG - 1) * H0 * Math.tanh(alt / H0));
const yOf = (alt) => HY - g(alt);
const xOf = (az) => ((((az - (AZ0 + FOV / 2)) % 360) + 540) % 360 - 180) / FOV * W + W / 2;
const Y0 = Math.floor(HY - g(62));
const XL = Math.round(W * 0.106), XR = W - XL, WB = XR - XL, HT = H - Y0;
const px = (x) => +(((x - XL) / WB) * 100).toFixed(3); // % of the frame's width
const py = (y) => +(((y - Y0) / HT) * 100).toFixed(3); // % of its height

// Douglas–Peucker
const simplify = (pts, tol) => {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)];
  let dmax = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const d = Math.abs((b[1] - a[1]) * x - (b[0] - a[0]) * y + b[0] * a[1] - b[1] * a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > dmax) [dmax, idx] = [d, i];
  }
  return dmax > tol ? [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)] : [a, b];
};

/* ---------------------------------------------------------------- the land */
// For each column of the view, the highest angle the terrain reaches within each of 34 distance
// bands (400 m to 90 km, logarithmic), with the earth's curve and refraction (k = 0.13).
const eye = elev(LAT, LON) + 2;
const R = 6371000, K = 0.87;
const COLS = W / 2 + 1, BANDS = 34;
const edges = Array.from({ length: BANDS + 1 }, (_, i) => 400 * (90000 / 400) ** (i / BANDS));
const prof = Array.from({ length: BANDS }, () => new Float32Array(COLS).fill(-60));
for (let c = 0; c < COLS; c++) {
  const az = (AZ0 + (c / (COLS - 1)) * FOV) * rad;
  let b = 0;
  for (let d = 60; d < 90000; d += Math.max(25, d * 0.004)) {
    const h = elev(LAT + (d * Math.cos(az)) / 111320, LON + (d * Math.sin(az)) / (111320 * Math.cos(LAT * rad)));
    if (Number.isNaN(h)) break;
    while (b < BANDS - 1 && d > edges[b + 1]) b++;
    if (d < edges[0]) continue;
    const ang = Math.atan2(h - eye - (d * d * K) / (2 * R), d) * deg;
    if (ang > prof[b][c]) prof[b][c] = ang;
  }
}
const skyAlt = Float32Array.from({ length: COLS }, (_, c) => Math.max(...prof.map((p) => p[c])));
const skyY = (x) => { const c = Math.round(x / 2); return c < 0 || c >= COLS ? H : yOf(skyAlt[c]); };
const visible = ([x, y], pad = 3) => x > XL - 30 && x < XR + 30 && y > Y0 - 30 && y < skyY(x) - pad;
// a line kept to the frame, with one point past each edge so it runs on out of sight
const toFrame = (pts) => {
  const i = pts.findIndex((p) => p[0] >= XL), j = pts.findLastIndex((p) => p[0] <= XR);
  return pts.slice(Math.max(0, i - 1), Math.min(pts.length, j + 2));
};

let land = "";
for (let b = BANDS - 1; b >= 0; b--) {
  const pts = toFrame(simplify(Array.from(prof[b], (a, c) => [c * 2, Math.min(H + 20, yOf(Math.max(a, -40)))]), 0.6));
  const t = b / (BANDS - 1);
  land += `<path class="ridge" style="--i:${BANDS - 1 - b};--o:${(0.06 + t ** 1.4 * 0.5).toFixed(3)};--w:${(1.2 + t * 1.3).toFixed(2)}" d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}L${pts.at(-1)[0]} ${H + 20}L${pts[0][0]} ${H + 20}Z"/>`;
}
const sk = toFrame(simplify(Array.from(skyAlt, (a, c) => [c * 2, yOf(a)]), 0.5));
land += `<path class="skyline" pathLength="1" d="M${sk.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}"/>`;
const ys = sk.filter((p) => p[0] >= XL && p[0] <= XR).map((p) => p[1]);
// the skyline as drawn, at any x
const skyAt = (x) => {
  let i = sk.findIndex((p) => p[0] >= x);
  if (i <= 0) return sk[Math.max(0, i)][1];
  const [a, b] = [sk[i - 1], sk[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const low = (Math.max(...ys) - Y0) / HT, top = (Math.min(...ys) - Y0) / HT;

/* ---------------------------------------------------------------- the night */
// Local sidereal time (degrees) from the mean sidereal time at Greenwich.
const lst = (t) => (((280.46061837 + 360.98564736629 * (t / 86400000 + 2440587.5 - 2451545)) % 360) + LON + 360) % 360;
const LST = lst(NIGHT);
const place = (s) => {
  const Hh = (LST - s.ra) * rad, d = s.dec * rad, p = LAT * rad;
  const v = [-Math.cos(d) * Math.sin(Hh), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(Hh) * Math.sin(p), Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(Hh) * Math.cos(p)];
  return [xOf(((Math.atan2(v[0], v[1]) * deg) + 360) % 360), yOf(Math.asin(v[2]) * deg)];
};
let seed = 7;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

// Steady stars by brightness step; within a step, one path per tenth of a magnitude, each star a
// dot (a zero-length line with round ends, as wide as the star). Twinkling stars on their own.
const STEPS = [2.5, 4, 5.5, 6.6, 99];
const size = (v) => ({ o: Math.min(1, Math.max(0.34, 1 - ((v + 1.5) / 9) * 0.7)), r: Math.min(3.4, Math.max(0.95, 3.4 - (v + 1.5) * 0.32)) });
const steps = STEPS.map(() => ({ groups: new Map(), bs: [] }));
const twinkle = [];
for (const s of stars) {
  const p = place(s);
  if (!visible(p)) continue;
  const b = Math.max(0, s.v + 1.5);
  if (s.v < 5.2 && rand() < 0.75) {
    const { o, r } = size(s.v);
    // [left %, top %, width %, opacity, brightness, period s, start offset s]
    twinkle.push([px(p[0] - r), py(p[1] - r), +(((2 * r) / WB) * 100).toFixed(3), +o.toFixed(2), +b.toFixed(2), +(2.4 + rand() * 3.6).toFixed(1), +(rand() * 3).toFixed(1)]);
  } else {
    const st = steps[STEPS.findIndex((m) => s.v < m)];
    const q = Math.round(s.v * 10) / 10;
    st.groups.set(q, (st.groups.get(q) ?? "") + `M${f(p[0])} ${f(p[1])}h0`);
    st.bs.push(b);
  }
}
const starSteps = steps.map((st) => ({
  b: +(st.bs.reduce((a, x) => a + x, 0) / Math.max(1, st.bs.length)).toFixed(2),
  paths: [...st.groups].map(([v, d]) => { const { o, r } = size(v); return `<path stroke-width="${(2 * r).toFixed(2)}" stroke-opacity="${o.toFixed(2)}" d="${d}"/>`; }).join(""),
}));

// The aurora: rays every 0.15° across the whole view, a little stronger towards north (geomagnetic
// north is about 2° west of north here), in folds, each bright at its foot and fading upwards in
// six steps; strips 2.5° wide. A ray's lowest visible step runs on down under the skyline as drawn,
// so the light meets the outline everywhere (where the skyline dips below the aurora's lower edge,
// a gap opened between them), and far enough under it that the curtain rising (the page stretches
// each strip to 1.14 from its lowest foot, which lifts the others by up to 12 units) can't open one;
// the land's black hides what's under.
const strips = [];
{
  const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28, rand() * 6.28];
  const PARTS = 6, STRIP = 2.5;
  const byStrip = new Map();
  for (let az = -6; az <= 116; az += 0.15) {
    const I = 0.5 + 0.5 * Math.exp(-(((az + 2) / 90) ** 2));
    const fold = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(az * 0.23 + ph[0])) * (0.55 + 0.45 * Math.sin(az * 0.061 + ph[1])) * (0.7 + 0.3 * Math.sin(az * 0.9 + ph[2]));
    const k = I * fold * (0.75 + 0.25 * rand());
    if (k < 0.08) continue;
    const x = xOf(az);
    if (x < XL - 40 || x > XR + 40) continue;
    const bot = 3 + 1.6 * Math.sin(az * 0.045 + ph[3]) + rand() * 0.6;
    const h = (6 + 22 * k) * (0.6 + 0.4 * rand());
    const lvl = Math.max(1, Math.round(k * 6));
    const sky = skyAt(x), foot = sky + 18;
    const si = Math.floor((az + 6) / STRIP);
    const st = byStrip.get(si) ?? byStrip.set(si, { xs: [], y0: Infinity, y1: -Infinity, parts: {} }).get(si);
    let lowest = true;
    for (let j = 0; j < PARTS; j++) {
      const yb = yOf(bot + (h * (j + 1)) / PARTS);
      if (yb >= sky - 1) continue; // hidden behind the land
      const ya = lowest ? foot : Math.min(foot, yOf(bot + (h * j) / PARTS));
      lowest = false;
      (st.parts[`${lvl}-${j}`] ??= []).push(`M${f(x)} ${f(ya)}V${f(yb)}`);
      st.xs.push(x);
      st.y0 = Math.min(st.y0, yb);
      st.y1 = Math.max(st.y1, ya);
    }
  }
  for (const st of byStrip.values()) {
    if (!st.xs.length) continue;
    const x0 = Math.min(...st.xs) - 1, x1 = Math.max(...st.xs) + 1, y0 = Math.floor(st.y0), y1 = Math.ceil(st.y1);
    const paths = Object.entries(st.parts).map(([key, segs]) => {
      const [lvl, j] = key.split("-").map(Number);
      return `<path stroke-opacity="${((0.12 + (lvl / 6) * 0.78) * (1 - j / PARTS) ** 1.5).toFixed(3)}" d="${segs.join("")}"/>`;
    }).join("");
    // [left %, top %, width %, height %, place across 0–1, jitter 0–1, viewBox, paths]
    strips.push([px(x0), py(y0), +(((x1 - x0) / WB) * 100).toFixed(3), +(((y1 - y0) / HT) * 100).toFixed(3), +(((x0 + x1) / 2 - XL) / WB).toFixed(3), +rand().toFixed(2), `${f(x0)} ${y0} ${f(x1 - x0)} ${y1 - y0}`, paths]);
  }
}

const out = {
  about: "The view north from Rohtang Pass at 00:30 IST on 11 May 2024 (scripts/gen-journal-art.mjs). Elevation: AWS Terrain Tiles (SRTM). Star positions adapted from the HYG database v4.1 by David Nash, CC BY-SA 4.0 (https://github.com/astronexus/HYG-Database); this file is shared under CC BY-SA 4.0.",
  viewBox: `${XL} ${Y0} ${WB} ${HT}`,
  aspect: +(HT / WB).toFixed(4), // height over width
  low: +low.toFixed(4), // the skyline's lowest point, as a share of the height
  rise: +((low - top) * (HT / WB)).toFixed(4), // its highest above its lowest, as a share of the width
  land,
  stars: starSteps,
  twinkle,
  strips,
};
const json = JSON.stringify(out);
writeFileSync(join(root, "src/assets/art/journal-aurora.json"), json + "\n");
console.log(
  `journal-aurora.json ${(json.length / 1024).toFixed(0)} KB:`,
  `${starSteps.reduce((n, s) => n + (s.paths.match(/M/g) ?? []).length, 0)} steady stars, ${twinkle.length} twinkling, ${strips.length} strips; low ${out.low}, rise ${out.rise}`,
);
