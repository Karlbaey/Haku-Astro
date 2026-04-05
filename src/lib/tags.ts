import type { CollectionEntry } from "astro:content";

type ArticleEntry = CollectionEntry<"articles">;

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

function normalizeTag(tag: string): string {
  return tag.trim();
}

function isPublishedArticle(article: ArticleEntry): boolean {
  return !article.data.draft;
}

function getNormalizedArticleTags(article: ArticleEntry): string[] {
  return [...new Set(
    (article.data.tags ?? [])
      .map(normalizeTag)
      .filter((tag) => tag.length > 0),
  )];
}

export function getTagSlug(tag: string): string {
  return encodeURIComponent(normalizeTag(tag));
}

export function getTagHref(tag: string): string {
  return `/tags/${getTagSlug(tag)}/`;
}

export function getAllTags(articles: ArticleEntry[]): TagSummary[] {
  const tagCounts = new Map<string, number>();

  for (const article of articles) {
    if (!isPublishedArticle(article)) {
      continue;
    }

    for (const tag of getNormalizedArticleTags(article)) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  return [...tagCounts.entries()]
    .map(([name, count]) => ({
      name,
      slug: getTagSlug(name),
      count,
    }))
    .sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }

      return a.name.localeCompare(b.name, "zh-CN");
    });
}

export function getArticlesByTag(articles: ArticleEntry[], tagName: string): ArticleEntry[] {
  const normalizedTag = normalizeTag(tagName);

  return articles.filter((article) => {
    if (!isPublishedArticle(article)) {
      return false;
    }

    return getNormalizedArticleTags(article).includes(normalizedTag);
  });
}
