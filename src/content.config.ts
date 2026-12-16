import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

/**
 * Case studies. One MDX file per project in src/content/work/.
 * `status` records each project's maturity for reference; the pages state it
 * in prose (dek and summary) rather than as a label.
 */
const work = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/work" }),
  schema: z.object({
    title: z.string(),
    dek: z.string(),
    description: z.string(),
    summary: z.string(),
    category: z.string(),
    order: z.number(),
    status: z.enum(["production", "internship-prototype", "internship-project", "personal-local"]),
    years: z.string(),
    role: z.string(),
    builtWith: z.string().optional(),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
  }),
});

/** Essays and papers. One Markdown/MDX file per piece in src/content/writing/. */
const writing = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    kind: z.string(), // e.g. "Research paper", "Essay"
    course: z.string().optional(),
    date: z.string(), // human-readable, e.g. "December 2026"
    sortDate: z.coerce.date(),
    summary: z.string(), // text on the Writing index
    dek: z.string().optional(), // opening paragraph on the piece's own page
    description: z.string().optional(), // search and sharing description
    status: z.enum(["complete", "in-progress"]),
    resources: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
    pdf: z.string().regex(/^(?:\/[\w-]+\.pdf|https:\/\/[^\s]+)$/i).optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/pages" }),
  schema: z.object({
    heading: z.string(),
    description: z.string(),
    education: z.string(),
    interests: z.string(),
    contacts: z.array(z.enum(["email", "linkedin", "resume", "portfolio"])).default([]),
  }),
});

export const collections = { work, writing, pages };
