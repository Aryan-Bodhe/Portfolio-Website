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
  schema: z.object({
    org: z.string(),
    role: z.string(),
    /** First day of the first month (2026-05-01); only the month is shown. */
    start: z.coerce.date(),
    /** Leave out for a current role. */
    end: z.coerce.date().optional(),
    /** The one sentence that says what the role was about, set large. */
    summary: z.string(),
  }),
});

/**
 * One Markdown file per project; its file name is the case study's URL (/work/<name>).
 * Frontmatter feeds the projects carousel and the case study's header; the body is the case study.
 */
const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    /** One line: what it is, in plain words. Under the title on the slide and the case study. */
    summary: z.string(),
    /** Position in the carousel, from 1. */
    order: z.number().int().positive(),
    start: z.coerce.date(),
    end: z.coerce.date(),
    /** Leave out for solo work. */
    team: z.string().optional(),
    stack: z.array(z.string()).min(1),
    repo: z.url(),
    /** Code-drawn art shown until real screenshots or video exist. */
    art: z.enum(arts),
    /** A prize or recognition, in a few words. */
    award: z.string().optional(),
  }),
});

export const collections = { experience, projects };
