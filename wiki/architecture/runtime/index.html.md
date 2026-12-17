<!-- source: sitehub release  -->

# 运行时组装与 HTTP 边界

`serve` 命令是 sitehub 的组合根：`cmd/sitehub/serve.go` 先完成全部依赖组装与启动回填，再进入 `runHTTP` 管理 HTTP 监听与后台 worker。HTTP 边界在 `internal/httpapi`：全局中间件、探针、按 Host 分流、契约生成路由的认证与校验，以及统一的 problem 响应。

## 组合根与组装顺序

`newServerWithIndex` 只组装服务，不启动监听器或后台任务；任一中间步骤失败都会归还已经打开的数据库。组装顺序固定：

01. `defer clearGitTokens(cfg)`：Git 凭据只移交 gitsync 的私有副本，启动成功或失败的任何分支都清空共享配置。
02. `theme.Load` 启动时全量加载并校验主题预设；内容不合法与配置写错同类，按 `config.ErrInvalid` 退出（错误指出文件与字段）。
03. 创建 `data_dir`（0o750）、`store.Open` 打开 SQLite、读取 `SchemaVersion`。
04. `domains.New` + `SyncConfig(hosting.site_domains)` 在监听前同步配置来源的域名绑定；可预期的冲突同样是配置错误（见 `cmd/sitehub/domains_startup_test.go`）。
05. `auth.New(st, cfg.Auth.AdminToken)` 之后立即清空 `cfg.Auth.AdminToken`——运行期只保留认证服务中的哈希。
06. `release.New` 构造发布服务。
07. `contentreader.NewReader` 构造共享 Reader，**先于 search 构造**：search、agent 与 httpapi 复用同一投影，避免 search 自建 Reader 时 URL 规范化 origin 分叉（自定义站点域名下）。
08. `newServeSearch`：`meilisearch.url` 为空时返回 nil（未启用搜索，不联网）；启用时 API key 移交 SDK 后立即清空共享配置。
09. `registerServeProcessors`：显式注入的 processors 替换默认链（生命周期测试与组合用）；缺省按「内容 processor（带主题）→ 搜索 processor（启用时）」顺序注册。
10. `releases.Recover` 在任何请求或 worker 启动前恢复发布状态。
11. `newServeGitSources`：`gitsync.New` + `Recover`；全局主机白名单启用（`Enabled`）时才提供 `Run`。
12. `mcp.NewServer` + `agent.Register`：只读 MCP 工具与 HTTP 共享 Reader、releases、store、search 与域名服务。
13. `httpapi.New(Deps...)`：注入域名、Reader、search、MCP handler、认证、releases、git sources、主题与 `Readiness{Database: st.CheckWritable, DataDir: dirWritable(...), Search: searchHealth}`。

`server` 结构持有 handler、releases、store、schema、searchRun、gitRun、gitSources 与 searchHealth；关闭所有权在 `serve`：`defer server.Close(ctx)` 保证 `runHTTP` 返回后才关库。扩展点：`sitehub local` 复用 `newServerWithIndex` 注入一次性隔离的 Meili 索引，并把自带监听器直接传给 `serveHTTP`——组装层与 HTTP 生命周期可以分离复用。

## 启动告警

`serve` 在组装前发出两类告警，均只提醒、不拒绝启动：

- `public_url` 为 http 且门户 Host 等于 `hosting.base_domain`：提示 HTTP 单域托管下控制台会话 cookie 可能互相干扰，建议 HTTPS；HTTPS 下会话 cookie 一律 `Secure` 并使用 `__Host-` 前缀（见 `session.go` 的 `cookieName`/`newCookie`）。
- 通配监听（host 为空、`0.0.0.0` 或 `::`，由 `listenWildcard` 判定）且未配置 `auth.admin_token`：提示匿名读取面对整个网段开放。容器部署的全接口绑定是合法形态，因此与 cookie 告警同型，只提醒不拒绝。

## 请求边界链

```


flowchart TD

    REQ["入站请求"] --> MW["requestID 安全响应头 accessLog panic 恢复"]

    MW --> PR{"/healthz /readyz /version"}

    PR -->|命中| PROBE["探针与版本 handler 任意 Host 可达"]

    PR -->|其余| DISP["dispatch 调 domains.Classify"]

    DISP -->|KindPortal| PORTAL["门户路由 sessionTransport 与 releaseFilesTransport"]

    DISP -->|KindSite 或 KindPreview| GUARD["authorizeHostedSite 私有站点访问检查"]

    GUARD --> HOSTED["serveHostedSite 静态托管 预览强制 no-store"]

    DISP -->|KindUnknown| NF["404 unknown host"]

    PORTAL --> GEN["生成路由 绑定参数 认证 校验请求体 strict server"]

    PORTAL --> MANUAL["手写路由 getPage 通配 llms.txt MCP 走 requirePortalRead"]

    GEN --> PB["writeError problemFor problem+json"]

    MANUAL --> PB
```

