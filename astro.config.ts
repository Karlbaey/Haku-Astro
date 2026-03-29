// @ts-check
import { defineConfig } from "astro/config";
import remarkDirective from "remark-directive";

import tailwindcss from "@tailwindcss/vite";
import { remarkContainerDirectives } from "./src/plugins/remark-container-directives.mjs";

// https://astro.build/config
export default defineConfig({
  trailingSlash: "always",
  markdown: {
    remarkPlugins: [remarkDirective, remarkContainerDirectives],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
