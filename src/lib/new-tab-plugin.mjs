/**
 * Markdown links that leave the site open in a new tab, like the templates' (src/lib/links.ts):
 * target and rel on the <a>, and "(opens in a new tab)" for a screen reader inside it.
 * A plugin for Sätteri, Astro's Markdown processor (registered in astro.config.mjs).
 */
const SITE = "aryanbodhe.com";

/** @param {unknown} href */
const leaves = (href) => typeof href === "string" && /^https?:\/\//.test(href) && new URL(href).hostname !== SITE;

/** @type {import("satteri").HastPluginDefinition} */
export const newTabLinks = {
  name: "new-tab-links",
  element: {
    filter: ["a"],
    visit(node, ctx) {
      if (!leaves(node.properties?.href)) return;
      ctx.setProperty(node, "target", "_blank");
      ctx.setProperty(node, "rel", ["noopener"]);
      ctx.appendChild(node, {
        type: "element",
        tagName: "span",
        properties: { className: ["visually-hidden"] },
        children: [{ type: "text", value: " (opens in a new tab)" }],
      });
    },
  },
};
