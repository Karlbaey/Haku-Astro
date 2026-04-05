---
title: "Mermaid 图表示例"
pubDate: 2026-04-04
description: "一页集中查看多种 Mermaid 图表在文章中的渲染效果，并顺带观察连续渲染表现。"
updated: 2026-04-05
draft: false
tags:
  - "Mermaid"
  - "图表"
  - "示例"
permalink: "mermaid-demo"
---

这篇文章专门用来观察 Mermaid 图表在正文里的样式表现。前半部分是常见图表类型画廊，后半部分额外放了两张稍宽一点的图，用来顺带看看连续渲染时的表现。

## 流程图

用最常见的流程图先看节点、连线和留白。

```mermaid
flowchart LR
  A[需求确认] --> B[设计方案]
  B --> C[开发实现]
  C --> D[联调测试]
  D --> E[上线发布]
  B --> F[风险评估]
  F --> C
```

## 时序图

这一类可以看长标签、纵向节奏和箭头密度。

```mermaid
sequenceDiagram
  participant U as 用户
  participant W as Web
  participant A as API
  participant D as 数据库

  U->>W: 打开文章页
  W->>A: 请求文章数据
  A->>D: 查询内容
  D-->>A: 返回结果
  A-->>W: 返回 JSON
  W-->>U: 渲染完成
```

## 状态图

状态图能看出节点圆角、转移箭头和紧凑布局的观感。

```mermaid
stateDiagram-v2
  [*] --> 草稿
  草稿 --> 审阅中: 提交
  审阅中 --> 已发布: 通过
  审阅中 --> 草稿: 打回
  已发布 --> 已归档: 下线
  已归档 --> [*]
```

## ER 图

ER 图可以观察关系线、菱形标签和多块数据表的排布。

```mermaid
erDiagram
  USER ||--o{ ARTICLE : creates
  ARTICLE ||--o{ COMMENT : receives
  ARTICLE }o--o{ TAG : has
  USER {
    int id
    string name
    string email
  }
  ARTICLE {
    int id
    string title
    date pub_date
  }
  COMMENT {
    int id
    string content
  }
  TAG {
    int id
    string label
  }
```

## Journey 图

Journey 图能看阶段标签和分段布局是否清楚。

```mermaid
journey
  title 一篇文章从想法到发布
  section 准备
    记录灵感: 4: 作者
    查资料: 3: 作者
  section 编写
    写初稿: 5: 作者
    修改结构: 4: 作者
  section 发布
    校对链接: 3: 作者, 编辑
    正式发布: 5: 编辑
```

## 饼图

饼图比较适合看标签和整体对比关系。

```mermaid
pie
  title 每周内容工作时间分布
  "写作" : 40
  "阅读" : 20
  "整理" : 15
  "配图" : 10
  "发布" : 15
```

## Git 图

Git 图可以顺手看看比较密集的分支线条。

```mermaid
gitGraph
  commit id: "init"
  branch feature/mermaid
  checkout feature/mermaid
  commit id: "viewer"
  commit id: "style"
  checkout main
  commit id: "docs"
  merge feature/mermaid
  commit id: "release"
```

## 时间线

时间线能观察长文本标题在横向空间里的表现。

```mermaid
timeline
  title 博客迭代时间线
  2024 : 初始页面上线
  2025 : 加入目录和图片缩放
       : 接入 Mermaid 与 KaTeX
  2026 : 调整 Mermaid 极简样式
       : 补充图表示例画廊
```

## 宽图示例一

这一张故意做得更宽一点，用来观察拖拽、缩放和初始适配。

```mermaid
flowchart LR
  Idea[记录想法] --> Outline[整理提纲]
  Outline --> Draft[写出初稿]
  Draft --> Review[校对内容]
  Review --> Publish[发布文章]
  Draft --> Assets[准备配图]
  Assets --> Publish
  Outline --> Research[补充资料]
  Research --> Draft
  Publish --> Share[同步社交平台]
  Publish --> Archive[归档索引]
  Share --> Feedback[收集反馈]
  Feedback --> Idea
```

## 宽图示例二

最后一张节点数更多一些，但仍然保持简单，适合看连续渲染时页面是否还够干净。

```mermaid
flowchart TB
  subgraph 内容输入
    A1[草稿箱]
    A2[灵感记录]
    A3[资料链接]
  end

  subgraph 编辑过程
    B1[筛选主题]
    B2[整理结构]
    B3[撰写正文]
    B4[校对排版]
  end

  subgraph 发布出口
    C1[文章页面]
    C2[首页摘要]
    C3[标签归档]
    C4[站点地图]
  end

  A1 --> B1
  A2 --> B1
  A3 --> B2
  B1 --> B2
  B2 --> B3
  B3 --> B4
  B4 --> C1
  C1 --> C2
  C1 --> C3
  C1 --> C4
```
