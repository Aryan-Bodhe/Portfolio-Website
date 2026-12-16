/**
 * Smaller and newer work on the projects page (/work), under the five case studies. Facts from the
 * public repos only, like everything else. A project earns a case study (src/content/projects)
 * once there's a story to tell and something to show.
 */

export interface MoreWork {
  title: string;
  /** What it does, in one or two plain sentences. */
  summary: string;
  year: number;
  stack: string[];
  links: { label: string; href: string }[];
}

export const moreWork: MoreWork[] = [
  {
    title: "Concept lattices, built step by step",
    summary:
      "A teaching tool for Formal Concept Analysis. Pick an algorithm and watch the lattice grow one concept at a time, with the reason each one was found or rejected written out. Four algorithms, NextClosure, Close-by-One, In-Close and LCM, record every decision as a trace that the browser replays.",
    year: 2026,
    stack: ["Python", "FastAPI", "TypeScript"],
    links: [{ label: "Code on GitHub", href: "https://github.com/Aryan-Bodhe/FCA-Project" }],
  },
];
