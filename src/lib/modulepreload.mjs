/**
 * An Astro integration: after the build, every page's head gets a `<link rel="modulepreload">` for
 * each of its script modules, both its own scripts and every module they import, so a browser asks
 * for all of them as soon as the head arrives.
 *
 * Why: without the hints a browser finds an imported module only once the script importing it has
 * arrived, and a script only once the HTML around it has. The home page's scripts import shared
 * ones (the carousels' arrow keys, the art's draw-in, the glide) and its last script sits at the end
 * of the body, so on a slow line (2 s round trips) its scripts were ready 7.8 s after it was asked
 * for, against 4.7 s with the hints. Vite adds such hints to the HTML it builds itself; Astro's
 * pages don't go through that step.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** @returns {import("astro").AstroIntegration} */
export default function modulePreload() {
  return {
    name: "module-preload",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const imports = new Map(); // a script's URL -> the URLs it imports, directly
        const importsOf = async (url) => {
          if (!imports.has(url)) {
            const code = await readFile(join(root, url), "utf8").catch(() => "");
            const base = url.slice(0, url.lastIndexOf("/") + 1);
            const found = [...code.matchAll(/(?:from|import)\s*["'](\.\.?\/[^"']+\.js)["']/g)].map((m) => new URL(m[1], `https://x${base}`).pathname);
            imports.set(url, found);
          }
          return imports.get(url);
        };
        let pages = 0;
        for (const file of await htmlFiles(root)) {
          let html = await readFile(file, "utf8");
          const entries = [...html.matchAll(/<script type="module" src="(\/[^"]+\.js)"/g)].map((m) => m[1]);
          const wanted = new Set(entries);
          const walk = async (url) => {
            for (const dep of await importsOf(url)) {
              if (wanted.has(dep)) continue;
              wanted.add(dep);
              await walk(dep);
            }
          };
          for (const entry of entries) await walk(entry);
          if (wanted.size === 0) continue;
          const links = [...wanted].map((url) => `<link rel="modulepreload" href="${url}">`).join("");
          html = html.replace("</head>", `${links}</head>`);
          await writeFile(file, html);
          pages++;
        }
        logger.info(`module preload hints added to ${pages} page${pages === 1 ? "" : "s"}`);
      },
    },
  };
}

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(path)));
    else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}
