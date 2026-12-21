/**
 * The code-drawn art (scripts/gen-art.mjs) as the page shows it: made decorative, framed for a
 * thumbnail, and each frame published as its own file under /art/ (src/pages/art/[file].svg.ts),
 * named by a hash of its content so browsers can keep it for a year (public/_headers).
 *
 * Why files: drawn inline, the home page's arts were about three quarters of its HTML (442 KB, the
 * hero's and the proofs' arts each twice, every hero art in both its frames), all of it on the
 * critical path of a slow connection. Now only the first hero slide's art, and a case study's own
 * at the top of its page, are inline (HeroArt's `eager`); the rest load as they come near the
 * screen (src/scripts/lazy-art.ts), once, shared by every page.
 */
import { createHash } from "node:crypto";
import type { HeroArt } from "@/config/site";
import { arts } from "@/config/site";
import routes from "@/assets/art/routes.svg?raw";
import balltree from "@/assets/art/balltree.svg?raw";
import loop from "@/assets/art/loop.svg?raw";
import pipelines from "@/assets/art/pipelines.svg?raw";
import pieces from "@/assets/art/pieces.svg?raw";
import solver from "@/assets/art/solver.svg?raw";
import handoff from "@/assets/art/handoff.svg?raw";
import loopPortrait from "@/assets/art/loop-portrait.svg?raw";
import balltreePortrait from "@/assets/art/balltree-portrait.svg?raw";
import pipelinesPortrait from "@/assets/art/pipelines-portrait.svg?raw";
import routesPortrait from "@/assets/art/routes-portrait.svg?raw";

/** "wide" fills the hero or a slide; "thumb" shows the drawing whole; "portrait" is a phone's frame. */
export type ArtFrame = "wide" | "thumb" | "portrait";

const decorative = (markup: string) => markup.replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true" focusable="false"');

const wide: Record<HeroArt, string> = { routes, balltree, loop, pipelines, pieces, solver, handoff };

/* An art with a phone composition ships both frames to the hero; CSS shows one. */
export const portraits: Partial<Record<HeroArt, string>> = {
  loop: loopPortrait,
  balltree: balltreePortrait,
  pipelines: pipelinesPortrait,
  routes: routesPortrait,
};

/* Each drawing's bounds (x, y, width, height) in the 1920×1080 artwork, with a margin. The thumb
   frame uses them as its viewBox; every frame gets them as fractions (--dx, --dy, --dw, --dh), so
   a parent can fit the drawing whole in CSS (the projects carousel does). The pipelines field
   bleeds off the canvas on purpose and keeps its cut edge. Measure again after changing an art
   in gen-art.mjs. */
export const drawing: Record<HeroArt, [number, number, number, number]> = {
  loop: [1088, 335, 832, 768],
  routes: [832, 60, 1078, 710],
  pieces: [970, 56, 943, 566],
  solver: [900, 80, 1020, 541],
  balltree: [948, -139, 1084, 850],
  pipelines: [1288, 90, 632, 656],
  handoff: [1012, 76, 714, 600],
};

/** The art's markup in a frame, as the page draws it, or undefined if it has no such frame. */
export function artMarkup(art: HeroArt, frame: ArtFrame): string | undefined {
  if (frame === "portrait") {
    const p = portraits[art];
    return p && decorative(p);
  }
  const main = decorative(wide[art]);
  if (frame === "wide") return main;
  return main.replace(/viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `viewBox="${drawing[art].join(" ")}" preserveAspectRatio="xMidYMid meet"`);
}

const hash = (markup: string) => createHash("sha256").update(markup).digest("hex").slice(0, 10);

/** The file name (without .svg) an art's frame is published under: `loop-wide.3f9c1a0b2d`. */
export const artName = (art: HeroArt, frame: ArtFrame, markup: string) => `${art}-${frame}.${hash(markup)}`;

/** Where the browser fetches an art's frame. */
export function artUrl(art: HeroArt, frame: ArtFrame): string | undefined {
  const markup = artMarkup(art, frame);
  return markup && `/art/${artName(art, frame, markup)}.svg`;
}

/** Every published frame, for the /art/ endpoint. */
export function artFiles(): { name: string; markup: string }[] {
  const frames: ArtFrame[] = ["wide", "thumb", "portrait"];
  return arts.flatMap((art) =>
    frames.flatMap((frame) => {
      const markup = artMarkup(art, frame);
      return markup ? [{ name: artName(art, frame, markup), markup }] : [];
    }),
  );
}
