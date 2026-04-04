# 仓库指南

## 项目结构与模块组织

本仓库是一个极简的 Astro 网站。

- `src/pages/`：路由入口文件（例如，`index.astro`、`articles/[...slug].astro`）。
- `src/components/`：可复用的 UI 组件（卡片、元数据、标签列表）。
- `src/layout/`：共享的页面框架和 `<head>` 结构。
- `src/content/`：Markdown 内容集合（`articles/*.md`）。
- `src/styles/`：全局样式和 Markdown 特定样式。
- `src/plugins/`：用于内容渲染的 Remark/Rehype 插件。
- `public/`：静态文件，例如图标。

请将内容架构的更改保存在 `src/content.config.ts` 中，并相应地更新 frontmatter。

## 构建、测试和开发命令

- `pnpm dev`：启动本地开发服务器并启用热重载。
- `pnpm build`：在 `dist/` 目录下创建生产版本。
- `pnpm preview`：在本地部署构建后的输出。
- `pnpm astro check`：运行 Astro 类型/内容验证。

使用 Node 版本 `>=22.12.0`（参见 `package.json`）。在提交 PR 之前运行这些检查。

## 编码风格和命名约定

- 使用 Astro 配置文件所采用的 TypeScript/ESM 风格。
- 建议在 `.ts`、`.astro` 和 `.css` 文件中使用 2 个空格缩进。
- 尽可能使用 kebab-case 命名 Markdown 条目，例如 `my-first-article.md`。
- 保持 frontmatter 与集合模式（`title`、`pubDate`、`draft`、`tags` 等）保持一致。
- 对于颜色变量，请使用十六进制值（标准命名值，例如 `transparent` 除外）。避免使用动态颜色函数，例如 `color-mix()`。
- 在不影响正常功能的前提下，尽可能根据 `astro check` 的结果规范代码风格。
- 添加新功能时，优先在 `src/components/` 文件夹中寻找正确的分类（如 `src/components/Articles/`），接着在正确分类下写组件，最后将组件引入 Layout 中，并确认组件可用且性能良好。

## 测试指南

目前还没有专门的单元测试框架。每次更改至少需要进行以下验证：

1. 运行 `pnpm astro check`。
2. 运行 `pnpm build`。
3. 通过 `pnpm dev` 手动验证受影响的路由。

如果您添加了渲染逻辑（remark/rehype/插件），请在 `src/content/articles/` 目录下至少提供一个具有代表性的内容示例以供手动验证。

## 提交和拉取请求指南

- 遵循现有的提交历史记录样式：使用简短、描述性的中文提交消息（例如，`修复 blockquote 样式`）。
- 确保每次提交都专注于一个逻辑更改。
- 拉取请求应包含：目的、受影响的路由/文件，以及 UI 更改可见时的屏幕截图。
- 明确说明任何内容模式或插件行为的更改，以便审核人员可以重新测试 Markdown 输出。
