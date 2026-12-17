<!-- source: sitehub release  -->

# CLI 与 MCP 接入边界

## 三条调用路径

| 路径 | 入口 | 状态所有者 |
|---|---|---|
| 管理写入 | publish、site、token、release、backup、restore、admin、preview、whoami 等认证命令 → 生成 Go client → 管理 HTTP API | 服务端领域服务 |
| 公开查询 | sites、search、read、related、search-stats → 生成 Go client → 公开 HTTP；overview → 一次性 MCP 会话 | 服务端成功内容和搜索服务 |
| 宿主 Agent | setup 写宿主配置；sitehub mcp → stdio relay → 远端 /mcp | 远端工具注册表与依赖 |

CLI 不是第二套发布或索引实现。`main.go` 将成功、运行期错误、配置/用法错误分别映射为退出码 0、1、2；healthcheck 是例外——Docker 保留退出码 2，探针不健康与配置错误都按 1 退出。新命令沿用 root 注册、Cobra 参数检查、可注入输出与 context；未知命令按用法错误退出，flag 错误只回显通过校验的 flag 名。

## 管理客户端与错误边界

`client.go` 用 `config.LoadClient` 加载独立 ClientConfig（用户默认实例 &lt; 环境变量 &lt; 显式 flag），写命令要求 token。响应统一经 `request` 读取，上限 `responseBytes`（4 MiB），超限与解码失败都报固定错误。底层 URL/JSON 原始错误可能反射认证值，`safeRequestError` 只折叠为取消、超时或固定失败三种文案；HTTP 状态错误由 `apiStatusError` 只保留状态码、契约内 Problem code 与白名单字段诊断——清单校验的固定原因加已知路径段、域名校验的固定原因，最多 16 条。token 不进入 stdout：`output` 写出前把 token 替换为 `[redacted]`。

gzip 上传设置 Expect: 100-continue，让认证拒绝先于本地打包错误返回。上传走独立 HTTP/1.1 client（关闭 H2 多路复用，避免其他流掩盖 body 停滞），不设总时限：响应头时限 `uploadResponseHeaderTimeout`（10 分钟）覆盖服务端排槽、解包与摘要的全部时间，归档写入由 `progressWriteConn` 按每次 socket 写入续期的 30 秒写时限兜底；普通管理请求保留 30 秒总预算，重定向一律不跟随。

`publish.go` 负责选择显式目录/归档或 sitehub.yaml 配置、收集 Git 元数据、上传及等待处理结果；`pack*.go` 和 `pack_config.go` 负责安全打包。上传与等待是两个阶段：`completePublish` 在 `--wait`（默认开）时按 `--wait-timeout`（默认 5 分钟）轮询处理状态，`--no-wait` 上传完成即结束。

## 公开查询的默认范围

sites/search/read/related/search-stats 用同一生成 client 发公开 HTTP 请求；`overview` 例外——它通过一次性 MCP 会话（`connectMCP`，带总请求预算）调用 site\_overview/section\_overview，读取路径与 MCP 工具完全一致。`defaultQuerySite`（`query_scope.go`）从工作目录向上找最近的 sitehub.yaml 并在 `.git` 边界停止：sites 在无 `--tag` 且非 `--all` 时按默认站点过滤；search 仅在无显式 `--site`/`--tag` flag、查询语法也没有 site:/tag: 时注入默认站点，存在显式范围时不注入默认，非法默认站点按用法错误拒绝。

## MCP 服务端共享什么

`internal/agent/mcp.go` 集中注册 list\_sites、site\_overview、section\_overview、read\_page；仅当 `Deps.Search` 非 nil 才注册 search\_docs 和 related\_docs。所有工具声明 ReadOnlyHint，InputSchema 是手写的准确副本：低层 `AddTool` 保留公开 schema，参数语义校验交给 handler，错误一律作为 IsError 返回，不泄漏 SDK schema 校验中的原始输入。内容工具复用共享 Reader，搜索工具复用共享 Search Service，因此 HTTP 与 MCP 使用相同成功来源。

search\_docs 的 InputSchema 是 api/openapi.yaml search 参数的手写副本：MCP 路径不经过 openapi 校验中间件，参数语义由 `search.SearchQuery.Validate` 兜底；枚举与上限的对齐由 `TestSearchDocsSchemaMatchesContract` 用 go:embed 契约逐字段比对守护，契约演进时防止工具对 Agent 静默暴露过期能力面。

工具自行校验参数及可用站点/分区：参数错误返回固定原因并附可用站点（最多 64）或分区列表；内部原始错误只经 Logger 进入服务端日志，工具结果固定为临时不可用文案，取消时返回固定文案且不记错误日志。

