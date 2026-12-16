/**
 * Education and ranks, from the résumé, shown as a part of About. No CGPA and no school marks
 * (Aryan's call). Each exam is explained for readers outside India (docs/design.md, copy rules).
 * The Innov-AI-thon prize belongs to the equation solver, so it is told there, on the project.
 */
import { NBSP, WJ } from "@/lib/format";

export const degree = {
  school: `IIT${NBSP}Hyderabad`,
  schoolFull: "Indian Institute of Technology Hyderabad",
  programme: `Mathematics and${NBSP}Computing`,
  award: "B.Tech",
  years: `2023–${WJ}27`,
};

export interface Rank {
  exam: string;
  /** What it is, for someone who has never heard of it. */
  what: string;
  result: string;
}

/** Entrance-exam ranks, the IIT one first. */
export const ranks: Rank[] = [
  {
    exam: `JEE${NBSP}Advanced`,
    what: "The entrance exam for the IITs",
    result: `All-${WJ}India rank 2,415`,
  },
  {
    exam: `JEE${NBSP}Main`,
    what: "India’s national engineering entrance exam, sat by over a million candidates",
    result: `All-${WJ}India rank 3,863`,
  },
  {
    exam: "UGEE",
    what: `The entrance exam for the International Institute of Information Technology, Hyderabad`,
    result: `All-${WJ}India rank${NBSP}41`,
  },
  {
    exam: `MHT-${WJ}CET`,
    what: "Maharashtra’s state engineering entrance exam",
    result: `99.91${NBSP}percentile`,
  },
];

/** Plain-text awards for the Person JSON-LD, the hackathon prize included. */
const plain = (s: string) => s.replaceAll(WJ, "").replaceAll(NBSP, " ");
export const awards = [
  ...ranks.map((r) => plain(`${r.exam} ${r.result}`)),
  "Innov-AI-thon 3rd prize, IIT Hyderabad",
];
