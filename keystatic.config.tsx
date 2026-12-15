/** @jsxImportSource react */
import { collection, config, fields } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";
import { useEffect, useState } from "react";

// Keep the editor preview local, including files that haven't been saved yet.
function Thumbnail({ image, alt, caption }: {
  image: { data: Uint8Array; filename: string } | null;
  alt: string;
  caption: string;
}) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!image) return;
    const src = URL.createObjectURL(new Blob([new Uint8Array(image.data)]));
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [image?.data]);
  if (!image) return <p>Choose Edit to upload an image and add alt text.</p>;
  return (
    <figure style={{ margin: 8 }}>
      <img src={url} alt={alt} style={{ maxWidth: "100%", maxHeight: 220 }} />
      <figcaption>{caption || image.filename}</figcaption>
    </figure>
  );
}

const required = { isRequired: true } as const;
const text = (label: string, multiline = false) =>
  fields.text({ label, multiline, validation: required });
const caption = (label = "Caption") => fields.text({ label, multiline: true });
const image = (label: string) =>
  fields.image({
    label,
    description: "Use a publication-safe PNG, JPEG, WebP or AVIF with metadata removed.",
    directory: "src/assets/work",
    publicPath: "/src/assets/work/",
    validation: required,
    transformFilename(filename) {
      const dot = filename.lastIndexOf(".");
      const base = filename.slice(0, dot).toLowerCase().replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60).replace(/^-|-$/g, "");
      return `${base || "image"}-${crypto.randomUUID().slice(0, 8)}${filename.slice(dot).toLowerCase()}`;
    },
  });
const photo = {
  image: image("Image"),
  alt: text("Alt text", true),
  caption: caption(),
};
const sizes = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
] as const;

const components = {
  ProjectImage: block({
    label: "Standard image",
    ContentView: ({ value }) => <Thumbnail {...value} />,
    schema: {
      ...photo,
      size: fields.select({
        label: "Display width",
        options: [...sizes, { label: "Text width", value: "column" }, { label: "Wide", value: "wide" }],
        defaultValue: "column",
      }),
    },
  }),
  WrappedImage: block({
    label: "Text-wrapped image",
    ContentView: ({ value }) => (
      <div style={{ textAlign: value.align }}>
        <Thumbnail {...value} />
        {value.size} · {value.align}
      </div>
    ),
    schema: {
      ...photo,
      align: fields.select({
        label: "Alignment",
        options: [{ label: "Left", value: "left" }, { label: "Right", value: "right" }],
        defaultValue: "right",
      }),
      size: fields.select({ label: "Size", options: sizes, defaultValue: "small" }),
    },
  }),
  ImagePair: block({
    label: "Image pair",
    ContentView: ({ value }) => (
      <>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          <Thumbnail image={value.first} alt={value.firstAlt} caption={value.firstCaption} />
          <Thumbnail image={value.second} alt={value.secondAlt} caption={value.secondCaption} />
        </div>
        {value.caption}
      </>
    ),
    schema: {
      first: image("First image"),
      firstAlt: text("First alt text", true),
      firstCaption: caption("First caption"),
      second: image("Second image"),
      secondAlt: text("Second alt text", true),
      secondCaption: caption("Second caption"),
      caption: caption("Pair caption"),
    },
  }),
  Quotation: block({
    label: "Quotation",
    ContentView: ({ value }) => <blockquote>{value.quote || "Choose Edit to add a quotation."} {value.attribution}</blockquote>,
    schema: { quote: text("Quotation", true), attribution: fields.text({ label: "Attribution" }) },
  }),
};

export default config({
  storage: { kind: "local" },
  ui: { brand: { name: "Jackson Kracht" } },
  collections: {
    projects: collection({
      label: "Projects",
      // Only migrated articles have a folder. Astro gives index.mdx the folder's slug.
      path: "src/content/work/*/index",
      slugField: "title",
      columns: ["title"],
      entryLayout: "content",
      previewUrl: "/work/{slug}/",
      format: { contentField: "body" },
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: required },
          slug: {
            label: "Project URL",
            generate: () => "lexsheet",
            validation: { pattern: { regex: /^lexsheet$/, message: "Keep the existing lexsheet URL." } },
          },
        }),
        dek: text("Introduction", true),
        body: fields.mdx({
          label: "Article",
          options: {
            heading: [2, 3], bold: true, italic: true, link: true, code: true,
            orderedList: true, unorderedList: true, blockquote: true,
            image: false, table: false, codeBlock: false, divider: false, strikethrough: false,
          },
          components,
        }),
        summary: text("Work index summary", true),
        description: text("Search description", true),
        category: text("Category"),
        years: text("When"),
        role: text("Role and implementation credits", true),
        builtWith: fields.text({ label: "Built with" }),
        links: fields.array(
          fields.object({ label: text("Link text"), href: fields.url({ label: "URL", validation: required }) }),
          { label: "Links", itemLabel: (props) => props.fields.label.value },
        ),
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
      },
    }),
  },
});
