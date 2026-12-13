import type { APIRoute } from "astro";
import { indexable } from "../data/site";

// Follows the launch switch in src/data/site.ts, so it always matches the
// pages' robots meta tag.
export const GET: APIRoute = ({ site }) => {
  const body = indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site)}\n`
    : "# Not yet approved for indexing.\nUser-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
