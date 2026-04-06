import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { parseFrontmatterDate } from "./lib/datetime";

const optionalDate = z.preprocess((value) => {
  return parseFrontmatterDate(value);
}, z.date().optional());

const articles = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    pubDate: optionalDate,
    description: z.string().optional(),
    updated: optionalDate,
    author: z.string().optional(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    permalink: z.string().optional(),
    pin: z.number().optional(),
    toc: z.boolean().optional(),
    lang: z.string().optional(),
  }),
});

const friends = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/friends" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = {
  articles,
  friends,
};
