// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

// Placeholder until the domain is bought; update in src/config/site.ts too.
const SITE = "https://aryanbodhe.com";

export default defineConfig({
  site: SITE,
  compressHTML: true,
  integrations: [mdx(), sitemap()],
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
