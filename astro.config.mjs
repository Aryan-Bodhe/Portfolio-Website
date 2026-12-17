// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { readdirSync, readFileSync } from "node:fs";

// Placeholder until the domain is bought; update in src/config/site.ts too.
const SITE = "https://aryanbodhe.com";

/* The journal stays out of the sitemap until an entry is published. Until then its page is a
   "coming soon" notice that asks not to be indexed (src/pages/journal/[...list].astro), and a
   sitemap listing it would contradict that. Drafts count only in a drafts build, as in
   src/lib/journal.ts. */
const JOURNAL = "./src/content/journal";
/** @param {string} file */
const frontmatter = (file) => readFileSync(`${JOURNAL}/${file}`, "utf8").split(/^---$/m)[1] ?? "";
const journalLive =
  process.env.SHOW_DRAFTS === "1" ||
  readdirSync(JOURNAL).some((f) => f.endsWith(".md") && !/^draft:\s*true\s*$/m.test(frontmatter(f)));

export default defineConfig({
  site: SITE,
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({ filter: (page) => journalLive || !new URL(page).pathname.startsWith("/journal/") }),
  ],
  // Code blocks are set plain in Monaspace (docs/design.md): no syntax colours on a monochrome site.
  markdown: { syntaxHighlight: false },
  fonts: [
    {
      name: "Mona Sans",
      cssVariable: "--font-mona",
      provider: fontProviders.local(),
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: "200 900",
            stretch: "75% 125%",
            style: "normal",
            display: "swap",
            src: ["./src/assets/fonts/MonaSans-Variable-Latin.woff2"],
          },
        ],
      },
    },
    {
      name: "Monaspace Neon",
      cssVariable: "--font-monaspace",
      provider: fontProviders.local(),
      fallbacks: ["monospace"],
      options: {
        variants: [
          { weight: 400, style: "normal", display: "swap", src: ["./src/assets/fonts/MonaspaceNeon-Regular-Latin.woff2"] },
          { weight: 500, style: "normal", display: "swap", src: ["./src/assets/fonts/MonaspaceNeon-Medium-Latin.woff2"] },
        ],
      },
    },
  ],
});
