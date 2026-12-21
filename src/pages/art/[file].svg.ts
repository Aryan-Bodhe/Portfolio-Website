/**
 * Each code-drawn art's frames as files, /art/<art>-<frame>.<hash>.svg (src/lib/art.ts), for
 * src/scripts/lazy-art.ts to fetch as they come near the screen. Content-hashed names, so
 * public/_headers lets browsers keep them for a year.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { artFiles } from "@/lib/art";

export const getStaticPaths = (() => artFiles().map(({ name, markup }) => ({ params: { file: name }, props: { markup } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => new Response(props.markup as string, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
