/**
 * Scripted agent runs for the "Ask my portfolio" scene.
 * Facts only: every result line must be traceable to the resume or a public repo.
 * The UI labels the run as scripted and shows no timings; `ms` only paces the animation.
 */
import { site } from "@/config/site";

/** Keeps a figure on the same line as its unit or label ("p99 24 s", "31 GB"). */
const NBSP = "\u00A0";
/** Word joiner: no break after a dash ("May–Jul"); Mona Sans has no non-breaking hyphen. */
const WJ = "\u2060";

export type GraphNodeId = "question" | "plan" | "experience" | "projects" | "education" | "services" | "answer";

export interface TraceStep {
  /** Tool identifier, rendered as code. */
  tool: string;
  /** Arguments, rendered as code. */
  args?: string;
  /** Relative pacing for the animation (not displayed). */
  ms: number;
  /** Graph node this call lights up. */
  node: GraphNodeId;
  result: string;
}

export type TraceAction =
  | { kind: "link"; label: string; href: string }
  /** Label comes from the component: "Approve and book" with a Cal.com link, else "Approve and email". */
  | { kind: "book" }
  | { kind: "copy-email"; label: string };

export interface TraceRun {
  id: string;
  prompt: string;
  plan: string;
  steps: TraceStep[];
  answer: string;
  /** Optional action the agent proposes after answering; it waits for the visitor's approval. */
  gate?: { tool: string; args: string };
  actions: TraceAction[];
}

export const graph: {
  nodes: { id: GraphNodeId; label: string; col: number; row: number }[];
  edges: [GraphNodeId, GraphNodeId][];
} = {
  nodes: [
    { id: "question", label: "Question", col: 0, row: 1.5 },
    { id: "plan", label: "Plan", col: 1, row: 1.5 },
    { id: "experience", label: "Experience", col: 2, row: 0 },
    { id: "projects", label: "Projects", col: 2, row: 1 },
    { id: "education", label: "Education", col: 2, row: 2 },
    { id: "services", label: "Services", col: 2, row: 3 },
    { id: "answer", label: "Answer", col: 3, row: 1.5 },
  ],
  edges: [
    ["question", "plan"],
    ["plan", "experience"],
    ["plan", "projects"],
    ["plan", "education"],
    ["plan", "services"],
    ["experience", "answer"],
    ["projects", "answer"],
    ["education", "answer"],
    ["services", "answer"],
  ],
};

export const runs: TraceRun[] = [
  {
    id: "shipped",
    prompt: "What has Aryan shipped?",
    plan: "Check production work first, then featured projects.",
    steps: [
      {
        tool: "search_experience",
        args: 'query="production"',
        ms: 212,
        node: "experience",
        result: `COMET at Expedia, May–${WJ}Jul${NBSP}2026: a Slack agent that monitors, diagnoses and safely remediates 106 Airflow pipelines. Triage time down${NBSP}20%.`,
      },
      {
        tool: "list_projects",
        args: "featured=true",
        ms: 148,
        node: "projects",
        result: `Lucy, a coding agent harness with approval gates; a fare model on 31${NBSP}GB of flights; NovaPlay.`,
      },
    ],
    answer: "Agents people use at work, with approvals built in.",
    actions: [
      { kind: "link", label: "See experience", href: "#experience" },
      { kind: "link", label: "Read about Lucy", href: "/projects/lucy/" },
    ],
  },
  {
    id: "approach",
    prompt: `How does he approach a${NBSP}problem?`,
    plan: "Check his training, then work built from first principles.",
    steps: [
      {
        tool: "get_education",
        ms: 64,
        node: "education",
        result: `Maths & Computing, IIT${NBSP}Hyderabad. JEE${NBSP}Advanced All-${WJ}India rank${NBSP}2,415.`,
      },
      {
        tool: "find_project",
        args: 'topic="from scratch"',
        ms: 131,
        node: "projects",
        result: `A Ball Tree in C++ from the papers: k-${WJ}NN on digits at${NBSP}96%.`,
      },
      {
        tool: "find_project",
        args: 'topic="statistics"',
        ms: 119,
        node: "projects",
        result: `6M flights: fares jump 9.4% in the last week; book 4–${WJ}6 weeks${NBSP}out.`,
      },
    ],
    answer: "He wants to know why a method works before he builds on it.",
    actions: [
      { kind: "link", label: "See education", href: "#education" },
      { kind: "link", label: "Read about the Ball Tree", href: "/projects/ball-tree/" },
    ],
  },
  {
    id: "hire",
    prompt: `Can he build an agent for my${NBSP}team?`,
    plan: "Match the request to past work, then check availability.",
    steps: [
      {
        tool: "search_experience",
        args: 'query="agents for teams"',
        ms: 187,
        node: "experience",
        result: "COMET: Expedia’s on-call engineers monitor, diagnose and safely remediate pipelines from Slack.",
      },
      {
        tool: "get_services",
        ms: 96,
        node: "services",
        result: `${site.availability}: a prototype in about a${NBSP}week.`,
      },
    ],
    answer: `Yes. He shipped one to production for a team of on-call engineers, and takes on freelance${NBSP}builds.`,
    gate: { tool: "book_call", args: "minutes=30" },
    actions: [
      { kind: "book" },
      { kind: "copy-email", label: "Copy email" },
    ],
  },
];
