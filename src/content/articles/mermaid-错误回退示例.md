---
title: "Mermaid 错误回退示例"
pubDate: 2026-04-04
description: "用于验证 Mermaid 图表渲染失败时的回退输出。"
updated: 2026-04-04
draft: false
tags:
  - "Mermaid"
  - "Fallback"
permalink: "mermaid-fallback-demo"
---

下面这个 Mermaid 示例故意包含语法错误：

```mermaid
graph TD
  A[开始] --> B{条件判断}
  B -->|是| C[继续]
  B ->|否| D[这里故意写错箭头语法]
```
