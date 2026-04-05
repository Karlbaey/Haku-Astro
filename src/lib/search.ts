export type SearchHitType = "title" | "tag" | "description" | "body";

interface SearchMatchFields {
  title: string;
  description: string;
  tags: string[];
  excerpt: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function normalizeText(value: string): string {
  return value.trim().toLocaleLowerCase("zh-CN");
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, "");
}

function getSearchTerms(query: string): string[] {
  return [...new Set(normalizeText(query).split(/\s+/).filter(Boolean))];
}

function includesEveryTerm(value: string, terms: string[]): boolean {
  const normalizedValue = normalizeText(stripHtml(value));
  return terms.length > 0 && terms.every((term) => normalizedValue.includes(term));
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPE_MAP[character] ?? character);
}

export function highlightText(value: string, query: string): string {
  const terms = getSearchTerms(query);
  if (terms.length === 0) {
    return escapeHtml(value);
  }

  const source = escapeHtml(value);
  const sortedTerms = [...terms].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sortedTerms.map((term) => escapeRegExp(term)).join("|")})`, "giu");

  return source.replace(pattern, "<mark>$1</mark>");
}

export function normalizeExcerpt(excerpt: string, fallback: string): string {
  if (excerpt.trim().length > 0) {
    return excerpt;
  }

  return escapeHtml(fallback);
}

export function inferSearchHitType(query: string, fields: SearchMatchFields): SearchHitType {
  const terms = getSearchTerms(query);
  if (terms.length === 0) {
    return "body";
  }

  if (includesEveryTerm(fields.title, terms)) {
    return "title";
  }

  if (fields.tags.some((tag) => includesEveryTerm(tag, terms))) {
    return "tag";
  }

  if (includesEveryTerm(fields.description, terms)) {
    return "description";
  }

  return "body";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
