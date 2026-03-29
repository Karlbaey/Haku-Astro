export interface SiteConfig {
  title: string;
  subtitle: string;
  description: string;
  lang: string;
  siteUrl: string;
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
