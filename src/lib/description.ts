import type { CollectionEntry } from "astro:content";

const DEFAULT_DESCRIPTION_LENGTH = 60;

type ArticleEntry = CollectionEntry<"articles">;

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
  if (!text) return "";
  return Array.from(text).slice(0, maxChars).join("");
}

export function getArticleDescription(entry: ArticleEntry, maxChars = DEFAULT_DESCRIPTION_LENGTH): string {
  const manualDescription = entry.data.description?.trim();
  if (manualDescription) {
    return manualDescription;
  }

  const visibleText = stripMarkdownAndHtml(entry.body ?? "");
  return truncateByChars(visibleText, maxChars)+"……";
}
