<!-- source: sitehub release  -->

# 代码导航与改动入口

本页帮助从「要改什么」找到调用链和验证入口。Wiki 基于源码与契约，不覆盖使用指南、设计取舍或任务历史；生成范围遵守 .openwikiignore，未读取被排除的手写文档、原型和生成实现。

## 先按任务选页

| 要做的改动 | 先读 | 关键落点 |
|---|---|---|
| 增加 HTTP API 或鉴权规则 | [运行时](https://mudssky.github.io/sitehub/wiki/architecture/runtime/) | api/openapi.yaml、httpapi 对应实现、auth.go、problem.go |
| 修改发布、激活、回滚、预览、reindex | [发布流程](https://mudssky.github.io/sitehub/wiki/workflows/releases/) | release/service.go、queue.go、content\_promotion.go、preview.go |
| 新增分区类型或改 Markdown/llms | [内容](https://mudssky.github.io/sitehub/wiki/concepts/content/) | manifest schema、publishcfg、content/adapter、model、select.go、agent/render |
| 加搜索参数、分面、语义或关联文档 | [搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/) | search/query.go、syntax.go、service\_query.go、semantic\_query.go；联动 API/CLI/MCP/URL 状态 |
| 增加表、查询或修改内容身份 | [存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/) | store/migrations、store/queries；联动 release 成功晋升和 search 登记 |
| 加服务配置或发布配置字段 | [配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/) | config、publishcfg、api/schemas/sitehub.schema.json |
| 加 CLI 命令、MCP 工具或修改宿主接入 | [CLI/MCP](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/) | cmd/sitehub/root.go、client.go、mcp.go、setup.go、internal/agent |
| 加门户页面、组件、主题或改生成链 | [前端与门禁](https://mudssky.github.io/sitehub/wiki/development/frontend-quality/) | web/src、packages/ui、internal/web、internal/theme、scripts/codegen.mjs |
| 调整自定义域名或站点地址 | [运行时](https://mudssky.github.io/sitehub/wiki/architecture/runtime/)、[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/) | internal/domains、hosting、Reader 和搜索地址投影 |
| 改备份与离线恢复 | [发布流程](https://mudssky.github.io/sitehub/wiki/workflows/releases/) | release/backup.go、internal/backup、httpapi/backup.go、cmd/sitehub/restore.go |

## 模块地图与依赖方向

| 模块 | 职责与下游 |
|---|---|
| cmd/sitehub | Cobra 入口；serve 组装领域服务，管理 CLI 调生成 client，mcp 桥接远端 |
| api | OpenAPI 与产物清单 schema；编译嵌入供校验，驱动 Go/TS 生成 |
| internal/httpapi | Host 分流、中间件、strict server 适配和 problem 响应；委托领域服务 |
| internal/auth | token 认证与 principal/作用域；依赖存储 |
| internal/release | 产物文件、站点指针、队列、成功晋升、预览、回滚、读取与备份租约 |
| internal/content、contentreader | 分区提取与生成；成功快照的公开读取 Reader；adapter 依赖纯 model，安装委托 release |
| internal/search | Meilisearch 索引、成功代次、查询、语义与修复；复用内容候选及发布快照 |
| internal/store | SQLite、嵌入迁移与生成查询；不持有产物正文 |
| internal/domains / hosting | 域名归属及规范地址 / 快照静态传输与缓存；内容 Overlay 由 Reader 提供 |
| internal/agent | 只读 MCP 工具；render 子包生成 Agent 文本 |
| internal/config / publishcfg | 服务与客户端配置 / 仓库发布计划 |
| internal/theme / web / logging | 主题预设与响应 / 内嵌门户服务 / slog |
| web | React 门户，依赖 API 类型、公开读接口及 @sitehub/ui |
| packages/ui、packages/docs-ui | 门户通用组件 / 文档展示组件 |
| apps/api-docs、apps/dev-docs | 离线 Scalar API reference / 手写开发文档站；后者正文不在本次研究范围 |
| scripts、actions、deploy | 生成、质量与构建脚本；发布 Action；部署配置 |

生成目录如 httpapi/apigen、apiclient、store/sqlcgen、web API schema 与 internal/theme/builtin/ui-kit.json 是产物，不是手写扩展入口。

## 三条最常见的调用链

serve（cmd/sitehub/serve.go）是运行时组合根：newServerWithIndex 按固定顺序组装 theme.Load → 建 data\_dir 并 store.Open（data\_dir/sitehub.db）→ domains.New+SyncConfig → auth.New（AdminToken 转哈希后清空）→ release.New → contentreader.NewReader（先于 search 构造，避免自定义站点域名下 URL origin 分叉）→ newServeSearch（meilisearch.url 为空即未启用搜索）→ registerServeProcessors（默认注册内容 processor，搜索启用时追加）→ releases.Recover；HTTP 门户/API 与 MCP agent 共用这批 Reader、releases、store、search 与域名服务。HTTP 单域托管与「通配绑定且无 admin token」只告警不拒绝。worker 集 = releases.Run 恒启 + 非 nil 的 searchRun + 各启用 gitsync 的 gitRun；任一监听器或 worker 退出即整组关闭，runHTTP 返回后 server.Close 才关闭存储。

发布：CLI 组装归档 → HTTP 参数与身份 → Upload 安全落盘/解包 → 事务提交并按需激活静态版本 → worker 内容候选 → 搜索索引 → 成功晋升。静态激活可以先于异步内容成功。

读取：探针优先于 Host 分流；站点请求经 domains → hosting → Reader 快照 → Overlay 或普通静态文件。HTTP 页面 API 和 MCP 复用 Reader，不能另选来源。

搜索：HTTP/MCP 参数 → SearchQuery → 公开成功代次租约 → 计划与分面 → Meili → 身份/计数/片段校验 → 规范地址投影。语义失败允许整份计划退回关键词，索引本身失败仍报不可用。

修改上述任一链路前，区分 current\_release\_id、content\_release\_id、processing generation、content version 和 search generation\_key。它们的职责不同，不能用单一「当前版本」变量代替。

## 生成与验证入口

公开 API 先改 api/openapi.yaml，SQL 先改 internal/store/migrations 与 queries，主题令牌改 @ui-kit/tokens，然后 `pnpm gen`；`pnpm gen:check` 验证漂移。`pnpm gen` = scripts/codegen.mjs generate + scripts/design-md.mjs generate：oapi-codegen 从契约生成 internal/httpapi/apigen（chi strict server）与 internal/apiclient 的 Go client，openapi-typescript 生成 web/src/api/schema.gen.ts，sqlc 从迁移与查询生成 internal/store/sqlcgen，web/scripts/theme-gen.mjs 从 @ui-kit/tokens 生成 internal/theme/builtin/ui-kit.json 与 internal/theme/testdata 的 golden CSS，design-md 同步 DESIGN.md 的受管令牌组。生成物全部提交入库；check 把重新生成结果写到临时目录逐字节比较，sqlc 用 `sqlc diff`。不要修改生成物。

按变更先运行对应 Go package、web 或 UI 的聚焦测试（如 pnpm web:test、ui:test、renderer:test:run）；全仓库门禁 `pnpm qa` = go:prereq（构建 go-template-ui 与 renderer 产物，Go 测试依赖它们）+ qa:run：qa:base 并发聚合 format:check、lint、ui:test、test:scripts、lockfile:check、go:lint、go:tidy、gen:check、各包 typecheck 与 test、design:lint、docs:typecheck、api-docs:test 等（qa:run 附加并发 go:vuln），随后在 GOMAXPROCS=4 下 `go test -race ./...`（go:test:run）。需要验证最终二进制时用 `pnpm verify`（= qa + build）；`go:build` 产出 .bin/sitehub。真实 Meili integration tag 测试需额外环境，不在默认 go:test 内。

具体命令、生成输入输出和门户路径同步点见[前端与质量门禁](https://mudssky.github.io/sitehub/wiki/development/frontend-quality/)；发布跨层回归优先看 cmd/sitehub/publish\_e2e\_test.go、internal/httpapi/content\_e2e\_test.go 与 internal/search/integration\_test.go。


## Backlinks

- [代码 Wiki](/sitehub/wiki/)
- [运行时组装与 HTTP 边界](/sitehub/wiki/architecture/runtime/)
- [SQLite 状态与文件代次](/sitehub/wiki/architecture/storage/)
- [内容适配与公开读取](/sitehub/wiki/concepts/content/)
- [前端扩展与质量门禁](/sitehub/wiki/development/frontend-quality/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [配置加载与发布清单](/sitehub/wiki/operations/configuration/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
