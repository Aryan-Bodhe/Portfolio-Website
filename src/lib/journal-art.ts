/**
 * The journal art's drawing (src/components/JournalArt.astro) as one file, /art/night.<hash>.txt
 * (src/pages/art/[file].txt.ts), named by a hash of its content so browsers keep it for a year
 * (public/_headers). Each journal page fetches it as its head arrives and draws it in when it lands.
 *
 * Why a file: the drawing is about two thirds of a journal page's HTML (68 of 86 KB compressed),
 * and every journal page carried it again. Fetched, it comes once for the whole journal, and an
 * entry's words reach a slow connection without waiting behind it.
 */
import { createHash } from "node:crypto";
import art from "@/assets/art/journal-aurora.json";

const stars = art.stars.map((s) => `<svg class="stars" viewBox="${art.viewBox}" style="--b:${s.b}">${s.paths}</svg>`);
const twinkles = art.twinkle.map(
  ([l, t, w, o, b, tw, td]) => `<i class="tw" style="left:${l}%;top:${t}%;width:${w}%;--o:${o};--b:${b};--tw:${tw}s;--td:${td}s"><i></i></i>`,
);
const strips = art.strips.map(
  ([l, t, w, h, x, r, viewBox, paths]) =>
    `<div class="strip" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;--x:${x};--r:${r}"><div class="wave"><div class="lift">` +
    `<svg viewBox="${viewBox}" preserveAspectRatio="none">${paths}</svg></div></div></div>`,
);

/** The drawing's layers, back to front: the stars, the twinkling ones, the aurora's strips, the land. */
export const nightMarkup = [...stars, ...twinkles, ...strips, `<svg class="land" viewBox="${art.viewBox}">${art.land}</svg>`].join("");

/** Its file's name under /art/, without the extension. */
export const nightFile = `night.${createHash("sha256").update(nightMarkup).digest("hex").slice(0, 10)}`;

export const nightUrl = `/art/${nightFile}.txt`;
