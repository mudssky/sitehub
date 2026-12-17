<!-- source: sitehub release  -->

# 前端扩展与质量门禁

## 门户与组件的依赖方向

`web/src/main.tsx` 组装 React、TanStack Query、`PortalUiProvider` 与 RouterProvider。查询默认复用 30 秒缓存（`staleTime: 30_000`）、不因窗口聚焦重取、失败重试一次；会话 401 的全局处理也在这里注册。`web/src/router.tsx` 使用代码路由（页面数量有限，不引入文件路由插件和额外生成物），当前路由集：

| 路径 | 页面 | 说明 |
|---|---|---|
| `/` | PortalPage | `validatePortalSearch` 只认 `tag` / `site` / `view=tags` |
| `/search` | SearchPage | `validateSearchState` 把地址归一为 `SearchState` |
| `/sites/$site` | SitePage | 公开站点详情 |
| `/agents` | AgentsPage | Agent 接入（MCP 地址、CLI 下载、llms 结构） |
| `/console/login` | LoginPage | 只认 `redirect` 参数（经 `safeRedirect` 校验） |
| `/console` | ConsolePage | 当前身份（whoami）与退出 |
| `/console/sites` | ConsoleSitesPage | 只列当前身份有权限的站点 |
| `/console/sites/$site` | ConsoleSitePage | 激活/重新处理/回滚、预览、域名、元数据、Git 来源、删除站点 |
| `/console/tokens` | ConsoleTokensPage | token 签发与吊销（仅 admin） |
| `/console/status` | ConsoleStatusPage | 实例状态（仅 admin，15 秒轮询） |

未匹配路径由 `NotFoundPage` 渲染。地址参数用标准 `URLSearchParams` 编解码（`parseSearch` / `stringifySearch`，数组按同名参数重复，与 Go 端解析一致），不用 TanStack Router 默认的 JSON 编码；router 另开 `defaultPreload: 'intent'` 与 scrollRestoration。改搜索参数时要同步 `web/src/searchParams.ts`（地址编解码与 `validateSearchState`）、`web/src/search/queryState.ts`（文本/标签映射）、`searchParameters`（API 参数映射）与查询 key——漏掉任何一处都会让地址状态与请求不一致。

## 控制台路由与会话

