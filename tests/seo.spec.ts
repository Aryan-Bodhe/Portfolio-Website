import { test, expect, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

// What search engines and link previews read. The head is the same on every screen, so this runs once.
// A case study is Markdown, or MDX when it places a diagram in its text.
const files = readdirSync("src/content/projects").filter((f) => /\.mdx?$/.test(f));
const projects = files.map((f) => f.replace(/\.mdx?$/, ""));
/** Projects with no public code (no `repo` in their frontmatter): the card servicing agent, a design. */
const noCode = new Set(files.filter((f) => !/^repo: /m.test(readFileSync(`src/content/projects/${f}`, "utf8"))).map((f) => f.replace(/\.mdx?$/, "")));

const locs = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const meta = (page: Page, property: string) => page.locator(`meta[property="${property}"]`);

/** Every node of the page's JSON-LD graph. */
async function graph(page: Page): Promise<Record<string, any>[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((text) => JSON.parse(text)["@graph"] ?? []);
}

test.describe("search and sharing", () => {
  test.skip(({ isMobile }) => isMobile, "the same head on every screen");

  test("every page in the sitemap can be indexed and names itself as canonical", async ({ page, request }) => {
    const urls: string[] = [];
    for (const map of locs(await (await request.get("/sitemap-index.xml")).text())) {
      urls.push(...locs(await (await request.get(new URL(map).pathname)).text()));
    }
    expect(urls.length).toBeGreaterThan(projects.length);
    for (const url of urls) {
      const res = await page.goto(new URL(url).pathname);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator('meta[name="robots"][content*="noindex"]'), url).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]'), url).toHaveAttribute("href", url);
    }
  });

  test("the missing page is kept out of search", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test("the home page is a profile of one person, the same one every page names", async ({ page }) => {
    await page.goto("/");
    const nodes = await graph(page);
    const person = nodes.find((n) => n["@type"] === "Person");
    expect(person?.["@id"]).toMatch(/\/#person$/);
    expect(nodes.find((n) => n["@type"] === "WebSite")?.publisher).toEqual({ "@id": person?.["@id"] });
    expect(nodes.find((n) => n["@type"] === "ProfilePage")?.mainEntity).toEqual({ "@id": person?.["@id"] });
  });

  for (const slug of projects) {
    test(`/projects/${slug} shares as an article with its own card`, async ({ page, request }) => {
      await page.goto(`/projects/${slug}`);
      await expect(meta(page, "og:type")).toHaveAttribute("content", "article");
      await expect(meta(page, "og:image")).toHaveAttribute("content", new RegExp(`/og/${slug}\\.png$`));
      await expect(meta(page, "og:image:alt")).toHaveAttribute("content", /\S/);

      const card = await request.get(`/og/${slug}.png`);
      expect(card.status()).toBe(200);
      expect(card.headers()["content-type"]).toBe("image/png");

      const nodes = await graph(page);
      const article = nodes.find((n) => n["@type"] === "TechArticle");
      expect(article?.author).toEqual({ "@id": nodes.find((n) => n["@type"] === "Person")?.["@id"] });
      if (noCode.has(slug)) expect(article?.about?.codeRepository).toBeUndefined();
      else expect(article?.about?.codeRepository).toMatch(/^https:\/\/github\.com\/Aryan-Bodhe\//);
      const crumbs = nodes.find((n) => n["@type"] === "BreadcrumbList")?.itemListElement ?? [];
      expect(crumbs.map((c: { name: string }) => c.name)).toEqual(["Home", "All projects", expect.any(String)]);
    });
  }

  test("the icons and the web app manifest are served", async ({ request }) => {
    for (const path of ["/favicon.ico", "/favicon.svg", "/apple-touch-icon.png"]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
    const manifest = await (await request.get("/site.webmanifest")).json();
    for (const icon of manifest.icons) {
      expect((await request.get(icon.src)).status(), icon.src).toBe(200);
    }
  });
});
