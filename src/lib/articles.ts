import type { CollectionEntry } from "astro:content";
import siteConfig from "../config";

type ArticleEntry = CollectionEntry<"articles">;

function cleanSlug(raw: string): string {
  return raw.trim().replace(/^\/+|\/+$/g, "");
}

export function getArticlePermalink(entry: ArticleEntry): string {
  const permalink = entry.data.permalink ? cleanSlug(entry.data.permalink) : "";
  if (permalink.length > 0) {
    return permalink;
  }

  return cleanSlug(entry.id);
}

export function getArticleHref(entry: ArticleEntry): string {
  return `/articles/${getArticlePermalink(entry)}/`;
}

export function getArticlePubDate(entry: ArticleEntry): Date | undefined {
  return entry.data.pubDate;
}

export function getArticleUpdatedDate(entry: ArticleEntry): Date | undefined {
  return entry.data.updated;
}

export function sortArticlesByPubDate<T extends ArticleEntry>(articles: T[]): T[] {
  return [...articles].sort((a, b) => {
    const aTime = getArticlePubDate(a)?.getTime() ?? 0;
    const bTime = getArticlePubDate(b)?.getTime() ?? 0;
    return bTime - aTime;
  });
}

export function getPublishedArticles<T extends ArticleEntry>(articles: T[]): T[] {
  return sortArticlesByPubDate(articles.filter((article) => !article.data.draft));
}

export function getPostsPerPage(): number {
  const perPage = Math.trunc(siteConfig.posts.perPage);
  return Number.isFinite(perPage) && perPage > 0 ? perPage : 10;
}

export function getPaginationHref(page: number): string {
  return page <= 1 ? "/" : `/page/${page}/`;
}
