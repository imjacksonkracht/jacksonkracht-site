// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  site: "https://jacksonkracht.com",
  trailingSlash: "ignore",
  redirects: {
    "/work/ledger/": "/work/personal-os/",
    "/work/winter-park-chamber-archive/": "/work/chamber-archive/",
  },
  integrations: [mdx()],
});
