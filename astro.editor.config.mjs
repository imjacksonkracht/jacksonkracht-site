// Only the local editor command loads React and Keystatic's server routes.
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import site from "./astro.config.mjs";

export default defineConfig({
  ...site,
  server: { host: "127.0.0.1" },
  integrations: [...site.integrations, react(), keystatic()],
});
