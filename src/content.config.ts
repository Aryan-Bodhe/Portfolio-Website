/**
 * Content collections. Facts only: every entry must be traceable to the résumé or a public repo.
 * Copy rules are in docs/design.md (plain words, real numbers, no-break spaces before units).
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { arts } from "@/config/site";

/** One Markdown file per role. Frontmatter holds the facts; the body is the list of what was done. */
const experience = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/experience" }),
  schema: ({ image }) =>
    z.object({
      org: z.string(),
      role: z.string(),
      /** First day of the first month (2026-05-01); only the month is shown. */
      start: z.coerce.date(),
      /** Leave out for a current role. */
      end: z.coerce.date().optional(),
      /** The one sentence that says what the role was about, set large. */
      summary: z.string(),
      /** Aryan at the job, 4:5, graded by local/photos/grade.py. Only him: crop anyone else out. */
      photo: z.object({ src: image(), alt: z.string() }).optional(),
    }),
});

/**
 * One Markdown file per project; its file name is the case study's URL (/projects/<name>).
 * Frontmatter feeds the projects carousel and the case study's header; the body is the case study.
 */
const projects = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One line: what it is, in plain words. Under the title on the slide and the case study. */
      summary: z.string(),
      /** Pinned projects come first everywhere, above the timeline, and All projects shows them on
          a raised panel marked "Featured". The rest follow by date, newest first (src/lib/projects.ts). */
      pinned: z.boolean().default(false),
      /** On the home page's projects carousel. Four at most, the newest work: a friend's review
          (19 Dec) found six slides too many to sit through, so the older ones are on All projects. */
      carousel: z.boolean().default(false),
      start: z.coerce.date(),
      /** Leave out while the work is ongoing: the dates then read "Jul 2026–now". */
      end: z.coerce.date().optional(),
      /** Leave out for solo work. */
      team: z.string().optional(),
      stack: z.array(z.string()).min(1),
      /** Leave out until the code is public. */
      repo: z.url().optional(),
      /** True while the write-up isn't ready: Projects lists it with "Coming soon" and a short page
          that says so, and the home page's carousel leaves it out. */
      soon: z.boolean().default(false),
      /** True for a design that wasn't built (the card servicing agent, a hackathon entry): its
          case study lists the stack as "Planned stack", not "Built with". */
      design: z.boolean().default(false),
      /** Code-drawn art shown until real screenshots or video exist. */
      art: z.enum(arts),
      /** Real screens from the project, shown in its case study, each with a caption that says what it shows. */
      shots: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string() }))
        .optional(),
      /** What the Projects page shows for it: the code-drawn art, or the first of its shots. */
      cover: z.enum(["art", "shot"]).default("art"),
    }),
});

/**
 * The journal: Aryan's own writing about life, in dated entries, one Markdown file each. The file
 * name is the URL (/journal/<name>). Entries stay hidden while `draft` is true.
 */
const journal = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/journal" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** The day it happened, or the day it was written: the entry's place in the list. */
      date: z.coerce.date(),
      /** Where, in a few words ("Hyderabad", "On the train to Pune"). Optional. */
      place: z.string().optional(),
      /** One or two sentences, shown in the list under the title. */
      summary: z.string(),
      /** The photo on the front of the entry's postcard in the list, with its description for screen
          readers. `position` is where to keep in view when it's cropped ("50% 30%"; the middle by default). */
      cover: z.object({ src: image(), alt: z.string(), position: z.string().optional() }).optional(),
      /** The words across the postcard's front: a line in the hand, then a word or two in big letters.
          "Greetings from" and the place, unless the entry says otherwise ("Late nights at", "The desk"). */
      postcard: z.object({ line: z.string().optional(), word: z.string().optional() }).optional(),
      /** The closing line over the signature at the end ("More soon,", "Take care,"). "Until next
          time," unless the entry says otherwise. */
      signoff: z.string().default("Until next time,"),
      draft: z.boolean().default(false),
    }),
});

export const collections = { experience, projects, journal };
