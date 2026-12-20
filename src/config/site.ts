/**
 * The one file to edit for quick updates: identity, links, availability and the hero story.
 * Copy rules (docs/design.md): plain words, real numbers, ’ for apostrophes, – for ranges,
 *   (non-breaking space) to keep "rank 2,415" together and to avoid one-word last lines.
 */

const NBSP = " ";
/** Word joiner: stops a line break after a hyphen (Mona Sans has no non-breaking hyphen). */
const WJ = "⁠";

export const site = {
  name: "Aryan Bodhe",
  role: "AI engineer",
  url: "https://aryanbodhe.com", // bought 17 Dec 2026, on Cloudflare (also astro.config.mjs)
  description:
    "Aryan Bodhe is an AI engineer who builds agents that ask before they act. He built COMET at Expedia, an agent that monitors, diagnoses and safely remediates Airflow pipelines, and graduates from IIT Hyderabad in 2027.",
  email: "aryan.bodhe.career@gmail.com",
  /** Cal.com booking link for a 30-minute call. Set it to null and the UI falls back to email. */
  calUrl: "https://cal.com/aryan-bodhe-ozwras/30min" as string | null,
  resumePath: "/resume.pdf",
  availability: "Open to freelance agent builds",
  socials: {
    github: "https://github.com/Aryan-Bodhe",
    linkedin: "https://www.linkedin.com/in/aryan-bodhe",
  },
} as const;

/** Where "book a call" goes: the Cal.com event once it exists, until then an email with a subject. */
export const booking = {
  href: site.calUrl ?? `mailto:${site.email}?subject=${encodeURIComponent("Agent project")}`,
  isCal: site.calUrl !== null,
};

/** Code-drawn art (scripts/gen-art.mjs): hero backdrops and, until screenshots exist, project slides. */
export const arts = ["loop", "balltree", "routes", "pipelines", "pieces", "solver", "handoff"] as const;
export type HeroArt = (typeof arts)[number];

export interface HeroSlide {
  id: string;
  headline: string;
  sub: string;
  cta: { label: string; href: string };
  /** Code-drawn artwork from Aryan’s own projects. */
  art: HeroArt;
  /** Visible caption that says what the backdrop is (also its accessible description). */
  caption: string;
  /** Optional video loop in place of the art. None is planned (docs/hero-video-brief.md). */
  video?: { mp4: string; webm?: string; poster: string };
}

/* The story in three slides: what he builds, the proof, how he works. The header says who he is
   ("Aryan Bodhe, AI engineer") above all three, so each slide can spend its words on one point. */
export const heroSlides: HeroSlide[] = [
  {
    id: "agents",
    headline: `I build AI agents that ask before they${NBSP}act.`,
    sub: `I’m Aryan. My agents look things up on their own and wait for a person before they change anything. Final year at IIT${NBSP}Hyderabad, open to freelance${NBSP}builds.`,
    cta: { label: "See my projects", href: "#projects" },
    art: "loop",
    caption: "One session of my coding agent, Lucy, as a spiral: a lap per turn of its loop, the last one still waiting for approval.",
  },
  {
    id: "comet",
    headline: `COMET diagnoses and fixes 106 Airflow${NBSP}pipelines.`,
    sub: `I built it at Expedia: about $0.10 a request, answers in roughly 15 seconds, and incident triage time down${NBSP}20%.`,
    cta: { label: "Read about COMET", href: "#experience" },
    art: "pipelines",
    caption: "COMET’s 106 pipelines as a field of graphs: one has failed, and COMET is diagnosing it.",
  },
  {
    id: "people",
    headline: `I build with the people who’ll use${NBSP}it.`,
    sub: `At Rainbow Money I worked with the founders on three planning tools that thousands of people use. I start with something rough, ship it early, and keep shipping until it’s what they${NBSP}need.`,
    cta: { label: "Let’s talk", href: "#contact" },
    art: "routes",
    caption: `US flight routes, drawn from the airport data in my flight-${WJ}pricing project.`,
  },
];
