<!-- source: sitehub release  -->

# For Agents

sitehub 面向 Agent 提供同源的搜索、清单与 Markdown。目标不是下载整站：先找到相关站点和分区，再读取能回答当前问题的页面。

首次使用时，把门户首页链接交给 Agent。门户 `/agents/setup.md` 提供同版本 CLI、Skill 和默认连接的接入说明。完成后，Agent 可在新会话直接用 `sitehub` 查询该实例。

## 选择可用入口

| 环境 | 优先入口 | 下一步 |
|---|---|---|
| 宿主已有 MCP | `list_sites` / 可用时 `search_docs` | `site_overview`、`section_overview` 或 `read_page` |
| 已安装 sitehub CLI | `sites`、`search`、`overview` | `read` 取单页 Markdown |
| 只有 HTTP 读取工具 | 门户 `/llms.txt` | 站点清单 → 分区清单 → 页面 Markdown |

接入 MCP 请使用 [MCP 指南](https://mudssky.github.io/guide/mcp/) 的配置流程；只装好工具还不够，Agent 还需要知道什么时候、按什么顺序用它们，可以把下面的提示词放进项目的 `AGENTS.md` / `CLAUDE.md`。

## 一次有边界的阅读

1. 先确定问题属于哪个项目、站点或内容类型，避免全站无差别检索。
2. 用站点目录确认站点名与分区，不凭仓库名猜 site 名。
3. 搜索定位到页面后，读取完整 Markdown；摘要只作为定位依据。
4. 回答中保留页面链接与必要来源信息。若正文提示来自旧成功版本，应明确该限制。
5. 没启用搜索时，按目录读取所需分区，不因缺少 `search_docs` 就认定整个实例不可用。

## 复制给 Agent

把 `<门户地址>` 换成实际的门户地址（例如 `https://docs.example.internal`）后，整段放进项目的 Agent 指令文件：

```


## 查阅项目文档（sitehub）




团队的项目讲解、组件目录和 API 文档都发布在 sitehub。回答与这些项目有关的问题，

或者写新组件、新接口之前，先查一遍现有文档：




1. 选入口：有 sitehub MCP 工具（list_sites、search_docs、read_page、site_overview、

   section_overview、related_docs）就用 MCP；否则有 sitehub 命令就用 CLI

   （sitehub sites / search / read / overview / related）；都没有时用 HTTP 读取

   <门户地址>/llms.txt，再沿其中的链接往下读。

2. 先限定范围：用 list_sites / sitehub sites 确认站点名，不要凭仓库名猜。搜索时带上 site；

   找组件加 type=storybook，找接口加 type=openapi，找讲解加 type=starlight。

3. MCP search_docs / CLI search 默认 hybrid 0.5，精确关键词可显式 mode=keyword / --mode keyword。

   以 mode_used 和 degraded_reason 判断实际模式；限流/冷却时稍后再试，缺向量由后台补齐。

   摘要只用来定位：找到相关结果后，用 read_page / sitehub read 读完整页面，依据正文回答。

4. 不知道搜什么时，先读站点目录（site_overview）或分区清单（section_overview）。

5. 回答时附上引用页面的链接。正文若注明来自旧的成功版本，要说明内容可能不是最新。

6. 没有结果时换关键词或放宽一个条件，不要去掉全部范围做全站搜索；搜索不可用时改读清单和页面。

7. 默认允许匿名读取；收紧模式使用宿主已配置的 SITEHUB_TOKEN 或 --token-file，不在对话中索取或粘贴凭据。
```

提示词只写入口顺序与读取纪律，不写死站点名或地址规则，地址以清单实际返回的链接为准。项目只关心少数站点时，可以在第 2 步直接写明站点名，例如“组件查 ui-kit，接口查 sitehub-dev 的 /api-docs/”。门户站点页的「复制给 Agent」按钮复制的是这段内容的站点版：入口顺序与读取纪律相同，搜索范围固定为该站点并带上门户地址；跨项目共享的 skill 也会复用它，状态见 [路线图](https://mudssky.github.io/roadmap/)。

## 清单层次与地址

门户 `/llms.txt` 是站点总目录，不是某个站点的首页全文。进入某站后，再读取该站的 `/llms.txt`：sitehub 生成的站点目录只列简介、可选设计入口和分区链接，最多 8 KiB，单分区也不展开页面。根分区另有 `/_root/llms.txt`；若已声明 `/_root/` 分区（忽略大小写），则使用 `/_root/root/llms.txt`。MCP `site_overview` 读取站点目录，`section_overview` 的 `section: "/"` 读取独立根分区清单。producer 原文仍保留原样，最稳妥的做法是跟随实际返回的链接。

| 内容 | 规范读取方式 |
|---|---|
| 根页面 | `/index.html.md` |
| 目录页面 `/guide/` | 通常为 `/guide.md`；旧 `/guide/index.html.md` 仍可读 |
| Storybook 组件 | 分区下 `components/<id>.md` |
| OpenAPI 操作 | 分区下 `operations/<id>.md` |
| 根设计文件 | 产物存在普通 `design.md` 时，原样读取 `/design.md` |

不要只靠字符串拼接推算地址：普通 `x.md` 产物与 `/x/` 页面的短地址可能碰撞，此时目录与搜索会返回旧式页面地址；`design.md` 和 `/design/` 页面同理。根 `/.md` 旧链接仍可读，但新生成链接使用 `/index.html.md`。

`llms-full.txt` 只在分区层提供，受大小上限约束，可能不存在；根分区的 full 仍为 `/llms-full.txt`，不随根分区清单移到 `/_root/`。唯一非根分区没有根 full 别名。不应为一个小问题默认下载整个 full 文件。

## 成功来源与 producer 原文

MCP `read_page`、页面 API 与站点生成 Markdown 使用同一个成功内容来源。新 release 处理中或失败时，可继续读上一成功代次；这是可用性边界，不是承诺内容已跟上最新上传。原理见 [内容生成与 Agent 入口](https://mudssky.github.io/design/agent/) 和 [整链晋升](https://mudssky.github.io/design/pipeline/#promotion)。

根有 `design.md` 时，sitehub 生成的清单会列设计入口；producer 自带清单按原字节返回，不自动注入设计链接。生成清单的规范域名可随主域名投影变化，但不要假定 producer 原文中的绝对地址也会被改写。

## 安全与失败处理

默认读取文档无需 token；收紧模式下门户 API、MCP 和门户 llms 使用宿主已有只读凭据，`read` scope 足够，不需要 admin 权限。不要通过索取管理权限解决空搜索结果，也不要尝试从点文件读取配置秘密。托管站点 Host 内容不受此开关保护。

MCP 的安全 `IsError` 是工具语义失败，与传输错误不同；按返回的站点/分区提示修正参数。REST 则按 problem `code` 处理。搜索不可用时可退到清单和单页 HTTP，但不要把回退读取冒充成功搜索结果。

## 依据

- `.trellis/spec/backend/agent-guidelines.md`、`content-guidelines.md`、`hosting-guidelines.md`：同源读取、清单、Markdown 与碰撞合同。
- `README.md`：“只读 CLI”“CLI stdio MCP 与客户端配置”“发布差异与 Agent 地址”。
- `internal/content/generate.go`、`internal/content/reader.go`、`internal/content/model/markdown.go`、`internal/agent/mcp.go`：生成、读取和工具实现。
- `.trellis/tasks/archive/2026-10/10-17-docs-search-scoping/`：已交付能力与 R5b / R6 文档和宿主协作安排。
