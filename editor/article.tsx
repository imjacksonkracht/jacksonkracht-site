/** @jsxImportSource react */
import { fields } from "@keystatic/core";
import { block, inline } from "@keystatic/core/content-components";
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

export const required = { isRequired: true } as const;
export const text = (label: string, multiline = false) =>
  fields.text({ label, multiline, validation: required });
const caption = (label = "Caption") => fields.text({ label, multiline: true });
export const contactOptions = [
  { label: "Email", value: "email" },
  { label: "LinkedIn", value: "linkedin" },
  { label: "Résumé", value: "resume" },
  { label: "Photos by Jackson", value: "portfolio" },
] as const;

const dataRow = (label: string) => fields.object({
  first: text("First column"), second: text("Second column"),
  third: text("Third column"), fourth: text("Fourth column"),
}, { label });

export function article(directory: string) {
  const image = (label: string) =>
    fields.image({
      label,
      description: "Use a publication-safe PNG, JPEG, WebP or AVIF with metadata removed.",
      directory,
      publicPath: "/" + directory + "/",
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
    ContactLink: inline({
      label: "Site contact link",
      schema: {
        kind: fields.select({ label: "Link", options: contactOptions, defaultValue: "email" }),
      },
      ContentView: ({ value }) => <u>{contactOptions.find(item => item.value === value.kind)?.label}</u>,
    }),
    ResearchTable: block({
      label: "Research table",
      schema: {
        caption: text("Table caption"),
        headings: dataRow("Column headings"),
        rows: fields.array(dataRow("Row"), {
          label: "Rows", itemLabel: ({ fields }) => fields.first.value,
          validation: { length: { min: 1 } },
        }),
      },
      ContentView: ({ value }) => <p>{value.caption} ({value.rows.length} rows)</p>,
    }),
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

  return fields.mdx({
    label: "Article",
    options: {
      heading: [2, 3], bold: true, italic: true, link: true, code: true,
      orderedList: true, unorderedList: true, blockquote: true,
      image: false, table: false, codeBlock: false, divider: false, strikethrough: false,
    },
    components,
  });
}
