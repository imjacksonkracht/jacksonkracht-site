import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

/**
 * Case studies. One MDX file per project in src/content/work/.
 * `status` records each project's maturity for reference; the pages state it
 * in prose (dek and summary) rather than as a label.
 */
const work = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/work" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      dek: z.string(), // opening paragraph under the title
      description: z.string(), // search and sharing description
      summary: z.string(), // shorter text for the Work index
      category: z.string(), // small label on the Work index, e.g. "Legal technology"
      order: z.number(),
      // Not displayed as a label; maturity is stated in the dek and summary text.
      status: z.enum(["production", "internship-prototype", "internship-project", "personal-local"]),
      years: z.string(),
      role: z.string(),
      builtWith: z.string().optional(),
      links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

/** Essays and papers. One Markdown/MDX file per piece in src/content/writing/. */
const writing = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    kind: z.string(), // e.g. "Research paper", "Essay"
    course: z.string().optional(),
    date: z.string(), // human-readable, e.g. "December 2026"
    sortDate: z.coerce.date(),
    summary: z.string(), // text on the Writing index
    dek: z.string().optional(), // opening paragraph on the piece's own page
    description: z.string().optional(), // search and sharing description
    status: z.enum(["complete", "in-progress"]).default("complete"),
    pdf: z.string().optional(), // path under /public, only once approved and privacy-reviewed
  }),
});

export const collections = { work, writing };
