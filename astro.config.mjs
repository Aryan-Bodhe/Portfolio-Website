// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import { newTabLinks } from "./src/lib/new-tab-plugin.mjs";
import { journalStory } from "./src/lib/journal-plugin.mjs";
import modulePreload from "./src/lib/modulepreload.mjs";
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
  // Every page's CSS goes in the page itself, not in linked files. On a poor connection a linked
  // stylesheet could fail on its own and leave the page drawn without it (a friend saw the hero's
  // slides piled up, 21 Dec), and each one cost a round trip before the first paint. The CSS is
  // about 17 KB compressed for the home page.
  build: { inlineStylesheets: "always" },
  site: SITE,
  compressHTML: true,
  integrations: [
    modulePreload(), // a page's scripts' imports fetched with them (src/lib/modulepreload.mjs)
    mdx(),
    sitemap({ filter: (page) => journalLive || !new URL(page).pathname.startsWith("/journal/") }),
  ],
  // /about was folded into the home page's About section on 19 Dec; old links and search results
  // land there. A static build writes a page that moves on at once and asks not to be indexed.
  redirects: { "/about": "/#about" },
  // Code blocks are set plain in Monaspace (docs/design.md): no syntax colours on a monochrome site.
  // Links that leave the site open in a new tab (src/lib/links.ts). Journal entries are typeset for
  // reading: hyphens, the opening words, figures and polaroids (src/lib/journal-plugin.mjs).
  markdown: { syntaxHighlight: false, processor: satteri({ hastPlugins: [newTabLinks, journalStory] }) },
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
    // The journal's own type (docs/design.md), loaded only on its pages: Alegreya sets the stories,
    // La Belle Aurore is the hand on polaroids and postcards, Allison signs the name, and Monaspace Radon,
    // Mona Sans's handwritten cousin, writes the back of each postcard.
    {
      name: "Alegreya",
      cssVariable: "--font-alegreya",
      provider: fontProviders.local(),
      fallbacks: ["serif"],
      options: {
        variants: [
          { weight: 400, style: "normal", display: "swap", src: ["./src/assets/fonts/Alegreya-Regular-Latin.woff2"] },
          { weight: 400, style: "italic", display: "swap", src: ["./src/assets/fonts/Alegreya-Italic-Latin.woff2"] },
          { weight: 500, style: "normal", display: "swap", src: ["./src/assets/fonts/Alegreya-Medium-Latin.woff2"] },
        ],
      },
    },
    {
      name: "La Belle Aurore",
      cssVariable: "--font-aurore",
      provider: fontProviders.local(),
      fallbacks: ["cursive"],
      options: { variants: [{ weight: 400, style: "normal", display: "swap", src: ["./src/assets/fonts/LaBelleAurore-Regular-Latin.woff2"] }] },
    },
    {
      name: "Allison",
      cssVariable: "--font-allison",
      provider: fontProviders.local(),
      fallbacks: ["cursive"],
      options: { variants: [{ weight: 400, style: "normal", display: "swap", src: ["./src/assets/fonts/Allison-Regular-Latin.woff2"] }] },
    },
    {
      name: "Monaspace Radon",
      cssVariable: "--font-radon",
      provider: fontProviders.local(),
      fallbacks: ["monospace"],
      options: { variants: [{ weight: 400, style: "normal", display: "swap", src: ["./src/assets/fonts/MonaspaceRadon-Regular-Latin.woff2"] }] },
    },
  ],
});
