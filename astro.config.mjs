// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  site: "https://jacksonkracht.com",
  trailingSlash: "ignore",
  integrations: [mdx()],
});
