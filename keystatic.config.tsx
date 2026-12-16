import { collection, config, fields, singleton } from "@keystatic/core";
import { article, contactOptions, required, text } from "./editor/article";

const links = (label: string) => fields.array(
  fields.object({ label: text("Link text"), href: fields.url({ label: "URL", validation: required }) }),
  { label, itemLabel: ({ fields }) => fields.label.value },
);
const slug = fields.text({
  label: "URL slug",
  description: "Keep existing URLs unchanged. Editing the title does not change the URL.",
  validation: { ...required, pattern: { regex: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: "Use lowercase words separated by hyphens." } },
});
const pageImage = (label: string, folder: string) => fields.image({
  label, directory: "src/assets/" + folder, publicPath: "/src/assets/" + folder + "/",
  description: "Upload a public-safe JPEG, PNG, AVIF or WebP export without private metadata.",
  validation: required,
});
const pdf = (label: string, isRequired = false) => fields.text({
  label, description: "Use an approved PDF path starting with / or a public HTTPS link.",
  validation: {
    isRequired,
    pattern: { regex: /^(?:\/[\w-]+\.pdf|https:\/\/[^\s]+)?$/i, message: "Enter a public PDF path or HTTPS URL." },
  },
});

export default config({
  storage: { kind: "local" },
  ui: {
    brand: { name: "Jackson Kracht" },
    navigation: {
      Articles: ["projects", "writing"],
      Pages: ["homepage", "about", "photography"],
      Website: ["settings"],
    },
  },
  collections: {
    projects: collection({
      label: "Projects",
      path: "src/content/work/*/index",
      slugField: "slug",
      columns: ["title"],
      entryLayout: "content",
      previewUrl: "/work/{slug}/",
      format: { contentField: "body" },
      schema: {
        title: text("Title"),
        dek: text("Introduction", true),
        body: article("src/assets/work"),
        summary: text("Work index summary", true),
        description: text("Search description", true),
        category: text("Category"),
        years: text("When"),
        role: text("Role and implementation credits", true),
        builtWith: fields.text({ label: "Built with" }),
        links: links("Links"),
        status: fields.select({
          label: "Project status",
          options: [
            { label: "Production", value: "production" },
            { label: "Personal, local", value: "personal-local" },
            { label: "Internship project", value: "internship-project" },
            { label: "Internship prototype", value: "internship-prototype" },
          ],
          defaultValue: "production",
        }),
        order: fields.integer({ label: "Work index order", validation: required }),
        slug,
      },
    }),
    writing: collection({
      label: "Writing",
      path: "src/content/writing/*/index",
      slugField: "slug",
      columns: ["title", "status"],
      entryLayout: "content",
      previewUrl: "/writing/",
      format: { contentField: "body" },
      schema: {
        title: text("Title"),
        summary: text("Writing index summary", true),
        dek: fields.text({ label: "Introduction", multiline: true, description: "Defaults to the summary." }),
        body: article("src/assets/writing"),
        status: fields.select({
          label: "Publication status",
          options: [
            { label: "In progress – summary only", value: "in-progress" },
            { label: "Complete – public article", value: "complete" },
          ],
          defaultValue: "in-progress",
        }),
        kind: text("Category"),
        date: text("Display date"),
        sortDate: fields.date({ label: "Sort date", description: "Newest first. Used for ordering only.", validation: required }),
        course: fields.text({ label: "Course" }),
        pdf: pdf("Paper PDF"),
        resources: links("References and supporting links"),
        description: fields.text({ label: "Search description", multiline: true }),
        slug,
      },
    }),
  },
  singletons: {
    homepage: singleton({
      label: "Homepage", path: "src/data/homepage", format: "json", previewUrl: "/",
      schema: {
        headline: text("Headline"),
        introduction: text("Introduction", true),
        portrait: pageImage("Portrait", "home"),
        alt: text("Portrait alt text", true),
        sectionTitle: text("Selected work heading"),
        sectionIntro: fields.text({ label: "Section introduction", multiline: true }),
        selected: fields.array(fields.object({
          entry: fields.conditional(fields.select({
            label: "Section", defaultValue: "projects",
            options: [{ label: "Projects", value: "projects" }, { label: "Writing", value: "writing" }],
          }), {
            projects: fields.relationship({ label: "Project", collection: "projects", validation: required }),
            writing: fields.relationship({ label: "Writing entry", collection: "writing", validation: required }),
          }),
          description: fields.text({ label: "Short description", multiline: true, description: "Leave blank to use the article summary." }),
        }), {
          label: "Selected work", itemLabel: ({ fields }) => fields.entry.value.value || "Choose an entry",
        }),
      },
    }),
    about: singleton({
      label: "About", path: "src/content/pages/about", previewUrl: "/about/",
      format: { contentField: "body" }, entryLayout: "content",
      schema: {
        heading: text("Page heading"),
        body: article("src/assets/about"),
        education: text("Education", true),
        interests: text("Interests", true),
        contacts: fields.multiselect({ label: "Sidebar links", options: contactOptions }),
        description: text("Search description", true),
      },
    }),
    photography: singleton({
      label: "Photography", path: "src/data/photography", format: "json", previewUrl: "/photography/",
      schema: {
        heading: text("Page heading"),
        introduction: text("Introduction", true),
        portfolioIntro: text("Sentence before the portfolio link", true),
        portfolioNote: text("Portfolio note"),
        layout: fields.select({
          label: "Gallery layout",
          options: [
            { label: "Editorial – full, pair, then tall with two stacked", value: "editorial" },
            { label: "Pairs", value: "pairs" }, { label: "Single column", value: "single" },
          ],
          defaultValue: "editorial",
        }),
        gallery: fields.array(fields.object({
          image: pageImage("Photograph", "photos"),
          caption: text("Caption"),
          alt: text("Alt text", true),
          key: fields.text({
            label: "Photo ID", defaultValue: () => "photo-" + crypto.randomUUID().slice(0, 12),
            description: "Leave this stable so reordering keeps the same file.",
            validation: { ...required, pattern: { regex: /^[a-z0-9-]+$/, message: "Use lowercase letters, numbers and hyphens." } },
          }),
        }), {
          label: "Photographs", slugField: "key", itemLabel: ({ fields }) => fields.caption.value,
          description: "Change the shared Photos by Jackson URL in Site Settings.",
        }),
      },
    }),
    settings: singleton({
      label: "Site Settings", path: "src/data/settings", format: "json", previewUrl: "/",
      schema: {
        name: text("Display name"),
        email: fields.text({ label: "Email", validation: { ...required, pattern: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter an email address." } } }),
        linkedin: fields.url({ label: "LinkedIn URL", validation: required }),
        resume: pdf("Résumé link", true),
        portfolio: fields.url({ label: "Photos by Jackson URL", validation: required }),
        footerText: fields.text({ label: "Footer text", description: "Defaults to the display name after the copyright year." }),
        description: text("Default search description", true),
      },
    }),
  },
});
