# Repository Guidelines

## 项目结构与模块组织

本仓库是一个极简的 Astro 网站，主要代码位于 `src/`。路由页面放在 `src/pages/`，可复用组件按分类放在 `src/components/`，共享布局位于 `src/layout/`。Markdown 内容集中在 `src/content/articles/`，内容集合配置放在 `src/content.config.ts`。全局样式和 Markdown 样式分别位于 `src/styles/`，内容渲染相关的 remark/rehype 插件位于 `src/plugins/`。静态资源放在 `public/`，如 `public/favicon.svg`。

## 构建、测试与开发命令

- `pnpm dev`：启动本地开发服务器并启用热更新，适合日常开发。
- `pnpm build`：构建生产版本，输出到 `dist/`。
- `pnpm astro check`：执行 Astro 类型检查和内容模式校验。
- `pnpm astro preview`：本地预览构建结果；如果沿用现有脚本，也可使用 `pnpm pr`。

提交前至少运行 `pnpm astro check` 和 `pnpm build`。如修改了页面、样式或 Markdown 渲染逻辑，再用 `pnpm dev` 手动检查受影响路由。

假如 `astro check` 抛出了 hints，尽可能根据输出结果编辑对应部分，减少 hint 数量。保证功能不受影响。

## 编码风格和命名约定

- 使用 Astro 配置文件所采用的 TypeScript/ESM 风格。
- 建议在 `.ts`、`.astro` 和 `.css` 文件中使用 2 个空格缩进。
- 尽可能使用 kebab-case 命名 Markdown 条目，例如 `my-first-article.md`。
- 保持 frontmatter 与集合模式（`title`、`pubDate`、`draft`、`tags` 等）保持一致。
- 对于颜色变量，请使用十六进制值（标准命名值，例如 `transparent` 除外）。避免使用动态颜色函数，例如 `color-mix()`。
- 添加新功能时，优先在 `src/components/` 文件夹中寻找正确的分类（如 `src/components/Articles/`），接着在正确分类下写组件，最后将组件引入 Layout 中，并确认组件可用且性能良好。

## 测试与内容验证

当前没有独立单元测试框架，验证以构建和手动检查为主。若修改了 `src/plugins/` 或 Markdown 渲染链路，请在 `src/content/articles/` 中补充具有代表性的示例内容，方便本地验证输出。

## 提交与 Pull Request 规范

提交信息遵循现有历史，使用简短、明确的中文描述，例如 `修复 blockquote 样式`、`添加标签系统`。每次提交只聚焦一个逻辑改动。Pull Request 需说明变更目的、受影响的路由或文件；若有可见 UI 变化，请附截图。涉及内容模式、frontmatter 字段或插件行为变更时，请在描述中明确指出，便于审核者复测。
