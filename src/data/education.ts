/**
 * Education and ranks, from the résumé. No CGPA and no school marks (Aryan's call).
 * Each exam is explained for readers outside India (docs/design.md, copy rules).
 */
import { NBSP, WJ } from "@/lib/format";

export const degree = {
  school: `IIT${NBSP}Hyderabad`,
  schoolFull: "Indian Institute of Technology Hyderabad",
  programme: `Mathematics &${NBSP}Computing`,
  award: "B.Tech",
  years: `2023–${WJ}27`,
  classOf: 2027,
};

/** The rank the section leads with: the one that took him to an IIT. */
export const lead = {
  exam: `JEE${NBSP}Advanced`,
  rank: "2,415",
  explainer: `the${NBSP}entrance exam for the${NBSP}IITs`,
};

export interface Achievement {
  name: string;
  /** What it is, for someone who has never heard of it. */
  what: string;
  result: string;
}

export const achievements: Achievement[] = [
  {
    name: `JEE${NBSP}Main`,
    what: "India’s national engineering entrance exam, sat by over a million candidates",
    result: `All-${WJ}India rank 3,863`,
  },
  {
    name: "UGEE",
    what: `IIIT${NBSP}Hyderabad’s entrance exam`,
    result: `All-${WJ}India rank${NBSP}41`,
  },
  {
    name: `MHT-${WJ}CET`,
    what: "Maharashtra’s state engineering entrance exam",
    result: `99.91${NBSP}percentile`,
  },
  {
    name: `Innov-${WJ}AI-${WJ}thon`,
    what: `The AI hackathon at Elan &${NBSP}Nvision, IIT${NBSP}Hyderabad’s festival, for my team’s handwritten equation solver`,
    result: `3rd${NBSP}prize`,
  },
];

/** Plain-text awards for the Person JSON-LD. */
export const awards = [
  `JEE Advanced All-India rank ${lead.rank}`,
  ...achievements.map((a) => `${a.name} ${a.result}`.replace(/[ ⁠]/g, (c) => (c === WJ ? "" : " "))),
];
