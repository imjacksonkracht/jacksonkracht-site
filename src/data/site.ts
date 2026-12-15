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
export const indexable = true;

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
  description: string;
  href: string;
}

/** Homepage selection, in display order. */
export const selectedWork: SelectedWorkItem[] = [
  {
    title: "LexSheet",
    description: "A calculator I designed to help clients at my family’s law firm estimate closing costs in Florida.",
    href: "/work/lexsheet/",
  },
  {
    title: "IMF Lending and Central Bank Independence",
    description:
      "I studied the relationship between IMF lending and central bank independence in 183 countries from 2013 to 2023.",
    href: "/writing/imf-central-bank-independence/",
  },
  {
    title: "Kracht Law Firm / A Florida Probate",
    description:
      "Two websites I worked on for my family’s law firm, including a plain-language guide to Florida probate.",
    href: "/work/kracht-law-firm/",
  },
];
