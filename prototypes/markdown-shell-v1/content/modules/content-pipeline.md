---
type: module
---
# 内容处理模块

`internal/content` 把一次 release 的产物变成三样东西：可逐页读取的 Markdown、搜索文档、分区目录图。设计原因见 [[design-pipeline|发布流水线]]，这里只写结构与调用链。

## 调用链

```mermaid
%% mock: content-flow
flowchart TD
  A[上传产物] --> B{分区类型}
  B -->|markdown| C[adapter/markdown]
  B -->|starlight / html| D[adapter/html]
  B -->|openapi| E[adapter/openapi]
  C --> F[候选目录]
  D --> F
  E --> F
  F --> G[搜索索引代次]
  G --> H[整链成功晋升]
```

候选目录写完后才轮到搜索；两边都成功才公开，规则见 [[design-pipeline#整链成功晋升|整链成功晋升]]。搜索侧的代次与快照见 [[design-search]]，被检索的文档由 [[search-index|搜索索引模块]] 写入。

## 目录与职责

| 路径 | 职责 | 主要入口 | 读取 | 写出 | 预算 | 测试 |
| --- | --- | --- | --- | --- | --- | --- |
| `internal/content/generate.go` | 一轮生成：选适配器、合并结果、校验目录图 | `Generate(ctx, job)` | 已激活产物的只读视图 | `<id>.content.candidate.<generation>/` | 128 MiB 生成内容、1 MiB manifest | `generate_test.go`、`processor_test.go` |
| `internal/content/adapter/markdown/` | 解析 front matter、双链图、改写 Markdown、TOC 与反链 | `Extract(ctx, in)` | 分区内全部 `.md` 与图片头 | `MarkdownSections`、Documents、Pages | 8 MiB 单文本、64 MiB 全轮、10 万条边 | `markdown_e2e_test.go` |
| `internal/content/adapter/html/`、`starlight/` | 从静态 HTML 提取正文与标题层级 | `Extract(ctx, in)` | `*.html` | Documents、Pages | 同上 | `extract_test.go` |
| `internal/content/adapter/openapi/` | 按 operation 生成接口 Markdown | `Extract(ctx, in)` | `spec` 指向的规范文件 | `operations/<id>.md` | 同上 | `extract_test.go` |

## markdown 适配器的输出

每个分区一份目录图，页面模型如下。外壳只读这些字段，不重新解析 Markdown：

```go
type MarkdownPage struct {
	Source    string               `json:"source"`
	Path      string               `json:"path"`
	Title     string               `json:"title"`
	BodyHTML  string               `json:"body_html"`
	TOC       []MarkdownHeading    `json:"toc,omitempty"`
	Backlinks []MarkdownBacklink   `json:"backlinks,omitempty"`
	Children  []MarkdownNavigation `json:"children,omitempty"`
	Directory bool                 `json:"directory,omitempty"`
}
```

没有 index 的目录只有 `Children`，不产生页面正文，也不进搜索。

## 生成任务的状态

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> running
  running --> succeeded
  running -->
```

## 要改 X 去哪里

- [x] 加一种分区类型：新建 `internal/content/adapter/<type>/`，在 `generate.go` 注册
- [x] 改 Markdown 链接解析：`adapter/markdown/index.go`、`rewrite.go`
- [ ] 人读页面外壳：尚未实现，见 [[shell-rendering]]
- [ ] 产物目录布局：见 [[design-operations#存储目录|存储目录]]

> 改动适配器输出时，同时检查 `generate.go` 的目录图校验：无 index 目录必须没有 `Source` 与 `BodyHTML`。
