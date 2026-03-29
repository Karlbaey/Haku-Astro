import type { SiteConfig } from "./types";

export const siteConfig: SiteConfig = {
  title: "Haku",
  subtitle: "卡尔白的纸箱📦",
  description: "卡尔白的纸箱📦",
  lang: "zh-CN",
  siteUrl: "https://re.karlbaey.com",
  author: {
    name: "Karlbaey",
  },
  theme: {
    primaryColor: "#111827",
    darkMode: true,
    font: "Noto Sans SC",
  },
  posts: {
    perPage: 10,
    excerptLength: 140,
    showReadingTime: true,
  },
};

export default siteConfig;
