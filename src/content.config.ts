/**
 * Content collections. Facts only: every entry must be traceable to the résumé or a public repo.
 * Copy rules are in docs/design.md (plain words, real numbers, no-break spaces before units).
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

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

export const collections = { experience };
