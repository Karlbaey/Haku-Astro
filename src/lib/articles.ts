import type { CollectionEntry } from "astro:content";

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