控制台页面共用 `ConsoleLayout`：门户外壳 + `RequireSession` 会话守卫 + 二级导航（`aria-current`）。`RequireSession` 未登录时带当前地址跳 `/console/login?redirect=…`；`safeRedirect` 只接受以单个 `/` 开头、不含 `//`、反斜杠与控制字符的站内路径，其余回落 `/console`，防止开放重定向。会话过期、token 被吊销或收紧模式下的公开读取收到 401 时，`main.tsx` 注册的 `createUnauthorizedHandler` 把会话查询置 null、移除其余缓存并跳登录；`forgetSession` 刻意不用 `queryClient.clear()`，避免 `RequireSession` 收不到后续更新。`/console/tokens` 与 `/console/status` 只对 admin 显示；权限始终由服务端判定，前端 `canActOn` / `visibleSites` / `describeScope` 只决定显示什么。登录提交的 token 只出现在那一次请求里，提交后立即清空输入，不写任何浏览器存储。cookie/CSRF/Origin 的服务端语义见[站点可见性与访问控制](https://mudssky.github.io/sitehub/wiki/development/concepts/site-access.md)。

## API 客户端与查询层

门户只经 `web/src/api/client.ts` 的同源 openapi-fetch 读 API，类型来自契约生成的 `schema.gen.ts`；`sessionMiddleware` 为非 GET/HEAD/OPTIONS 请求附加 `X-Sitehub-CSRF`（token 只在模块内存，刷新后由 `GET /api/v1/session` 重取），并把会话端点以外的 401 交给全局处理。非 2xx 响应经 `unwrap` 归一为 `ApiError`（HTTP 状态、problem 错误码、字段级错误），页面据此决定提示。所有查询 key 集中在 `queryKeys.ts`，失效与预取都从这里取。

搜索查询语义（`web/src/api/queries.ts`）：

- `SEARCH_LIMIT = 50`，门户不分页。
- `searchParameters` 把 URL 筛选值收窄为契约枚举，无效值抛 `ApiError(400, 'validation_failed')` 而不是静默丢掉筛选；`q` 由 `apiQueryText` 从文本与标签推出（只有 type/kind 标签时写成语法，保证空文本也能浏览）。
- `group=page` 是门户的展示方式：在返回结果里按 `markdown_url` 折叠（`mergeHitsByPage`），不发给 API——后端的 `group=page` 会在检索时去掉同页的其他标题命中，折叠区就没有内容可展开。query key 同样只含影响请求的字段（`view` / `group` 被剔除），切换混排或按页合并不触发重新请求。
- `placeholderData` 保留上一份结果，连续输入时列表不闪空。
- `cliDownloadsQuery` 对 404 返回 null（源码运行没有归档），且只保留 linux/darwin × amd64/arm64、URL 形如 `/downloads/cli/sitehub_<os>_<arch>.tar.gz` 的资产。
- `untaggedFacetQuery` 补一次去掉 tag 范围的分面请求（API 的站点分面受 tag 范围约束，只有范围里只剩项目时才需要）；`searchStatsQuery` 缓存 60 秒；`themesQuery` 视为运行期不变（无限 staleTime）；`releasesQuery` 过滤 `preview_only` 版本。

## 组件包与主题

`packages/ui` 是门户共享组件入口，`src/index.ts` 导出全部共享组件、`messages`、query tokenizer/serializer、types 与 utils。组件库不依赖门户路由实现：`UiProvider` 以 Context 注入链接组件与内容链接打开偏好，门户注入 `RouterLinkAdapter`（相对站内地址走 TanStack Router，协议、协议相对地址与锚点保留浏览器行为）和 localStorage 的 `new-tab`/`same-tab` 偏好（跨标签页经 storage 事件同步）及 `ToastProvider`。门户 `search/queryState.ts` 直接复用 `tokenizeQuery` / `serializeQuery` 做结构化语法识别——客户端只识别不校验，服务端是唯一权威。新增组件沿用 `src/components/<Name>/` 目录，配套行为测试与 Storybook 示例并从 `index.ts` 导出。`packages/docs-ui` 提供文档侧展示组件，与门户组件包分开；`packages/content-ui` 是渲染器侧的数据查看/渐进增强组件；`packages/go-template-ui` 产出 go-template 外壳静态资源，`pnpm go:prereq` 会构建它与 renderer（Go 测试依赖这些产物）。

门户样式入口 `web/src/styles/app.css` 只引入 Tailwind 的 theme 与 utilities 两层，不引入 preflight（原型在浏览器默认样式上调好）。语义类与 `--ui-*` 变量来自 `@ui-kit/tokens/theme.css`；各主题预设的实际取值由服务端 `/themes.css` 按 `:root[data-theme-preset="…"]` 作用域提供，优先级更高。`web/tests/visual-literals.test.ts` 逐行扫描 routes/components/theme/styles，禁止颜色、字号、行高、圆角等视觉字面量（`design-literal-ok: <理由>` 注释可豁免）。运行期切换走 `themePreference.ts`：只改 `<html>` 两个属性与 localStorage，组件树不重渲染，规则与首帧脚本一致。

主题一致性由生成链保证：`web/scripts/theme-gen.mjs` 从 `@ui-kit/tokens` 生成 `internal/theme/builtin/ui-kit.json`（Go go:embed 的内置预设）与 `internal/theme/testdata/*.golden.css`（参考 CSS）；`internal/theme` 的 `TestGolden` 逐字比较 Go 渲染与 golden，ui-kit 升级未重新生成时测试与 `pnpm gen:check` 同时失败。

## 前后端边界与构建嵌入

`internal/httpapi` 启动时用主题预设名单组装 `web.New`，`dispatch` 按 Host 把门户 Host 请求交给 `internal/web.Portal`：启动时一次性替换 index.html 中 `<!-- sitehub:theme-boot -->` 首帧脚本（按服务端预设名单生成）与 `<html data-default-preset>`，之后每个请求直接写预渲染字节。

```


flowchart TD

    SRC["api/openapi.yaml + sqlc.yaml + @ui-kit/tokens"] --> GEN["pnpm gen scripts/codegen.mjs + design-md.mjs"]

    GEN --> GO["internal/httpapi/apigen internal/apiclient internal/store/sqlcgen"]

    GEN --> TS["web/src/api/schema.gen.ts 前端 API 类型"]

    GEN --> THEME["internal/theme 内置预设与 golden CSS"]

    WEB["web/src React 门户 vite build"] --> DIST["web/dist/app 带内容哈希 assets"]

    DIST --> EMBED["web/embed.go go:embed"]

    EMBED --> PORTAL["internal/web.Portal 启动时替换首帧主题脚本"]

    PORTAL -->|"页面路径 200"| INDEX["index.html 交给 React Router"]

    PORTAL -->|"其余路径 404"| INDEX

    PORTAL -->|"/assets/ immutable 长缓存"| ASSETS["静态资源"]
```

图：契约与令牌输入经生成链进入 Go 与前端；门户构建产物由 go:embed 内嵌，`internal/web` 按路径返回 200/404 的同一份 index.html 与 immutable 资源。

新增门户 URL 不只改 React router，还要同步 `internal/web/web.go` 的 `isPagePath`（含全部 `/console/...` 页面与合法站点名前缀）：页面路径返回 200，其余路径仍返回 index.html 但状态码 404。`TestPortalRoutes` 逐条核对公开与控制台路径、非法站点名的 404，改其中一处而忘了另一处会在这里失败。

开发时 Vite 按路径把 `/api`、`/themes.css`、`/themes/`、`/llms.txt`、`/llms-full.txt`、`/agents/setup.md`、`/downloads/cli/`、`/mcp`、`/healthz`、`/readyz`、`/version` 代理到 Go 服务；后端目标默认 `http://localhost:8080`，可用 `SITEHUB_DEV_BACKEND` 覆盖（只在本机开发时读取，不进入构建产物）。生产构建输出 `web/dist/app`（`emptyOutDir` 只清空 dist/app，保留随仓库提交的 `dist/.gitkeep`），由 `web/embed.go` 的 `go:embed all:dist` 嵌入；`/assets/` 带内容哈希、immutable 长缓存，缺失资源不回落 HTML。只执行 Go build 而没构建前端时，门户退化为说明页，二进制照样可用。

## 生成链

生成物都提交入库，改输入后必须重新生成（`pnpm gen`），不要手改生成 Go/TS 或 sqlc 输出：

| 输入 | 生成目标 | 入口 |
|---|---|---|
| api/openapi.yaml + api/oapi-codegen-server.yaml / -client.yaml | internal/httpapi/apigen/apigen.gen.go（chi strict server）、internal/apiclient/client.gen.go、web/src/api/schema.gen.ts | scripts/codegen.mjs |
| sqlc.yaml（internal/store/migrations + queries） | internal/store/sqlcgen | scripts/codegen.mjs |
| @ui-kit/tokens | internal/theme/builtin/ui-kit.json、internal/theme/testdata/\*.golden.css | web/scripts/theme-gen.mjs |
| @ui-kit/tokens 默认令牌 | DESIGN.md 受管 ui-* 令牌组 | scripts/design-md.mjs |

`pnpm gen:check` 只读校验漂移：oapi-codegen 与 openapi-typescript 的输出写入临时目录后与仓库文件逐字节比较，sqlc 用 `sqlc diff`，主题与 DESIGN.md 各自 check；全部一致才通过，进 `pnpm qa`。Go 生成器版本由 go.mod 的 tool 指令固定，经 `go tool` 调用。openapi-typescript 运行时依赖 TypeScript 编译器 API，根包用具名 catalog `codegen` 固定 TypeScript 5；web 的类型检查用默认 catalog 的 TypeScript 7，不要无差别统一这两个版本。

`scripts/dev-site-build.mjs`（`pnpm dev-site:build`）另行组装开发站：dev-docs 根分区、Storybook、API reference、原型、OpenWiki 页面（`/wiki/`，markdown 分区）与原样导出（`/openwiki/`）六个分区写入 `dev-site-dist`，并检查 design-system 页到 Storybook 的文档链接有效；它只本地组装，不执行发布。本次 Wiki 不读取被 .openwikiignore 排除的文档或原型正文。

## 测试与门禁

| 改动范围 | 聚焦验证 |
|---|---|
| Go 业务与并发 | `go test ./internal/<package>`；`pnpm go:test`（先 `go:prereq` 构建外壳/renderer，再 `-race ./...`） |
| 门户 URL、查询与页面行为 | `pnpm web:typecheck`、`pnpm web:test`（web/tests 下的 vitest，含视觉字面量门禁） |
| 共享组件、工具与查询输入 | `pnpm ui:typecheck`、`pnpm ui:test`、`pnpm ui:storybook` |
| content-ui、go-template-ui、renderer | 各自的 `:typecheck` / `:test`（qa 并发跑） |
| 构建/发布脚本 | `pnpm test:scripts` |
| 契约与 SQL | `pnpm gen:check` |
| 全仓库交付 | `pnpm qa`；需要构建时 `pnpm verify` |

`pnpm qa` 先跑 `go:prereq`（构建 go-template-ui 与 renderer，Go 测试需要其产物），再执行 `qa:run`：`qa:base` 顺序做 CI scope、格式、lint 与 ui:test，然后并发（GOMAXPROCS 4）跑主机私网地址检查、CI concurrency、脚本测试、锁文件、Go lint/tidy、生成漂移、门户/UI 类型与测试、go-template-ui、content-ui、renderer、Storybook、设计与文档/API 检查，同时并发 `go:vuln`；随后 `go test -race ./...`。`pnpm verify` 在 qa 之后执行 `build`，build 先构建门户再构建 go-template-ui、renderer 与 Go 二进制。注意 qa 的 `ui:storybook` 步骤会真实构建 Storybook 输出并归一化，不是纯只读检查。

真实搜索集成测试带 integration tag，不包含在默认 go:test 中（普通 qa 用假 Index 与 httptest，不需要 Meilisearch）。用一次性 Meilisearch 实例设置 `SITEHUB_TEST_MEILI_URL`（未设置则跳过）、专用实例启用 key 时加 `SITEHUB_TEST_MEILI_KEY`，运行 `go test -tags=integration ./internal/search`；语义测试的 embedder stub 要求 Meili 能反向访问 runner——默认取 runner 到 Meili 的路由源地址，可用 `SITEHUB_TEST_EMBEDDER_HOST` 覆盖，并按 `MEILI_EXPERIMENTAL_ALLOWED_IP_NETWORKS=<该地址>/32` 放行。

相关：[运行时](https://mudssky.github.io/sitehub/wiki/architecture/runtime/)、[渲染协议与 llms 生成](https://mudssky.github.io/sitehub/wiki/development/concepts/rendering.md)、[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[站点可见性与访问控制](https://mudssky.github.io/sitehub/wiki/development/concepts/site-access.md)、[配置加载与发布清单](https://mudssky.github.io/sitehub/wiki/operations/configuration/)、[CLI 与 MCP 接入边界](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)、[代码导航与改动入口](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [开发](/sitehub/wiki/development/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
