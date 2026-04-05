import { createRequire } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

import siteConfig from "../config.ts";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const PROJECT_ROOT = process.cwd();
const FAVICON_PNG_PATH = join(PROJECT_ROOT, "public/favicon.ico");
const FAVICON_SVG_PATH = join(PROJECT_ROOT, "public/favicon.svg");
const OG_FONT_PATH = join(PROJECT_ROOT, "src/assets/fonts/NotoSansCJKsc-Regular.otf");
const OG_FONT_FAMILY = "Noto Sans CJK SC";

const OG_TYPOGRAPHY = {
  site: {
    font: `${OG_FONT_FAMILY} 24`,
    width: 500,
    height: 40,
  },
  title: {
    font: `${OG_FONT_FAMILY} 68`,
    width: 1000,
    spacing: 4,
  },
  description: {
    font: `${OG_FONT_FAMILY} 24`,
    width: 920,
    height: 88,
    spacing: 4,
  },
  meta: {
    font: `${OG_FONT_FAMILY} 20`,
    width: 920,
    height: 36,
  },
} as const;

const OG_LAYOUT = {
  site: {
    left: 144,
    top: 81,
  },
  title: {
    left: 84,
    top: 220,
  },
  description: {
    left: 84,
    top: 392,
  },
  meta: {
    left: 84,
    top: 522,
  },
} as const;

let sharpModulePromise: Promise<any> | undefined;

interface ArticleOgOptions {
  title: string;
  description: string;
  author: string;
  publishedTime?: Date;
  modifiedTime?: Date;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

function splitText(value: string, maxCharsPerLine: number, maxLines: number): string[] {
  const chars = Array.from(value.trim());
  const lines: string[] = [];

  while (chars.length > 0 && lines.length < maxLines) {
    lines.push(chars.splice(0, maxCharsPerLine).join(""));
  }

  if (chars.length > 0 && lines.length > 0) {
    const lastLineChars = Array.from(lines.at(-1) ?? "");
    lines[lines.length - 1] = `${lastLineChars.slice(0, Math.max(0, maxCharsPerLine - 1)).join("")}…`;
  }

  return lines;
}

function formatOgDate(publishedTime?: Date, modifiedTime?: Date): string {
  const target = modifiedTime ?? publishedTime;
  if (!target) {
    return "";
  }

  const date = target.toISOString().slice(0, 10);
  return modifiedTime ? `更新于 ${date}` : date;
}

async function loadSharp() {
  if (!sharpModulePromise) {
    sharpModulePromise = (async () => {
      const require = createRequire(import.meta.url);

      try {
        const sharpPath = require.resolve("sharp");
        return (await import(pathToFileURL(sharpPath).href)).default;
      } catch {
        const pnpmDir = join(PROJECT_ROOT, "node_modules/.pnpm");
        const entries = await readdir(pnpmDir);
        const sharpEntry = entries.find((entry) => entry.startsWith("sharp@"));

        if (!sharpEntry) {
          throw new Error("Sharp is not available in node_modules/.pnpm");
        }

        const sharpPath = join(pnpmDir, sharpEntry, "node_modules/sharp/lib/index.js");
        return (await import(pathToFileURL(sharpPath).href)).default;
      }
    })();
  }

  const sharp = await sharpModulePromise;
  sharp.cache?.(false);
  return sharp;
}

export async function createFaviconOgResponse() {
  const png = await readFile(FAVICON_PNG_PATH);
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

async function loadFaviconDataUrl() {
  const faviconSvg = await readFile(FAVICON_SVG_PATH, "utf8");
  return `data:image/svg+xml;base64,${Buffer.from(faviconSvg).toString("base64")}`;
}

export function getOgFontPath(): string {
  return OG_FONT_PATH;
}

export function getOgTypography() {
  return OG_TYPOGRAPHY;
}

export function getOgLayout() {
  return OG_LAYOUT;
}

export function getOgDescriptionText(value: string): string {
  return value.trim();
}

export function getOgTitleText(value: string): string {
  return value.trim();
}

export async function renderArticleOgPng(options: ArticleOgOptions) {
  const sharp = await loadSharp();
  const faviconDataUrl = await loadFaviconDataUrl();
  const titleText = getOgTitleText(options.title);
  const descriptionText = getOgDescriptionText(options.description);
  const metaLine = [formatOgDate(options.publishedTime, options.modifiedTime), options.author]
    .filter(Boolean)
    .join(" · ");

  const svg = `
    <svg width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" rx="32" fill="#f4efe8" />
      <rect x="32" y="32" width="1136" height="566" rx="24" fill="#fffaf2" stroke="#d9cabb" />
      <image href="${faviconDataUrl}" x="84" y="74" width="44" height="44" />
    </svg>
  `;

  return sharp(Buffer.from(svg))
    .composite([
      {
        input: {
          text: {
            text: siteConfig.title,
            font: OG_TYPOGRAPHY.site.font,
            fontfile: OG_FONT_PATH,
            rgba: true,
            width: OG_TYPOGRAPHY.site.width,
            height: OG_TYPOGRAPHY.site.height,
          },
        },
        left: OG_LAYOUT.site.left,
        top: OG_LAYOUT.site.top,
      },
      {
        input: {
          text: {
            text: titleText,
            font: OG_TYPOGRAPHY.title.font,
            fontfile: OG_FONT_PATH,
            rgba: true,
            width: OG_TYPOGRAPHY.title.width,
            spacing: OG_TYPOGRAPHY.title.spacing,
            wrap: "word-char",
          },
        },
        left: OG_LAYOUT.title.left,
        top: OG_LAYOUT.title.top,
      },
      {
        input: {
          text: {
            text: descriptionText,
            font: OG_TYPOGRAPHY.description.font,
            fontfile: OG_FONT_PATH,
            rgba: true,
            width: OG_TYPOGRAPHY.description.width,
            height: OG_TYPOGRAPHY.description.height,
            spacing: OG_TYPOGRAPHY.description.spacing,
            wrap: "word-char",
          },
        },
        left: OG_LAYOUT.description.left,
        top: OG_LAYOUT.description.top,
      },
      {
        input: {
          text: {
            text: metaLine,
            font: OG_TYPOGRAPHY.meta.font,
            fontfile: OG_FONT_PATH,
            rgba: true,
            width: OG_TYPOGRAPHY.meta.width,
            height: OG_TYPOGRAPHY.meta.height,
          },
        },
        left: OG_LAYOUT.meta.left,
        top: OG_LAYOUT.meta.top,
      },
    ])
    .png()
    .toBuffer();
}
