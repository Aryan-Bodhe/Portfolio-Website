/**
 * Smaller and newer work on the Work page (/work), listed after the five case studies. Facts from
 * the public repos only, like everything else. A project earns a case study (src/content/projects)
 * once there's a story to tell and something to show.
 */
import type { HeroArt } from "@/config/site";

export interface MoreWork {
  title: string;
  /** What it does, in one or two plain sentences. */
  summary: string;
  /** First day of the first and last months (2026-11-01); only the months are shown. */
  start: Date;
  end: Date;
  stack: string[];
  /** Code-drawn art (scripts/gen-art.mjs), as the case studies have. */
  art: HeroArt;
  /** The first link is the main one. */
  links: { label: string; href: string }[];
}

export const moreWork: MoreWork[] = [
  {
    title: "Concept lattices, built step by step",
    summary:
      "A teaching tool for Formal Concept Analysis. Pick an algorithm and watch the lattice grow one concept at a time, with the reason each one was found or rejected written out. Four algorithms, NextClosure, Close-by-One, In-Close and LCM, record every decision as a trace that the browser replays.",
    start: new Date("2026-11-01"),
    end: new Date("2026-12-01"),
    stack: ["Python", "FastAPI", "TypeScript"],
    art: "lattice",
    links: [{ label: "Code", href: "https://github.com/Aryan-Bodhe/FCA-Project" }],
  },
];
