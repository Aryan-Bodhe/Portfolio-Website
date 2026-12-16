import { getCollection, type CollectionEntry } from "astro:content";

export type JournalEntry = CollectionEntry<"journal">;

/**
 * Drafts show in `astro dev` and in a build run with SHOW_DRAFTS=1 (`make drafts`), never in the
 * site that's deployed.
 */
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === "1";

/** The journal's entries, newest first. */
export async function journalEntries(): Promise<JournalEntry[]> {
  const entries = await getCollection("journal", (e) => showDrafts || !e.data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "14 March": the year is the heading the entry sits under. */
export const dayAndMonth = (d: Date) => day.format(d);
/** "14 March 2026", for an entry's own page. */
export const fullDate = (d: Date) => full.format(d);
