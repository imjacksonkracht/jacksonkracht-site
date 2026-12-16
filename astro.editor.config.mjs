// Only the local editor command loads React and Keystatic's server routes.
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import site from "./astro.config.mjs";

export default defineConfig({
  ...site,
  server: { host: "127.0.0.1" },
  // The editor prebundles React and Keystatic separately from the public site.
  vite: { ...site.vite, cacheDir: "node_modules/.vite-editor" },
  integrations: [...site.integrations, react(), keystatic()],
});
