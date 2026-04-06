import type { SiteConfig } from "../types";

type CommentsConfig = NonNullable<SiteConfig["comments"]>;
type GiscusConfig = NonNullable<CommentsConfig["giscus"]>;
type WalineConfig = NonNullable<CommentsConfig["waline"]>;

export type CommentProviderName = "giscus" | "waline";

interface ArticleCommentsInput {
  title: string;
  pathname: string;
  url: string;
}

export interface CommentsContext {
  defaultProvider: CommentProviderName;
  providers: CommentProviderName[];
  article: {
    id: string;
    title: string;
    pathname: string;
    url: string;
  };
  giscus?: GiscusConfig;
  waline?: WalineConfig;
}

function hasText(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, "");
}

function isEnabled(explicit: boolean | undefined): boolean {
  return explicit !== false;
}

function hasValidGiscusConfig(config: GiscusConfig | undefined): config is GiscusConfig {
  return Boolean(
    config &&
      isEnabled(config.enabled) &&
      hasText(config.repo) &&
      hasText(config.repoId) &&
      hasText(config.category) &&
      hasText(config.categoryId),
  );
}

function hasValidWalineConfig(config: WalineConfig | undefined): config is WalineConfig {
  return Boolean(config && isEnabled(config.enabled) && hasText(config.serverUrl));
}

export function getEnabledCommentProviders(config: CommentsConfig): CommentProviderName[] {
  const enabledProviders: CommentProviderName[] = [];

  if (hasValidGiscusConfig(config.giscus)) {
    enabledProviders.push("giscus");
  }

  if (hasValidWalineConfig(config.waline)) {
    enabledProviders.push("waline");
  }

  if (enabledProviders.length <= 1) {
    return enabledProviders;
  }

  const preferredProvider = config.defaultProvider;
  if (!preferredProvider || !enabledProviders.includes(preferredProvider)) {
    return enabledProviders;
  }

  return [preferredProvider, ...enabledProviders.filter((provider) => provider !== preferredProvider)];
}

export function createCommentsContext(
  config: CommentsConfig,
  article: ArticleCommentsInput,
): CommentsContext {
  const providers = getEnabledCommentProviders(config);
  const defaultProvider = providers[0] ?? "giscus";

  return {
    defaultProvider,
    providers,
    article: {
      id: trimSlashes(article.pathname),
      title: article.title.trim(),
      pathname: article.pathname,
      url: article.url,
    },
    ...(hasValidGiscusConfig(config.giscus) ? { giscus: config.giscus } : {}),
    ...(hasValidWalineConfig(config.waline) ? { waline: config.waline } : {}),
  };
}
