/**
 * The order the site shows projects in, everywhere: the home page's carousel, All projects and each
 * case study's "Next project". Pinned projects come first (Lucy); the rest follow the timeline,
 * newest first, so a new project takes its place from its dates alone.
 */
import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;

/** When a project is placed: the month it ended, or for work still going on, the month it started. */
const placedAt = (p: Project) => p.data.end ?? p.data.start;

/** Projects in the site's order: pinned first, then newest first; `keep` leaves some out. */
export async function projectsInOrder(keep?: (p: Project) => boolean): Promise<Project[]> {
  const projects = await getCollection("projects", keep);
  return projects.sort(
    (a, b) =>
      Number(b.data.pinned) - Number(a.data.pinned) ||
      placedAt(b).getTime() - placedAt(a).getTime() ||
      b.data.start.getTime() - a.data.start.getTime() ||
      a.data.title.localeCompare(b.data.title),
  );
}

/**
 * The year lines on All projects, for the projects after the pinned ones (already newest first):
 * the label of the line that starts above each project, or undefined where none does. A year with
 * a single project shares a line with the year before it ("2024–25"), or with the year after it if
 * it is the oldest, so no line heads a lone project.
 */
export function yearLines(timeline: Project[]): (string | undefined)[] {
  const years: { year: number; count: number }[] = [];
  for (const p of timeline) {
    const year = placedAt(p).getUTCFullYear();
    const last = years.at(-1);
    if (last?.year === year) last.count++;
    else years.push({ year, count: 1 });
  }
  // Each group is a run of years, newest first; a lone year joins its older neighbour.
  const groups: { years: number[]; count: number }[] = [];
  for (const { year, count } of years) {
    const last = groups.at(-1);
    if (last && last.count === 1) {
      last.years.push(year);
      last.count += count;
    } else groups.push({ years: [year], count });
  }
  const last = groups.at(-1);
  const before = groups.at(-2);
  if (last && before && last.count === 1) {
    before.years.push(...last.years);
    before.count += last.count;
    groups.pop();
  }
  const labels: (string | undefined)[] = [];
  for (const g of groups) {
    const newest = g.years[0]!;
    const oldest = g.years.at(-1)!;
    const label = newest === oldest ? `${newest}` : `${oldest}–${String(newest).slice(-2)}`;
    labels.push(label, ...Array<undefined>(g.count - 1).fill(undefined));
  }
  return labels;
}
