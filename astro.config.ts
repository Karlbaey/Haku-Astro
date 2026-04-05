// @ts-check
import { defineConfig } from "astro/config";
import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import tailwindcss from "@tailwindcss/vite";
import { rehypeMermaid } from "./src/plugins/rehype-mermaid.mjs";
import { remarkContainerDirectives } from "./src/plugins/remark-container-directives.mjs";

// https://astro.build/config
export default defineConfig({
  trailingSlash: "always",
  markdown: {
    remarkPlugins: [remarkDirective, remarkContainerDirectives, remarkMath],
    rehypePlugins: [rehypeKatex, rehypeMermaid],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
