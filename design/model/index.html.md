<!-- source: sitehub release  -->

# 站点与分区模型

这一章回答：站点、release 和 section 分别代表什么？仓库里的 `sitehub.yaml` 如何变成服务端使用的 `sitehub.json`，五种 type 又决定什么？ 承接[概览](https://mudssky.github.io/design/overview/)中的项目与站点，本章先建立数据模型；适配器内部行为见[内容适配器](https://mudssky.github.io/design/adapters/)。

## 三个层次

| 概念 | 生命周期 | 负责的事情 |
|---|---|---|
| 站点 site | admin 先登记，随后可多次发布 | 名称、标题、描述、标签、域名和版本指针 |
| release | 一次不同于当前激活产物的上传创建 | 不可变产物、清单、摘要、文件快照和处理状态 |
| section | 声明在某个 release 的清单中 | URL 前缀、适配器类型和 llms 生成策略 |

站点名是默认子域名的标签：小写字母、数字和连字符，首尾不能是连字符，最长 63 字符；连续 `--` 和 `www`、`api`、`mcp`、`admin`、`static` 等保留名不可用。上传不会自动建站，未登记站点返回 404。

## 配置到适配器

查看 Mermaid 源码

```mermaid
flowchart TB
  Config[sitehub.yaml] --> Assemble[CLI 组装产物]
  Assemble --> Manifest[sitehub.json]
  Manifest --> Assign[按分区前缀分配文件]
  Assign --> Adapter[按 type 选择适配器]
  Adapter --> Output[Document 与 Markdown]
```

`sitehub.yaml` 包含 `site`、`title`、`description`、`tags` 和 `sections`。每个 section 的 `from` 指向本地构建输出，CLI 将其复制到 `path` 对应的产物位置，并生成不含 `from` 的 `sitehub.json`。发布配置用 `--file`，服务端 TOML 用 `--config`。YAML 标量必须是字符串，数字标题应写成 `title: "2026"`。

直接上传目录或 tar.gz 可以自带 `sitehub.json`。没有清单时服务端以单个 `html` 根分区处理，标题取站点登记值。清单遵循 JSON Schema，拒绝未知字段；sections 为 1–64 项，描述最长 2000 字符，tags 最多 20 项、每项最多 50 字符。

## 路径不是分类标签

section 的 `path` 必须以 `/` 开头和结尾，`/` 可以兜底。文件按最长完整前缀分配：`/a/` 不匹配 `/ab/`，根分区不会再处理已分给 `/storybook/` 的文件，未被任何分区覆盖的文件不提取。CLI 允许根分区加独立前缀，但拒绝 `/a/` 与 `/a/b/` 这类非根嵌套分区。

| type | 输入与正文选择 | 生成文档 kind | 原站链接 |
|---|---|---|---|
| `html` | HTML 的 `main`、`article`、`body`，去掉外壳并转换 GFM | page、heading | 原 HTML 页面及锚点 |
| `starlight` | `main` 内的 `sl-markdown-content`，标题优先 `h1#_top`；缺选择器告警后按 HTML | page、heading | 原讲解页及锚点 |
| `storybook` | 组件清单 JSON；props 来自 reactDocgen | component | `?path=/docs/<id>--docs` |
| `openapi` | `spec` 指向的站内规范，每个 operation 一页 | operation | Scalar 的 tag/method/path 锚点 |
| `markdown` | Markdown 目录树；解析 front matter、相对链接与双链，生成目录、TOC、反链和断链诊断 | page、heading | 每页独立的 HTML 目录地址及锚点；同时提供改写后的 Markdown |

OpenAPI 支持 3.0/3.1，拒绝外部 `$ref`；适配器不会联网下载依赖。`type` 表达产物形态，不是前后端业务分类。项目归属可以用站点 tags 表达。

## Document 与页面不是一一对应

| 字段或输出 | 用途 |
|---|---|
| `id` | 由 site、section、path、anchor 生成的稳定逻辑身份，不含 release |
| `kind` / `section_type` | 搜索与读取中的内容类型 |
| `url` / `markdown_url` | 原站页面地址 / Agent Markdown 地址 |
| `title` / `hierarchy` / `content` | 搜索标题、层级和正文 |
| `release_id` / `content_hash` | 输入版本归属 / 标题、层级与正文的内容摘要 |
| page 输出 | page、component、operation 各一份 Markdown；heading 只进搜索并指回所属页面 |

`llms: generated` 是默认值，由 sitehub 生成分区目录；`llms: artifact` 则使用生产者自带文件，原字节返回，不注入设计入口。具体地址和读取边界见[Agent 入口](https://mudssky.github.io/design/agent/)。

激活时，清单中提供的 title、description、tags 会合并到站点登记；未提供的字段保留原值。因此登记标题不是永久覆盖发布配置的来源。静态版本与公开生成内容的关联见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)。

## 常见误解

- **误解：服务端直接读取仓库 YAML。** → 实际 CLI 读取 YAML，服务端验证产物 JSON，并持久化每个 release 的清单。
- **误解：type 可以写成 frontend/backend。** → 实际 type 选择五种适配器之一，业务归属使用 tags。
- **误解：Storybook 提取靠抓取 HTML。** → 实际依赖组件清单 JSON，静态壳页面不能代替清单。
- **误解：创建站点时指定的标题永远优先。** → 实际激活会合并发布清单中的元数据。

## 依据

- `api/schemas/sitehub.schema.json`：清单字段、枚举与限额。
- `internal/publishcfg/config.go`：YAML 解析、from 组装与分区校验。
- `.trellis/spec/backend/content-guidelines.md`：模型、最长前缀分配及五种适配器。
- `.trellis/spec/backend/cli-guidelines.md`：发布配置和服务端配置的区别。
- `internal/release/metadata.go` 的 `mergeMetadata`：激活元数据合并。
- `internal/hosting/hosting.go`：站点名规则。
