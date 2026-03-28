# 仓库指南

## 项目结构与模块组织

本仓库是一个极简的 Astro 网站。

- `src/pages/`：路由页面（目前为 `index.astro`）。
- `src/styles/`：全局样式和 Markdown 样式（`global.css`、`markdown.css`）。
- `src/content/`：Markdown 内容条目（例如 `articles/example.md`）。
- `src/content.config.ts`：Astro 内容集合和 frontmatter schema。
- `public/`：静态资源（网站图标、图片、可下载文件）。
- 根配置文件：`astro.config.ts`、`tailwind.config.ts`、`tsconfig.json`。

将新页面放在 `src/pages` 中，将可重用的 UI 组件放在 `src/components` 中（需要时创建），并将内容条目放在 `src/content` 中对应的集合文件夹下。

## 构建、测试和开发命令

- `pnpm dev`：启动本地开发服务器。
- `pnpm build`：在 `dist/` 目录下创建生产版本。
- `pnpm preview`：在本地预览已构建的网站。
- `pnpm astro check`：运行 Astro 类型/内容检查。

请使用 `package.json` 文件中定义的 Node 版本 `>=22.12.0`。

## 编码风格和命名约定

- 使用 Astro 配置文件所采用的 TypeScript/ESM 风格。
- 建议在 `.ts`、`.astro` 和 `.css` 文件中使用两个空格的缩进。
- 内容文件使用 kebab-case 命名（例如：`my-first-article.md`）。
- 保持 frontmatter 字段与 `src/content.config.ts` 的 schema 一致（例如，`title`、`pubDate`、`draft`、`tags`）。

目前尚未配置格式化/代码检查工具；请尽量减少更改，并与现有文件保持一致。

## 测试指南

目前尚未配置专用的自动化测试框架。在提交 PR 之前，请执行以下最低限度的检查：

1. 运行 `pnpm astro check`。
2. 运行 `pnpm build`。
3. 在 `pnpm dev` 中手动验证受影响的路由。

如果您添加了测试框架，请将测试放在源文件附近或 `src/tests/` 目录下，并在此处记录新命令。

## 提交和拉取请求指南

当前的提交历史记录使用简短、描述性的提交消息（通常为中文），例如“第一次提交”和“Tailwind CSS 依赖”。请遵循这种风格：每次提交只包含一个重点更改，并附上简洁的摘要。

对于拉取请求，请包含：

1. 更改的内容和原因。
2. 受影响的路径（例如 `src/content.config.ts`）。
3. 验证步骤和结果（`pnpm build`，`pnpm astro check`）。
4. 用户界面可见更改的屏幕截图。