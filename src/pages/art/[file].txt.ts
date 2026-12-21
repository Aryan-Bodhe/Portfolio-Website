/**
 * The journal art's drawing as a file, /art/night.<hash>.txt (src/lib/journal-art.ts), for each
 * journal page to fetch. Plain text, not .html: Cloudflare redirects a .html address to the same
 * one without it, a round trip, and it compresses text but not an unknown type.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { nightFile, nightMarkup } from "@/lib/journal-art";

export const getStaticPaths = (() => [{ params: { file: nightFile } }]) satisfies GetStaticPaths;

export const GET: APIRoute = () => new Response(nightMarkup, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
