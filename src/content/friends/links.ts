import type { FriendLink, FriendLinkField } from "../../types";

export const friendLinkFields: FriendLinkField[] = [
  {
    key: "name",
    label: "站点名称",
    inputType: "text",
    required: true,
    placeholder: "例如：卡尔白的纸箱",
  },
  {
    key: "url",
    label: "站点链接",
    inputType: "url",
    required: true,
    placeholder: "https://example.com",
  },
  {
    key: "description",
    label: "站点简介",
    inputType: "textarea",
    required: true,
    placeholder: "用一句到两句话介绍你的站点。",
  },
  {
    key: "site",
    label: "展示域名",
    inputType: "text",
    required: true,
    placeholder: "example.com",
  },
  {
    key: "avatar",
    label: "头像链接",
    inputType: "url",
    required: true,
    placeholder: "https://example.com/avatar.png",
  },
  {
    key: "tags",
    label: "标签",
    inputType: "text",
    required: false,
    placeholder: "博客, 技术, 生活",
    description: "多个标签请用英文逗号分隔；留空将默认使用“随笔”。",
  },
];

export const friendLinks: FriendLink[] = [
  {
    name: "示例朋友",
    url: "https://example.com",
    description: "这里写一小段站点介绍，后续可直接替换成真实友链信息。",
    site: "example.com",
    avatar: "https://example.com/avatar.png",
    tags: ["博客"],
  },
];
