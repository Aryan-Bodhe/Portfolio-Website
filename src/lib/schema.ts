/**
 * Structured data (schema.org JSON-LD) for search engines. Base.astro puts the Person and the
 * WebSite on every page; a page adds the nodes that say what it is (a profile, a project, an
 * entry) and points back to the Person by its @id rather than repeating it.
 */
import { site } from "@/config/site";

type Node = Record<string, unknown>;

/** An absolute URL on the site, for a path such as "/projects/lucy/". */
export const abs = (path: string) => new URL(path, site.url).href;

export const personId = abs("/#person");
export const websiteId = abs("/#website");
export const personRef = { "@id": personId };

/** The trail a search result can show instead of the bare URL: Home, then each level down. */
export function breadcrumbs(trail: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: abs(crumb.path),
    })),
  };
}
