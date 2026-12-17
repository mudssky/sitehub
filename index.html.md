<!-- source: sitehub release  -->

# sitehub 开发文档

sitehub 是自托管的静态文档发布与聚合入口：把多个项目的讲解站、Storybook 和 API 文档统一托管，并给人和 Agent 提供可检索、可逐页读取的内容。

## 分区

讲解与使用指南

从 [sitehub 是什么](https://mudssky.github.io/design/overview/) 理解架构，或按 [发布指南](https://mudssky.github.io/guide/publish/) 走通一个站点的发布。当前分区解释设计、行为边界和日常操作。

组件目录

打开 [Storybook](https://mudssky.github.io/storybook/)，查看 `@sitehub/ui` 的组件、交互与故事。视觉约定从 [设计规范](https://mudssky.github.io/design-system/) 进入。

API 文档

打开 [API 参考](https://mudssky.github.io/api-docs/)，按 OpenAPI 契约查请求、响应和错误；先找入口可读 [REST API 概览](https://mudssky.github.io/guide/rest/)。

设计原型

从 [已评审原型](https://mudssky.github.io/design-prototypes/) 对照门户初版与搜索改版的设计快照。原型是设计依据，不是当前产品功能清单。

代码 Wiki

从代码自动生成的模块地图、调用链与「要改什么去哪里」，供人和 Agent 定位代码。打开 [代码 Wiki](https://mudssky.github.io/wiki/) 阅读、直接链接与搜索（`section:/wiki/`）；[图谱浏览](https://mudssky.github.io/openwiki/) 是 OpenWiki 原样导出的单页应用，不参与搜索。设计取舍仍以本站讲解为准。

## 从你的任务开始

| 你想做什么 | 阅读入口 |
|---|---|
| 发布讲解、组件和接口文档 | [发布一个站点](https://mudssky.github.io/guide/publish/) |
| 找到跨站文档或组件 | [搜索](https://mudssky.github.io/guide/search/) |
| 给 Claude、Codex 或 Cursor 配 MCP | [MCP](https://mudssky.github.io/guide/mcp/) |
| 使用查询、发布和管理命令 | [CLI](https://mudssky.github.io/guide/cli/) |
| 让 Agent 按需读文档 | [For Agents](https://mudssky.github.io/guide/agents/) |
| 区分已交付功能与后续计划 | [路线图](https://mudssky.github.io/roadmap/) |

## 给 Agent

发现入口是门户的 `/llms.txt`，HTTP MCP 地址写作 `<门户>/mcp`；它们属于门户，而不是本站同名路径的另一种解释。本站 `/llms.txt` 是站点目录，跟随其中链接读取分区和单页 Markdown 即可。详细顺序见 [For Agents](https://mudssky.github.io/guide/agents/)，只读不需要发布凭据。

sitehub 接收构建产物，不执行用户仓库的构建。本站也是发布到 sitehub 的一个普通多分区站点；门户应用则随服务二进制内嵌，两者不要混淆。

## 依据

- `README.md`：产品定位、Host 分流、发布和 Agent 入口。
- `.trellis/tasks/archive/2026-10/10-17-sitehub-dev-site/design.md`、`prd.md`：本站最初四个分区与页面范围（现为六个分区，见 `sitehub.yaml`）。
- `.trellis/spec/backend/agent-guidelines.md`、`hosting-guidelines.md`：门户与站点边界。
- `sitehub.yaml`：本站发布分区配置。
