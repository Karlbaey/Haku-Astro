interface FeedArticleEntry {
  id: string;
  body?: string;
  data: {
    title: string;
    description?: string;
    permalink?: string;
    pubDate?: Date;
    updated?: Date;
    draft?: boolean;
    tags?: string[];
  };
}

interface RobotsTxtInput {
  siteUrl: string;
  disallowPaths?: string[];
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/g, "");
}

function trimSlashes(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, "");
}

function stripMarkdownAndHtml(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)]\[[^\]]*]/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateByChars(text: string, maxChars: number): string {
  return Array.from(text).slice(0, maxChars).join("");
}

function getEntryDescription(entry: FeedArticleEntry): string {
  const manualDescription = entry.data.description?.trim();
  if (manualDescription) {
    return manualDescription;
  }

  return `${truncateByChars(stripMarkdownAndHtml(entry.body ?? ""), 60)}……`;
}

function getEntryHref(entry: FeedArticleEntry): string {
  const permalink = entry.data.permalink ? trimSlashes(entry.data.permalink) : trimSlashes(entry.id);
  return `/articles/${permalink}/`;
}

export function createRssFeedItems(entries: FeedArticleEntry[]) {
  return entries
    .filter((entry) => !entry.data.draft)
    .sort((left, right) => {
      const leftTime = left.data.pubDate?.getTime() ?? 0;
      const rightTime = right.data.pubDate?.getTime() ?? 0;
      return rightTime - leftTime;
    })
    .map((entry) => ({
      title: entry.data.title,
      link: getEntryHref(entry),
      pubDate: entry.data.pubDate,
      description: getEntryDescription(entry),
      categories: entry.data.tags ?? [],
    }));
}

export function buildRobotsTxt({ siteUrl, disallowPaths = [] }: RobotsTxtInput): string {
  const normalizedSiteUrl = trimTrailingSlash(siteUrl);
  const lines = [
    "User-agent: *",
    "Allow: /",
    ...disallowPaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${normalizedSiteUrl}/sitemap-index.xml`,
  ];

  return `${lines.join("\n")}\n`;
}
