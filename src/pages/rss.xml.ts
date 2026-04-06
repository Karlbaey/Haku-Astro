import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import siteConfig from "../config";
import { createRssFeedItems } from "../lib/feed";

export async function GET(context: { site?: string | URL }) {
  const articles = await getCollection("articles");

  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: context.site?.toString() ?? siteConfig.siteUrl,
    stylesheet: "/feed.xsl",
    items: createRssFeedItems(articles),
    customData: `<language>${siteConfig.lang.toLowerCase()}</language>`,
  });
}
