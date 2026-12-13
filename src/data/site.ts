/**
 * Site content that appears on more than one page, kept in one place so it is
 * easy to edit by hand. Each fact here was checked against the portfolio audit
 * or Jackson's own materials. Do not add metrics or claims that are unconfirmed.
 */

/**
 * Launch switch. While false, every page carries `noindex, nofollow` and
 * /robots.txt disallows all crawlers. Set it to true only when Jackson approves
 * launch; scripts/check.mjs verifies that both outputs follow this value.
 */
export const indexable = false;

export interface Link {
  label: string;
  href: string;
}

/**
 * Footer, About-page and "email me" contact address. It matches the UF address on
 * the public résumé (Jackson's decision, December 12, 2026), so the professional
 * materials use one address.
 */
export const email = "jkracht@ufl.edu";

export const contactLinks: Link[] = [
  { label: "Email", href: `mailto:${email}` },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jacksonkracht/" },
  { label: "Résumé (PDF)", href: "/jackson-kracht-resume.pdf" },
  { label: "Photos by Jackson", href: "https://photosbyjackson.org/" },
];

export interface SelectedWorkItem {
  title: string;
  category: string;
  date: string;
  description: string;
  href: string;
}

/** Homepage "Selected work" index. Order is deliberate: alternate research and technology. */
export const selectedWork: SelectedWorkItem[] = [
  {
    title: "LexSheet",
    category: "Legal technology",
    date: "2025–2026",
    description:
      "A Florida closing-cost calculator I designed for my family’s law firm. During the 2026 rebuild, I found and corrected an error in how the original calculator handled title insurance.",
    href: "/work/lexsheet/",
  },
  {
    title: "IMF Lending and Central Bank Independence",
    category: "Research",
    date: "2026",
    description:
      "A research paper examining the relationship between IMF lending and central bank independence in 183 countries between 2013 and 2023. The estimated relationship was positive but not statistically significant.",
    href: "/writing/imf-central-bank-independence/",
  },
  {
    title: "A Florida Probate and Kracht Law Firm",
    category: "Public legal information",
    date: "2026",
    description:
      "Two websites I worked on for my family’s law firm in Winter Park, including a guide to Florida probate. I developed an attorney review process and automated checks for the firm’s website.",
    href: "/work/kracht-law-firm/",
  },
  {
    title: "What Makes Human Achievement Meaningful in the Age of AI?",
    category: "Writing",
    date: "2026",
    description:
      "A philosophy essay responding to Brett Karlan’s work on artificial intelligence and the value of human achievement.",
    href: "/writing/human-achievement-and-ai/",
  },
];
