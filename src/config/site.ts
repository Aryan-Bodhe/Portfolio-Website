/**
 * The one file to edit for quick updates: identity, links, availability and the hero story.
 * Copy rules (docs/design.md): plain words, real numbers, ’ for apostrophes, – for ranges,
 *   (non-breaking space) to keep "AIR 2415" together and to avoid one-word last lines.
 */

const NBSP = " ";
/** Word joiner: stops a line break after a hyphen (Mona Sans has no non-breaking hyphen). */
const WJ = "⁠";

export const site = {
  name: "Aryan Bodhe",
  role: "AI engineer",
  url: "https://aryanbodhe.com", // placeholder until the domain is bought (also astro.config.mjs)
  description:
    "Aryan Bodhe builds AI agents that ask before they act. Final-year Mathematics & Computing at IIT Hyderabad; built COMET, an agent for Airflow pipelines, at Expedia.",
  email: "aryan.bodhe.career@gmail.com",
  /** Cal.com booking link. Null until Aryan creates the event; the UI falls back to email. */
  calUrl: null as string | null,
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
export const arts = ["spans", "balltree", "routes", "pipelines", "pieces", "solver"] as const;
export type HeroArt = (typeof arts)[number];

export interface HeroSlide {
  id: string;
  headline: string;
  sub: string;
  cta: { label: string; href: string };
  /** Code-drawn artwork from Aryan's own projects; shown until a video exists. */
  art: HeroArt;
  /** Visible caption that says what the backdrop is (also its accessible description). */
  caption: string;
  /** Key-art loop (see docs/hero-video-brief.md). Leave undefined until encoded. */
  video?: { mp4: string; webm?: string; poster: string };
}

export const heroSlides: HeroSlide[] = [
  {
    id: "agents",
    headline: `I build AI agents that ask before they${NBSP}act.`,
    sub: `I’m Aryan Bodhe. I shipped one as an intern at Expedia, and I take on freelance agent${NBSP}builds.`,
    cta: { label: "See my work", href: "#experience" },
    art: "spans",
    caption: "One agent request as a trace: a plan, parallel tool calls, a wait for human approval, then the answer.",
  },
  {
    id: "comet",
    headline: `COMET triages 106 Airflow pipelines from${NBSP}Slack.`,
    sub: `The agent I built at Expedia: about $0.10 a request, answers in roughly 15 seconds, and incident triage time down${NBSP}20%.`,
    cta: { label: "Read about COMET", href: "#experience" },
    art: "pipelines",
    caption: "COMET’s 106 pipelines as a field of graphs: one has failed and is in triage.",
  },
  {
    id: "iith",
    headline: `Mathematics &${NBSP}Computing at${NBSP}IIT${NBSP}Hyderabad.`,
    sub: `B.Tech, class of${NBSP}2027. All-India rank 2,415 in JEE${NBSP}Advanced, the entrance exam for the${NBSP}IITs.`,
    cta: { label: "See education and ranks", href: "#education" },
    art: "balltree",
    caption: `A ball tree from my C++ k-${WJ}NN project, partitioning the two-${WJ}moons dataset.`,
  },
];
