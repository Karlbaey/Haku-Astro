import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";

import siteConfig from "../../../config";
import { getArticlePermalink, getArticlePubDate, getArticleUpdatedDate } from "../../../lib/articles";
import { getArticleDescription } from "../../../lib/description";
import { renderArticleOgPng } from "../../../lib/og";

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const articles = (await getCollection("articles")).filter((article) => !article.data.draft);

  return articles.map((article) => ({
    params: { slug: getArticlePermalink(article) },
    props: { article },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const article = (props as { article?: Awaited<ReturnType<typeof getCollection<"articles">>>[number] } | undefined)?.article;

  if (!article) {
    return new Response("Not Found", { status: 404 });
  }

  const png = await renderArticleOgPng({
    title: article.data.title?.trim() || "待补充文章标题",
    description: getArticleDescription(article),
    author: article.data.author?.trim() || siteConfig.author.name,
    publishedTime: getArticlePubDate(article),
    modifiedTime: getArticleUpdatedDate(article),
  });

  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
