// @ts-check
import { defineConfig } from "astro/config";
import partytown from "@astrojs/partytown";
import sitemap from "@astrojs/sitemap";
import rehypePrettyCode from "rehype-pretty-code";
import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import tailwindcss from "@tailwindcss/vite";
import siteConfig from "./src/config";
import { rehypeImageCaptions } from "./src/plugins/rehype-image-captions.mjs";
import { rehypeMermaid } from "./src/plugins/rehype-mermaid.mjs";
import { remarkContainerDirectives } from "./src/plugins/remark-container-directives.mjs";

// https://astro.build/config
export default defineConfig({
  site: siteConfig.siteUrl,
  trailingSlash: "always",
  integrations: [
    sitemap(),
    partytown({
      config: {
        forward: ["dataLayer.push"],
      },
    }),
  ],
  markdown: {
    syntaxHighlight: false,
    remarkPlugins: [remarkDirective, remarkContainerDirectives, remarkMath],
    rehypePlugins: [
      rehypeKatex,
      [
        rehypePrettyCode,
        {
          keepBackground: false,
          theme: "monokai",
        },
      ],
      rehypeImageCaptions,
      rehypeMermaid,
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
