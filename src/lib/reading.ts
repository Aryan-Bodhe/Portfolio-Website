import { NBSP } from "@/lib/format";

/** Reading speeds. A case study is read to be understood, not just read: technical prose with
    numbers in it goes at a study pace. A journal entry is a story, read at an ordinary pace. */
export const STUDY_PACE = 180;
export const STORY_PACE = 230;
/** A screenshot or a photo is looked at, not just glanced at. */
const SECONDS_PER_SCREEN = 15;
/** A diagram is read box by box, and its words live in its component, not in the page's source
    (Lucy's turn holds about 160), so it counts as a minute. */
const SECONDS_PER_DIAGRAM = 60;
/** The times a page can say, in minutes; beyond the last, the next multiple of 5. */
const STEPS = [1, 2, 5, 10];

/**
 * How many minutes a case study or a journal entry takes to read, from its one line and its
 * Markdown or MDX source (the entry's `body`), at `pace` words a minute, rounded up to 1, 2, 5
 * or 10 minutes, then to the next 5 (Aryan's call: a few steps read as consistent from page to
 * page, and rounding up means a page never takes longer than it says). Its words count, and so does each
 * figure: a screen placed in the text (`<Shot>`), a Markdown image or a screen shown after the
 * text (`extraScreens`), and a diagram (any other component on a line of its own). MDX imports,
 * code blocks, tags and their attributes (alt text is for screen readers, who hear it in place of
 * the picture) and link addresses don't.
 */
export function readingMinutes(source = "", extraScreens = 0, pace = STUDY_PACE): number {
  const components = source.match(/^\s*<[A-Z]\w*/gm) ?? [];
  const shots = components.filter((c) => c.trim() === "<Shot").length;
  const screens = shots + (source.match(/!\[/g) ?? []).length + extraScreens;
  const diagrams = components.length - shots;
  const text = source
    .replace(/^(?:import|export)\s.*$/gm, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const seconds = (words / pace) * 60 + screens * SECONDS_PER_SCREEN + diagrams * SECONDS_PER_DIAGRAM;
  const minutes = seconds / 60;
  return STEPS.find((step) => minutes <= step) ?? Math.ceil(minutes / 5) * 5;
}

/** "7 min", for a label that already says what it measures ("Reading time"). */
export const readingTime = (source?: string, extraScreens?: number, pace?: number) =>
  `${readingMinutes(source, extraScreens, pace)}${NBSP}min`;
/** "7 min read", where it stands alone in a line of facts. */
export const minRead = (source?: string, extraScreens?: number, pace?: number) => `${readingTime(source, extraScreens, pace)} read`;
