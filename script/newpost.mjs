#!/usr/bin/env node

import { constants } from "node:fs";
import { access, mkdir, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const articlesDir = path.join(rootDir, "src/content/articles");

function printHelp() {
  console.log(`用法:
  pnpm newpost
  pnpm newpost -- --title "文章标题" --file "文件名"

可选参数:
  --title       文章标题
  --file        文件名，不需要扩展名
  --description 文章简介
  --tags        标签，使用逗号分隔
  --permalink   自定义永久链接
  --author      作者
  --lang        语言，例如 zh-CN
  --updated     更新日期，默认留空
  --draft       是否草稿，支持 true/false
  --toc         是否展示目录，支持 true/false
  --pin         置顶权重，默认 0
  --dry-run     只输出内容，不写入文件
  --help        显示帮助
`);
}

function parseArgs(argv) {
  const options = {
    author: "",
    description: "",
    draft: false,
    dryRun: false,
    file: "",
    help: false,
    lang: "",
    permalink: "",
    pin: 0,
    tags: [],
    title: "",
    toc: true,
    updated: "",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--") {
      continue;
    }

    if (arg === "--help" || arg === "-h") {
      options.help = true;
      continue;
    }

    if (arg === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    if (arg === "--draft") {
      options.draft = parseBoolean(readValue(argv, index, arg), arg);
      index += 1;
      continue;
    }

    if (arg === "--toc") {
      options.toc = parseBoolean(readValue(argv, index, arg), arg);
      index += 1;
      continue;
    }

    if (arg === "--pin") {
      const value = readValue(argv, index, arg);
      const pin = Number.parseInt(value, 10);
      if (Number.isNaN(pin)) {
        throw new Error(`${arg} 必须是整数，收到 ${value}`);
      }
      options.pin = pin;
      index += 1;
      continue;
    }

    if (arg === "--title") {
      options.title = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    if (arg === "--file") {
      options.file = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    if (arg === "--description") {
      options.description = readValue(argv, index, arg);
      index += 1;
      continue;
    }

    if (arg === "--tags") {
      options.tags = parseTags(readValue(argv, index, arg));
      index += 1;
      continue;
    }

    if (arg === "--permalink") {
      options.permalink = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    if (arg === "--author") {
      options.author = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    if (arg === "--lang") {
      options.lang = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    if (arg === "--updated") {
      options.updated = readValue(argv, index, arg).trim();
      index += 1;
      continue;
    }

    throw new Error(`未知参数: ${arg}`);
  }

  return options;
}

function readValue(argv, index, flag) {
  const value = argv[index + 1];
  if (typeof value === "undefined" || value.startsWith("--")) {
    throw new Error(`${flag} 需要一个值`);
  }
  return value;
}

function parseBoolean(value, flag) {
  const normalized = value.trim().toLowerCase();

  if (["true", "1", "yes", "y"].includes(normalized)) {
    return true;
  }

  if (["false", "0", "no", "n"].includes(normalized)) {
    return false;
  }

  throw new Error(`${flag} 仅支持 true/false，收到 ${value}`);
}

function parseTags(value) {
  return value
    .split(/[,\uFF0C]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function sanitizeFileStem(value) {
  return value
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/\.+$/g, "")
    .trim();
}

function formatDateTime(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteOffset = Math.abs(offsetMinutes);
  const offsetHours = pad2(Math.floor(absoluteOffset / 60));
  const offsetRemainder = pad2(absoluteOffset % 60);

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetRemainder}`;
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function yamlString(value) {
  return JSON.stringify(value);
}

function renderTags(tags) {
  if (tags.length === 0) {
    return "tags: []";
  }

  return `tags:\n${tags.map((tag) => `  - ${yamlString(tag)}`).join("\n")}`;
}

function buildFrontmatter(options) {
  const lines = [
    "---",
    `title: ${yamlString(options.title)}`,
    `pubDate: ${yamlString(options.pubDate)}`,
    `description: ${yamlString(options.description)}`,
    `updated: ${yamlString(options.updated)}`,
  ];

  if (options.author) {
    lines.push(`author: ${yamlString(options.author)}`);
  }

  lines.push(renderTags(options.tags));
  lines.push(`draft: ${options.draft}`);
  lines.push(`pin: ${options.pin}`);
  lines.push(`toc: ${options.toc}`);
  lines.push(`lang: ${yamlString(options.lang)}`);
  lines.push(`permalink: ${yamlString(options.permalink)}`);
  lines.push("---", "", "在这里写正文。", "");

  return lines.join("\n");
}

async function promptForMissing(options) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    if (!options.title) {
      throw new Error("非交互模式下必须传入 --title");
    }
    return options;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    if (!options.title) {
      options.title = (await rl.question("文章标题: ")).trim();
    }

    if (!options.title) {
      throw new Error("文章标题不能为空");
    }

    if (!options.file) {
      const defaultFile = sanitizeFileStem(options.title);
      const answer = await rl.question(`文件名（默认: ${defaultFile}）: `);
      options.file = answer.trim() || defaultFile;
    }

    if (!options.description) {
      options.description = await rl.question("文章简介（可留空）: ");
    }

    if (options.tags.length === 0) {
      const answer = await rl.question("标签（逗号分隔，可留空）: ");
      options.tags = parseTags(answer);
    }

    if (!options.permalink) {
      options.permalink = (await rl.question("permalink（可留空）: ")).trim();
    }

    if (!options.author) {
      options.author = (await rl.question("author（可留空）: ")).trim();
    }
  } finally {
    rl.close();
  }

  return options;
}

async function ensureTargetDoesNotExist(filePath) {
  try {
    await access(filePath, constants.F_OK);
    throw new Error(`文件已存在: ${path.relative(rootDir, filePath)}`);
  } catch (error) {
    if (error?.code === "ENOENT") {
      return;
    }
    throw error;
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  await promptForMissing(options);

  const fileStem = sanitizeFileStem(options.file || options.title);
  if (!fileStem) {
    throw new Error("文件名不能为空");
  }

  const filePath = path.join(articlesDir, `${fileStem}.md`);
  const content = buildFrontmatter({
    ...options,
    file: fileStem,
    pubDate: formatDateTime(),
  });

  if (options.dryRun) {
    console.log(`# ${path.relative(rootDir, filePath)}`);
    console.log(content);
    return;
  }

  await mkdir(articlesDir, { recursive: true });
  await ensureTargetDoesNotExist(filePath);
  await writeFile(filePath, content, "utf8");

  console.log(`已创建: ${path.relative(rootDir, filePath)}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
