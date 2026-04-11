import siteConfig from "../config.ts";

export type OgType = "website" | "article";
export type TwitterCard = "summary_large_image";
export const DEFAULT_OG_IMAGE_PATH = "/favicon.ico";

export interface PageSeoInput {
  title: string;
  description: string;
  pathname: string;
  imagePath?: string;
  type?: OgType;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

export interface PageSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImageUrl: string;
  ogType: OgType;
  twitterCard: TwitterCard;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

function trimSlashes(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, "");
}

export function buildCanonicalUrl(pathname: string): string {
  const cleanPath = trimSlashes(pathname);
  return cleanPath ? `${siteConfig.siteUrl}/${cleanPath}/` : `${siteConfig.siteUrl}/`;
}

export function buildOgImageUrl(pathname: string): string {
  const cleanPath = trimSlashes(pathname);
  return `${siteConfig.siteUrl}/${cleanPath}`;
}

export function createPageSeo(input: PageSeoInput): PageSeo {
  return {
    title: input.title,
    description: input.description,
    canonicalUrl: buildCanonicalUrl(input.pathname),
    ogImageUrl: buildOgImageUrl(input.imagePath ?? DEFAULT_OG_IMAGE_PATH),
    ogType: input.type ?? "website",
    twitterCard: "summary_large_image",
    author: input.author,
    publishedTime: input.publishedTime,
    modifiedTime: input.modifiedTime,
  };
}
