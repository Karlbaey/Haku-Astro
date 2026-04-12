import type { SiteConfig } from "./types";

export const siteConfig: SiteConfig = {
  title: "Haku",
  subtitle: "卡尔白的纸箱📦",
  description: "卡尔白的纸箱📦",
  lang: "zh-CN",
  siteUrl: "https://re.karlbaey.top",
  copyright: {
    enabled: true,
    license: "cc-by-nc-sa-4.0",
    // Future ideas:
    // license: "cc-by-4.0",
    // license: "cc-by-sa-4.0",
    // license: "cc0-1.0",
    // license: "copyleft",
  },
  friendsApplication: {
    github: {
      owner: "Karlbaey",
      repo: "Karlblogs-Comments",
    },
    issueTitlePrefix: "[友链申请]",
    issueBodyHeader: "请确认以下信息无误，我会尽快回访。",
    buttonLabel: "申请友链",
    dialogTitle: "提交友链申请",
    dialogDescription: "填写站点信息后，将跳转到 GitHub Issues 页面并自动带上申请内容。",
    submitLabel: "发送申请",
    cancelLabel: "取消",
  },
  author: {
    name: "Karlbaey",
  },
  theme: {
    primaryColor: "#111827",
    darkMode: true,
    font: "Noto Sans SC",
  },
  posts: {
    perPage: 7,
    excerptLength: 140,
    showReadingTime: true,
  },
  analytics: {
    googleAnalytics: {
      measurementId: "G-BKJ5EF2BLM",
    },
    umami: {
      websiteId: "ba106b2c-6b51-4111-880b-cb4f82a84cd3",
    },
  },
  comments: {
    defaultProvider: "giscus",
    giscus: {
      repo: 'Karlbaey/Karlblogs-Comments',
      repoId: 'R_kgDON2YNqA',
      category: 'Announcements',
      categoryId: 'DIC_kwDON2YNqM4Cm0iB',
      mapping: 'pathname',
      strict: '0',
      reactionsEnabled: '1',
      inputPosition: 'top',
    },
    waline: {
      enabled: true,
      serverUrl: "https://wa.karlbaey.top",
      turnstileKey: "0x4AAAAAACjZ2i92lseLg6_w",
      lang: "zh",
      login: "enable",
      requiredMeta: ["nick", "mail"],
      emoji: [],
      commentSorting: "latest",
    },
  },
};

export default siteConfig;