图：一次请求经过的边界——全局中间件、探针旁路、Host 分流、门户路由内部顺序与统一错误出口。

全局中间件固定为 `top.Use(a.requestID, setSecurityHeaders, a.accessLog, a.recoverer)`：

- `requestID` 沿用合法的上游 `X-Request-Id`（长度 1–128、字符集受限），否则生成并回写响应头。
- `setSecurityHeaders` 写 `X-Content-Type-Options: nosniff` 与 `Referrer-Policy`；不设 `X-Frame-Options`（托管站点如 Storybook 需要同源 iframe），HSTS 由反向代理负责。
- `accessLog` 记录 request\_id、method、路由模板、状态、字节与耗时，门户/站点请求附加 host\_kind 与 site；探针路由降为 debug；取消请求记 499。
- `recoverer` 把 panic 转为 500 `internal_error`：堆栈只进日志；`http.ErrAbortHandler` 原样抛出；响应已开始写出时改为中止连接，避免客户端看到截断的成功响应。

`/healthz`、`/readyz`、`/version` 在 Host 分流之前注册，任意 Host 都能探测。其余请求进入 `dispatch`：`domains.Classify` 保持门户优先，再查精确域名映射，最后回落默认站点规则；路径模式（`/s/...`）与捆绑文档路径在门户 Host 上改走 `servePathSite`。站点与预览 Host 先经 `authorizeHostedSite`（私有站点检查站点读取权限，未认证的 HTML 请求重定向到站点访问页），再 `serveHostedSite`；预览响应强制 `no-store` 并禁用不可变前缀缓存；未知 Host 返回纯文本 404。自定义域名的状态与规范地址属于 `internal/domains`，分流前已由 `SyncConfig`/`Initialize` 完成快照加载。

门户路由先挂 `sessionTransport`（会话、控制台与管理路径 `no-store`）与 `releaseFilesTransport`（发布文件清单 `private, no-store` 且 gzip），再注册手写路由，最后是契约生成路由。生成链顺序：绑定路径/查询参数（失败 → `writeParamError`）→ `authenticateRequests`（中间件数组最后一项成为最外层，即认证先于校验）→ `validateRequests`（JSON 体 1 MiB 上限与契约校验）→ strict handler 解码请求体并调用 `server` 方法。手写的 getPage 通配路由（chi 的 `{path}` 只匹配一段，而页面路径可含斜杠）、`/llms.txt`、agent 接入、CLI 下载、`/mcp` 等都包 `requirePortalRead`。加 API 时同时检查 `api/openapi.yaml`、生成配置、`internal/httpapi/server.go` 与相应业务文件。

## 认证与读取开关

- **凭据选择**：`authenticateRequest` 在存在 `Authorization` 头时绝不回退 cookie；否则要求恰一个非空会话 cookie。非 GET/HEAD 的 cookie 写操作必须携带单个 canonical Origin（规范化协议/主机/端口后与启动固定的 `sessionOrigin` 一致）和单个通过 `session.ValidCSRF` 的 `X-Sitehub-Csrf`；Bearer 不受 CSRF 限制。
- **可选认证**：契约 `security` 含空 requirement（`{}`）的操作为可选认证；可选操作在完全无凭据时匿名放行。`auth.anonymous_read=false` 时，门户读取操作（listSites 到 downloadCliFile 的固定清单）不再可选，需要任意有效身份；手写文本路由与 `/mcp` 经 `requirePortalRead` 应用同一开关。匿名回退仅限可选、非 `getRelease`、`ErrUnauthenticated` 且无 Authorization 头的请求；携带无效凭据一律 401，保证 `getRelease` 预览版本的 401/403 语义不被过期会话掩盖。
- **作用域**：`operationScope` 把门户读取映射为 `read`，`getSession`/`deleteSession` 无作用域，域名与 Git 来源/元数据/站点管理映射 `site:<site>:manage`，发布族（uploadRelease、activateRelease、reindexRelease、rollbackSite、diffReleases、getReleaseFiles、listPreviews、deletePreview）映射 `site:<site>:publish`，其余受保护操作默认 `admin`。`getRelease` 的预览版本在实现里进一步要求 admin 或本站 publish。
- **缓存边界**：Git 来源操作（get/set/delete/pause/resumeSiteSource）在认证前设置 `Cache-Control: private, no-store`；认证后的门户读取响应包 `privateReadWriter`（`Cache-Control` 收紧为 private 并加 `Vary: Authorization, Cookie`）。
- **登录**：`createSession` 是唯一公开写操作，先做 canonical Origin 检查与按 IP 令牌桶限流（超限返回 `Retry-After`），再进入常规认证链。

