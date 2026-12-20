/**
 * The journal's typesetting, done once at build time on each entry's Markdown (a Sätteri plugin,
 * registered in astro.config.mjs; other Markdown is left alone):
 *
 * - Soft hyphens in the running text, so justified lines don't open gaps. Chrome on Linux and
 *   Windows doesn't hyphenate by itself (Aryan's laptop runs Linux). Names with a capital inside
 *   (LinkedIn) and addresses (aryanbodhe.com) are never broken.
 * - The opening words of the first paragraph in small capitals, so the drop cap reads as the start
 *   of a word rather than a letter standing alone ("I  t started").
 * - A picture on its own line becomes a figure. Its title is the caption: `![alt](./photo.jpg "A
 *   caption")`. A title starting "Polaroid:" makes it a polaroid instead, held in the margin with
 *   the caption written on it: `![alt](./me.jpg "Polaroid: Himachal, Oct ’26")`. Polaroids are for
 *   personal photos only, never screenshots. They alternate right and left, starting right;
 *   "Polaroid left:" or "Polaroid right:" pins one.
 * - Every picture gets the sizes it's made in and shown at, so none loads at full size.
 *
 * Astro's content cache doesn't see a change to this file: after editing it, delete
 * node_modules/.astro/data-store.json before building, or entries keep their old render.
 */
import { createRequire } from "node:module";

const { hyphenateSync } = createRequire(import.meta.url)("hyphen/en-gb");
const SOFT = "\u00AD";
/** Running text: hyphenated. Code, headings and captions are not. */
const RUNNING = new Set(["p", "li", "blockquote", "em", "strong", "a", "span", "del", "sup", "sub"]);
const TILTS = ["2.5deg", "-3deg", "1.5deg", "-2deg"];
/** The sizes each picture is made in, and how wide it shows (the story's column is 31em of 18px,
    558px; a polaroid at most 15rem, 72% of a phone): Astro's image step reads both off the img. */
const PICTURE = { widths: [600, 1120], sizes: "(max-width: 640px) 92vw, 558px" };
const POLAROID = { widths: [320, 640], sizes: "(max-width: 760px) 72vw, 240px" };

/** @param {string} text */
export const hyphenate = (text) =>
  hyphenateSync(text.replaceAll(SOFT, ""), { minWordLength: 7 }).replace(/[\p{L}\u00AD./@]+/gu, (word) =>
    /\p{Ll}\u00AD?\p{Lu}|\.\p{L}/u.test(word) ? word.replaceAll(SOFT, "") : word,
  );

/** @param {string} value @returns {import("hast").Text} */
const text = (value) => ({ type: "text", value });
/** @returns {import("hast").Element} */
const el = (tagName, properties, children = []) => ({ type: "element", tagName, properties, children });

/** @type {(ctx: import("satteri").PluginFactoryContext) => import("satteri").HastPluginDefinition | null} */
export const journalStory = (factory) => {
  if (!factory.fileURL || !/\/src\/content\/journal\//.test(factory.fileURL.pathname)) return null;
  let opened = false;
  let polaroids = 0;
  return {
    name: "journal-story",
    element: {
      filter: ["p"],
      visit(node, ctx) {
        const kids = node.children.filter((c) => !(c.type === "text" && !c.value.trim()));
        const img = kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "img" ? kids[0] : null;
        if (img) {
          const title = String(img.properties?.title ?? "").trim();
          const polaroid = /^polaroid(?:\s+(left|right))?\s*:\s*(.*)$/i.exec(title);
          const { title: _, ...properties } = img.properties ?? {};
          const picture = el("img", { ...properties, ...(polaroid ? POLAROID : PICTURE) });
          if (!title) {
            ctx.setField(node, "children", [picture]);
            return;
          }
          if (polaroid) {
            const side = polaroid[1]?.toLowerCase() ?? (polaroids % 2 ? "left" : "right");
            const tilt = TILTS[polaroids++ % TILTS.length];
            ctx.replaceNode(node, el("figure", { className: ["polaroid", `polaroid--${side}`], style: `--tilt: ${tilt}` }, [
              picture,
              el("figcaption", {}, [el("span", {}, [text(polaroid[2])])]),
            ]));
          } else {
            ctx.replaceNode(node, el("figure", { className: ["shot"] }, [picture, el("figcaption", {}, [text(title)])]));
          }
          return;
        }
        if (opened) return;
        opened = true;
        const first = node.children[0];
        const lead = first?.type === "text" ? /^(\s*(?:\S+\s+){3}\S+)(\s[\s\S]*)$/.exec(first.value) : null;
        if (!lead) return;
        ctx.setField(node, "children", [
          el("span", { className: ["lead-in"] }, [text(lead[1])]),
          text(hyphenate(lead[2])),
          ...node.children.slice(1),
        ]);
      },
    },
    text(node, ctx) {
      const parent = ctx.parent(node);
      if (parent?.type !== "element" || !RUNNING.has(parent.tagName)) return;
      if (parent.properties?.className?.includes?.("lead-in")) return;
      const value = hyphenate(node.value);
      if (value !== node.value) ctx.setField(node, "value", value);
    },
  };
};
