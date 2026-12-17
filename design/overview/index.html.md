<!-- source: sitehub release  -->

# sitehub 是什么

这一章回答：多个项目都有自己的讲解站、组件目录和 API 文档时，为什么还需要 sitehub？它把构建产物的托管、跨站发现和 Agent 读取放进同一条版本链，但不接管项目构建。 从[文档首页](https://mudssky.github.io/)进入设计讲解后，先在这里建立全貌，再沿侧栏与页底导航逐章深入。

- **1**进程统一提供托管、API、门户与 MCP
- **5**适配器覆盖 HTML、Starlight、Markdown、Storybook、OpenAPI
- **3**页面入口共享同一成功正文：站点、REST、MCP

## 一个产物，两种阅读方式

sitehub 是自托管的静态站点托管与文档聚合服务。人可以访问原来的 Starlight、Storybook、Scalar 页面；Agent 可以沿 llms 目录读取 Markdown，也可以通过 MCP 检索。内容在发布后从产物提取，而不是由一个独立爬虫定时抓取线上网页，因此处理输入能明确绑定到某个 release。

查看 Mermaid 源码

```mermaid
flowchart TB
  Build[构建产物] --> Publish[上传 release]
  Publish --> Hub[sitehub 单进程]
  Hub --> Static[静态托管与 API]
  Hub --> Content[内容提取与生成]
  Content --> Reader[Markdown 与 MCP]
  Content -.-> Search[可选 Meilisearch]
  Hub --> Store[SQLite 与产物目录]
```

## 一个进程五种入口

| 入口 | 访问位置 | 主要职责 |
|---|---|---|
| 原站静态页面 | 站点默认子域名或绑定域名 | 提供当前激活产物中的 HTML、脚本和资源 |
| 门户前端 | `public_url` 对应 Host | 站点目录、聚合搜索、详情与 Agent 接入 |
| REST API | 门户 Host 的 `/api/v1/` | 公开查询及受 scope 保护的发布、管理 |
| MCP | 门户 Host 的 `/mcp` | 只读发现、目录、页面读取及可选搜索 |
| llms 目录 | 门户或站点 Host 的 `/llms.txt` | 从站点发现逐步下钻到分区和 Markdown |

门户随二进制内嵌发布，并不是一个普通托管站点。本开发文档站也是普通发布站点：讲解、组件目录、接口文档、静态原型与 Markdown 内容按各自分区交给发布接口，不要求固定的产物套装。

## 项目、站点与分区

通常一个项目登记一个站点，再在一次 release 内放入多个分区：根路径提供讲解，`/storybook/` 提供组件目录，`/api-docs/` 提供接口文档，其他路径可以放静态原型或 Markdown。一次上传让这些分区共享一个产物版本；[内容适配器](https://mudssky.github.io/design/adapters/)决定如何提取正文。HTML、Starlight、Storybook、OpenAPI 保留生产者页面；**Markdown 是例外，人读的 HTML 页面由 sitehub 生成**。提取结果如何进入搜索见[索引构建](https://mudssky.github.io/design/indexing/)。

## 关键取舍

| 选择 | 得到什么 | 边界或代价 |
|---|---|---|
| 接收已构建产物 | 不绑定项目构建工具 | 构建与规范化由 CI 或本地负责 |
| 发布时提取 | 输入与 release 对齐 | 新内容形态需要适配器 |
| 静态激活与生成读取分离 | 新 HTML 可先提供，生成失败仍有旧成功内容 | 不能把上传成功理解成搜索已更新，见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion) |
| API 转发搜索 | 浏览器与 MCP 共用语义，不泄露 Meili key | 搜索可独立降级 |
| SQLite + 本地目录 | 单实例部署与持久化简单 | 不是多副本共享存储架构 |

public 站点匿名可读；private 站点及其聚合内容按本站读取权限过滤，token 既保护写操作，也可提供私有内容读取身份，全局 read 不等于本站 private 读取权。门户 API、MCP 与门户 llms 还受 `auth.anonymous_read` 控制，而站点 Host 的读取由 visibility 独立决定。当前边界不包括多主机服务导航或网页管理后台。

## 常见误解

- **误解：sitehub 会拉取仓库并执行构建。** → 实际接收的是已经构建好的目录或归档，发布配置只负责组装产物。
- **误解：门户和开发文档站是同一个站点。** → 实际门户内嵌于二进制，`sitehub-dev` 通过普通发布链托管。
- **误解：不登录就不能读文档。** → public 站点可匿名读取；private 站点及关闭门户匿名读取后的身份要求见[鉴权章节](https://mudssky.github.io/design/auth/)。
- **误解：单进程意味着搜索也内嵌。** → 实际搜索使用可选的外部 Meilisearch；禁用搜索不妨碍静态托管。

## 依据

- `README.md`：定位、架构、门户与站点的区别。
- `.trellis/spec/backend/index.md`：单体进程及领域职责。
- `.trellis/spec/frontend/index.md`：门户内嵌与组件包边界。
- `.trellis/spec/backend/search-guidelines.md`：搜索启用、共享服务与降级。
- `.trellis/tasks/archive/2026-10/10-13-sitehub-mvp/prd.md`、`design.md`：背景及产品边界；现行行为以当前 spec 为准。
- `internal/content/processor.go:143–158`：五类适配器分派；`internal/content/generate.go:283–321`、`internal/content/markdown_select.go:42–108`：Markdown 生成 HTML 与成功来源例外。
