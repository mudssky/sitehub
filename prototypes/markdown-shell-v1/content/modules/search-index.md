---
type: module
---
# 搜索索引模块

`internal/search` 读取 [[content-pipeline|内容处理模块]] 写出的候选文档，建立新的索引代次；查询经 REST API 转发到 Meilisearch，浏览器与 MCP 共用同一套语义。用户视角的查询语法见 [[guide-search|搜索指南]]。

## 一次查询

```mermaid
%% mock: search-seq
sequenceDiagram
  participant C as 浏览器 / MCP
  participant A as sitehub API
  participant M as Meilisearch
  C->>A: GET /api/v1/search?q=…
  A->>A: 捕获一次成功快照
  A->>M: multi-search（分面 + 高亮分隔符）
  M-->>A: hits、facetDistribution
  A-->>C: 转义后的片段与 <mark>
```

快照规则见 [[design-search#查询捕获一次成功快照|查询捕获一次成功快照]]；写入顺序见 [[design-search#索引写入时序]]。

## 文件

| 文件 | 职责 |
| --- | --- |
| `internal/search/index.go`、`generation_store.go` | 按代次写入文档、记录成功代次 |
| `internal/search/query.go`、`syntax.go`、`meili_search.go` | 解析查询语法、拼 multi-search、处理高亮 |
| `internal/search/filter.go`、`group.go` | 范围筛选、析取分面、按页面合并 |

命令行查询见 [CLI 的查询文档](../guide-cli.md#查询文档)。同义词与停用词的配置还没有页面：[[meilisearch-settings]]。