错误统一经 `writeError` → `problemFor` 映射为 RFC 9457 `problem+json`；未识别错误一律 500 `internal_error`，内部细节只进日志；401 附 `WWW-Authenticate: Bearer`；problem 填入 request\_id。新增领域错误应只在 `problemFor` 加分支，避免 handler 各自制造状态码。

## 探针

- `/healthz`：进程能处理请求即 200，不检查下游，避免下游短暂不可用时进程被反复重启。
- `/readyz`：一次检查的总预算 `readinessTimeout` 为 2 秒。`database` 与 `data_dir` 是关键依赖，任一失败返回 503 `unavailable`（编排方停止转发流量但不重启）；`search` 是非关键依赖，失败仍为 200 但 `status: degraded`（托管与发布不受影响）；未启用的检查返回 `disabled`。失败原因只写日志（search 失败附分类诊断），不进入响应。
- 检查实现：`data_dir` 由 `dirWritable` 创建并删除临时文件；`database` 用 `st.CheckWritable`；`search.Health` 校验成功代次并在缺失时触发后台回填。
- `/version` 返回构建信息。探针路由的访问日志降为 debug。

## 后台 worker 与优雅关闭

```


sequenceDiagram

    participant Trig as 信号 监听器错误 或 worker 退出

    participant SH as serveHTTP

    participant HS as http.Server 组

    participant WK as serveWorkers

    participant ST as serve 的 server.Close

    Trig->>SH: 任一来源先返回

    SH->>HS: 逐个 Shutdown 30 秒预算

    HS-->>SH: 失败时追加 Close 强制断连

    SH->>SH: 排空其余监听器的 Serve 结果

    SH->>WK: stop 取消并等待全部 worker

    WK-->>SH: release search git-sync 错误汇总

    SH-->>ST: runHTTP 返回后 defer 关闭 SQLite
```

图：优雅关闭顺序——停止接收、等待在途请求、等待 worker，最后才由 serve 关闭数据库。

`runHTTP` 在 `cfg.Listen` 打开监听器后交给 `serveHTTP`；`serveHTTP` 管理挂同一 handler 的多个监听器，任何监听器、worker 或 ctx 先退出即整组收尾。worker 集合由 `startServeWorkers` 构成：release worker 恒启动（`releases.Run`），`searchRun` 非 nil 时追加 search worker，每个启用的 gitsync `gitRun` 各追加一个 git-sync worker（来源未启用时不启动）。

收尾顺序固定：30 秒预算（`shutdownTimeout`）内逐个 `srv.Shutdown` 停止接收，失败才 `srv.Close()` 强制断连 → 排空其余监听器的 Serve 结果 → `workers.stop()` 取消并等待全部 worker（ctx 未取消时 worker 意外退出按错误处理，同样触发排空）→ `runHTTP` 返回后 `serve` 的 `defer server.Close` 才关闭数据库。`http.Server` 只设 `ReadHeaderTimeout` 10 秒与 `IdleTimeout` 2 分钟，不设整体读写超时，以支持与大文件耗时相关的上传下载。“server started” 日志带 addr、base\_domain、data\_dir、schema\_version、version 与 commit。

## 改动与验证

- 组装与生命周期：`cmd/sitehub/serve.go`、`serve_workers.go`、`serve_git.go`、`serve_search.go`；测试 `cmd/sitehub/serve_test.go`（worker 先退库后关、异常 worker 仍排空在途请求、默认内容处理器注册）、`domains_startup_test.go`（域名同步失败先于监听、按配置错误退出码 2）、`main_signal_unix_test.go`（SIGTERM 取消语义）。
- 请求边界：`internal/httpapi/handler.go`、`middleware.go`、`validate.go`；测试 `handler_test.go`（Host 分流、任意 Host 探针、问题响应）、`domains_routing_test.go`、`path_hosting_test.go`。
- 认证与错误：`internal/httpapi/auth.go`、`session.go`、`problem.go`；测试 `auth_test.go`、`auth_invariant_test.go`（所有写操作认证先于请求体读取）、`anonymous_read_test.go`、`session_test.go`。
- 探针：`internal/httpapi/probes.go`；`handler_test.go` 的 `TestReadiness` 覆盖 ok/degraded/unavailable 三态。

发布 worker 与恢复细节见[发布流程](https://mudssky.github.io/sitehub/wiki/workflows/releases/)；存储与内容代次见[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)；配置字段见[配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/)；搜索降级与回填见[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)；常见改动导航见[导航](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [架构](/sitehub/wiki/architecture/)
- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [前端扩展与质量门禁](/sitehub/wiki/development/frontend-quality/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
