import { friendLinkFields } from "../content/friends/links.ts";
import type { FriendLink } from "../types";

export interface FriendsApplicationConfig {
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
}

export interface FriendApplicationInput {
  name: string;
  url: string;
  description: string;
  site: string;
  avatar: string;
  tags?: string;
}

export function normalizeTags(tags?: string | string[]): string[] {
  if (Array.isArray(tags)) {
    const normalized = tags.map((tag) => tag.trim()).filter(Boolean);
    return normalized.length > 0 ? normalized : ["博客"];
  }

  const normalized = `${tags ?? ""}`
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return normalized.length > 0 ? normalized : ["博客"];
}

export function normalizeFriendApplication(input: FriendApplicationInput): FriendLink {
  return {
    name: input.name.trim(),
    url: input.url.trim(),
    description: input.description.trim(),
    site: input.site.trim(),
    avatar: input.avatar.trim(),
    tags: normalizeTags(input.tags),
  };
}

export function buildFriendIssueBody(config: FriendsApplicationConfig, input: FriendApplicationInput): string {
  const normalized = normalizeFriendApplication(input);
  const fieldValues: Record<string, string> = {
    ...normalized,
    tags: (normalized.tags ?? ["博客"]).join("、"),
  };
  const codeBlock = [
    "  {",
    `    name: "${escapeString(normalized.name)}",`,
    `    url: "${escapeString(normalized.url)}",`,
    `    description: "${escapeString(normalized.description)}",`,
    `    site: "${escapeString(normalized.site)}",`,
    `    avatar: "${escapeString(normalized.avatar)}",`,
    `    tags: [${(normalized.tags ?? ["博客"]).map((tag) => `"${escapeString(tag)}"`).join(", ")}],`,
    "  },",
  ].join("\n");

  return [
    config.issueBodyHeader.trim(),
    "",
    ...friendLinkFields.map((field) => `- ${field.label}：${fieldValues[field.key] ?? ""}`),
    "",
    "<!-- 下方为自动生成的代码，填写到博客时我会以下面的为准 -->",
    "",
    "```typescript",
    codeBlock,
    "```",
  ].join("\n");
}

export function buildFriendIssueUrl(config: FriendsApplicationConfig, input: FriendApplicationInput): URL {
  const normalized = normalizeFriendApplication(input);
  const url = new URL(
    `https://github.com/${config.github.owner.trim()}/${config.github.repo.trim()}/issues/new`,
  );

  url.searchParams.set("title", `${config.issueTitlePrefix.trim()} ${normalized.name}`.trim());
  url.searchParams.set("body", buildFriendIssueBody(config, input));

  return url;
}

function escapeString(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"");
}
