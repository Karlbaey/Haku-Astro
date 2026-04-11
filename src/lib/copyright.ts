import type { SiteConfig } from "../types";

interface CopyrightInput {
  siteUrl: string;
  pathname: string;
  license?: SiteConfig["copyright"];
}

export interface ArticleCopyrightCard {
  articleUrl: string;
  licenseName: string;
  licenseUrl: string;
  summary: string;
}

export function getArticleCopyrightCard(input: CopyrightInput): ArticleCopyrightCard | undefined {
  if (!input.license?.enabled) {
    return undefined;
  }

  const articleUrl = new URL(input.pathname, input.siteUrl).toString();

  switch (input.license.license) {
    case "cc-by-nc-sa-4.0":
      return {
        articleUrl,
        licenseName: "CC BY-NC-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        summary: "除特别声明外，本文采用知识共享署名-非商业性使用-相同方式共享 4.0 国际许可协议进行许可。",
      };
    default:
      return undefined;
  }
}
