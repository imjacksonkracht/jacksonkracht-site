import type { ImageMetadata } from "astro";

const images = import.meta.glob<{ default: ImageMetadata }>(
  ["/src/assets/home/*.{jpg,jpeg,png,avif,webp}", "/src/assets/photos/gallery/*/*.{jpg,jpeg,png,avif,webp}"],
  { caseSensitive: false },
);

export async function pageImage(path: string) {
  const load = images[path];
  if (!load) throw new Error(`Missing or unsupported page image: ${path}`);
  return (await load()).default;
}
