import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// Lists every public page. Unpublished drafts are not in the content
// collections, and in-progress writing has no page, so neither appears here.
export const GET: APIRoute = async ({ site }) => {
  const work = await getCollection("work");
  const writing = await getCollection("writing", (p) => p.data.status === "complete");
  const paths = [
    "/",
    "/about/",
    "/work/",
    ...work.map((p) => `/work/${p.id}/`),
    "/writing/",
    ...writing.map((p) => `/writing/${p.id}/`),
    "/photography/",
    "/resume/",
  ];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
