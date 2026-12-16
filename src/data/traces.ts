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
        result:
          `COMET at Expedia, May–${WJ}Jul${NBSP}2026: a Slack-native agent over 106 Airflow DAGs, built by a team of three he led, wired to 20+ tools and 2${NBSP}MCP servers. About $0.10 a request, p50${NBSP}15${NBSP}s, p99${NBSP}24${NBSP}s. Incident triage time down${NBSP}20%.`,
      },
      {
        tool: "list_projects",
        args: "featured=true",
        ms: 148,
        node: "projects",
        result:
          `Lucy, a terminal coding agent with approval gates, LangSmith tracing and 229 passing tests. A flight-fare model in PySpark on a public Kaggle dataset of Expedia fares (31${NBSP}GB). NovaPlay, a PyQt6 media player with its own torrent client.`,
      },
    ],
    answer: "He ships agents that people use at work, with approvals and tracing built in from the start.",
    actions: [
      { kind: "link", label: "See experience", href: "#experience" },
      { kind: "link", label: "Read about Lucy", href: "/projects/lucy" },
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
        result:
          "Led the build of COMET for on-call data engineers at Expedia. From Slack it reads Airflow state, data-quality results, SQL tables and Datadog metrics, and its write actions are guarded.",
      },
      {
        tool: "get_services",
        ms: 96,
        node: "services",
        result: `${site.availability}. Usual shape: a 20-minute scoping call, a working prototype in about a week, then hardening and handover.`,
      },
    ],
    answer: "Yes. This is the kind of agent he has already shipped.",
    gate: { tool: "book_call", args: "minutes=20" },
    actions: [
      { kind: "book" },
      { kind: "copy-email", label: "Copy email" },
    ],
  },
  {
    id: "thinking",
    prompt: "How does he think?",
    plan: "Look at his training, then at work he built from first principles.",
    steps: [
      {
        tool: "get_education",
        ms: 64,
        node: "education",
        result:
          "Mathematics & Computing at IIT Hyderabad, class of 2027. JEE Advanced AIR 2415. JEE Main AIR 3863 among 1M+ candidates. UGEE AIR 41.",
      },
      {
        tool: "find_project",
        args: 'topic="from scratch"',
        ms: 131,
        node: "projects",
        result:
          "A Ball Tree in C++, built from the original papers and then used for k-NN on handwritten digits at 96% accuracy.",
      },
      {
        tool: "find_project",
        args: 'topic="statistics"',
        ms: 119,
        node: "projects",
        result:
          "A study of 6M flight records: OLS showed a 9.4% fare surge in the final week, and the cheapest window sits 4–6 weeks before departure.",
      },
    ],
    answer: "He wants to know why a method works before he builds on it.",
    actions: [
      { kind: "link", label: "See education", href: "#education" },
      { kind: "link", label: "Read about the Ball Tree", href: "/projects/ball-tree" },
    ],
  },
];