`agent.NewHandler` 创建无状态、JSON 响应的 Streamable HTTP handler，传播请求取消；严格检查门户 Host（不匹配返回 403）并使用 CrossOriginProtection，保留 SDK 默认 4 MiB 请求体限额。`serve.go` 把注册后的同一 mcpServer 交给 httpapi 的 MCP 路由。这里只提供公开只读工具；不要把管理写操作悄悄挂进同一个工具列表。

## stdio 桥接的生命周期

```


sequenceDiagram

    participant H as 宿主 Agent

    participant R as sitehub mcp relay

    participant S as 远端 /mcp

    H->>R: stdio initialize

    R->>S: Connect 初始化预算默认 30 秒

    loop 工具发现 每页一个预算

        R->>S: ListTools 按 NextCursor 分页并对游标去重

    end

    R-->>H: 仅转发 ReadOnlyHint 工具定义

    H->>R: tools/call

    R->>S: CallTool 单次 RPC 预算默认 30 秒

    alt 调用被取消

        R->>S: notifications/cancelled 异步通知

        R->>R: mcpRelayCancellation 等通知进入远端再关闭会话

    end

    S-->>R: 工具结果原样返回

    S--xR: 远端会话终止 session.Wait 返回

    R-->>H: relay 退出 取消在途 RPC 并等待 watcher
```

图：`sitehub mcp` stdio 桥接的预算与取消时序——初始化、工具发现与每次 RPC 各有默认 30 秒预算，长驻会话无总时限；取消通知先于会话关闭进入远端。

`cmd/sitehub/mcp.go` 连接远端 `<server>/mcp`，分页枚举工具并对游标去重，只转发带 ReadOnlyHint 的定义。远端是工具能力来源，本地不再固定复制工具 schema；工具结果的文本、结构化内容和 IsError 保留。stdio 行长、SSE 事件与响应正文各有 responseBytes（4 MiB）约束；`mcp_response.go` 的 `mcpResponseBody` 超限明确报错，不能伪装为 EOF。

预算模型：初始化与每次 RPC 各有预算，默认 30 秒；`managementTimeouts.relay` 把 HTTP client 总时限清零，长驻 stdio/SSE 会话不套总请求时限。远端会话终止由 `session.Wait` watcher 观察并取消本地 relay，退出错误区分 “MCP remote session closed” 与 “MCP stdio transport failed”；关闭时等待 watcher 收尾。

取消等待：SDK 在 RPC 返回后异步发送取消通知，`mcpRelayCancellation` 只在调用确因取消失败时等通知进入远端，再放行会话关闭；成功调用即使 ctx 到期也不多等一个预算；通知体解析失败照常转发，不变成请求错误。桥接退出经 `context.AfterFunc` 取消在途 RPC；转发失败转换为固定 IsError “MCP service unavailable.”，不透出上游原文。

## setup 与扩展

setup 支持 `--client claude/codex/cursor` 与 `--mode mcp/skill/both`；`--dry-run` 打印 JSON 计划、`--check` 只校验不写入，二者互斥且与 replace-* 互斥；`--save-default` 把解析出的 server 存入用户级 client.json，已有不同默认须 `--replace-default`。宿主条目固定为 `sitehub mcp --server <server>`，不含凭据：codex 追加独立 mcp\_servers TOML 表，其余客户端写 mcpServers JSON，都保留宿主既有配置；已存在不同 sitehub 条目拒绝覆盖，要求人工复核。skill 模式从发现索引取 sha256 digest 并只接受固定路径 /skill/SKILL.md，下载后校验 digest 与 SKILL.md 结构；已有不同 Skill 需 `--replace-skill`。写入解析软链、写临时文件并保留原权限，rename 前比对快照（文件身份、权限、mtime 与字节），并发修改报错并提示 stop the client and retry setup。

Agent 客户端在未显式给 server 时可从服务端 TOML 仅提取 public\_url（`--config`/SITEHUB\_CONFIG 指向文件的前 1 MiB），不加载 secret、监听设置或执行其中路径。

加只读工具：扩展 internal/agent 注册和实现，复用已有 Reader/Search，测试参数错误、取消与 HTTP/MCP 一致性；relay 通过远端发现即可。加 CLI 查询字段还需同步 API 参数、query scope 与输出。生成客户端改动见[质量门禁](https://mudssky.github.io/sitehub/wiki/development/frontend-quality/)，客户端配置优先级见[配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/)，上传与等待语义见[发布、激活与恢复](https://mudssky.github.io/sitehub/wiki/workflows/releases/)。

代表测试：`cmd/sitehub/mcp_lifecycle_test.go`、`mcp_response_boundary_test.go`、`setup_write_test.go`、`query_scope_explicit_test.go`；服务端工具测试在 `internal/agent/`。

关联：[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/)、[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[导航](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [内容适配与公开读取](/sitehub/wiki/concepts/content/)
- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [前端扩展与质量门禁](/sitehub/wiki/development/frontend-quality/)
- [集成](/sitehub/wiki/integrations/)
- [配置加载与发布清单](/sitehub/wiki/operations/configuration/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
