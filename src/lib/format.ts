/** Keeps a figure on the line of its unit or label ("p99 24 s", "rank 2,415"). */
export const NBSP = " ";
/** Word joiner: no line break after a hyphen or dash ("May–Jul"); Mona Sans has no non-breaking hyphen. */
export const WJ = "⁠";

/** A tool list, never broken at a hyphen inside a name ("scikit-learn"), nor before a name's short
    last word ("Amazon S3", "OpenAI API"). */
export const toolList = (tools: string[]) =>
  tools.map((t) => t.replaceAll("-", `-${WJ}`).replace(/ (\S{1,3})$/, `${NBSP}$1`)).join(", ");

/* Content dates are midnight UTC (YAML dates), so read them in UTC. en-US keeps "Sep", not "Sept". */
const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const withYear = (d: Date) => `${month.format(d)}${NBSP}${d.getUTCFullYear()}`;

/** "May–Jul 2026", "Dec 2025–Feb 2026", "May 2026–now". */
export function monthRange(start: Date, end?: Date): string {
  if (!end) return `${withYear(start)}–${WJ}now`;
  if (start.getTime() === end.getTime()) return withYear(start); // one month: "Jul 2026"
  const from = start.getUTCFullYear() === end.getUTCFullYear() ? month.format(start) : withYear(start);
  return `${from}–${WJ}${withYear(end)}`;
}
