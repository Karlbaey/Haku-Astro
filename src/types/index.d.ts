export interface SiteConfig {
  title: string;
  subtitle: string;
  description: string;
  lang: string;
  siteUrl: string;
  friendsApplication?: {
    github: {
      owner: string;
      repo: string;
    };
    issueTitlePrefix: string;
    issueBodyHeader: string;
    buttonLabel: string;
    dialogTitle: string;
    dialogDescription: string;
    submitLabel: string;
    cancelLabel: string;
  };
  copyright?: {
    enabled?: boolean;
    license: "cc-by-nc-sa-4.0";
  };
  analytics?: {
    googleAnalytics?: {
      measurementId?: string;
    };
    umami?: {
      websiteId?: string;
    };
  };
  comments?: {
    defaultProvider?: "giscus" | "waline";
    giscus?: {
      enabled?: boolean;
      repo: string;
      repoId: string;
      category: string;
      categoryId: string;
      mapping?: "pathname" | "url" | "title" | "og:title" | "specific" | "number";
      strict?: "0" | "1";
      reactionsEnabled?: "0" | "1";
      inputPosition?: "top" | "bottom";
      theme?: string;
      lang?: string;
    };
    waline?: {
      enabled?: boolean;
      serverUrl: string;
      turnstileKey?: string;
      lang?: string;
      emoji?: string[];
      requiredMeta?: Array<"nick" | "mail" | "link">;
      login?: "enable" | "disable" | "force";
      pageSize?: number;
      commentSorting?: "latest" | "oldest" | "hot";
    };
  };
  author: {
    name: string;
    email?: string;
    avatar?: string;
  };
  theme?: {
    primaryColor: string;
    darkMode: boolean;
    font: string;
  };
  posts: {
    perPage: number;
    excerptLength: number;
    showReadingTime: boolean;
  };
}

export interface FriendLink {
  name: string;
  url: string;
  description: string;
  site: string;
  avatar: string;
  tags?: string[];
}

export interface FriendLinkField {
  key: keyof FriendLink;
  label: string;
  inputType: "text" | "url" | "textarea";
  required: boolean;
  placeholder: string;
  description?: string;
}
