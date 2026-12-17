<!-- source: sitehub release  -->

# REST API 概览

REST API 的唯一契约来源是仓库的 `api/openapi.yaml`。本页用于选入口，精确字段、约束、状态码与请求示例请进入 [API 文档分区](https://mudssky.github.io/api-docs/)，或读取其 [OpenAPI 文件](https://mudssky.github.io/api-docs/openapi.yaml)。

## 地址与 Host

API 使用 `public_url` 指定的门户 Host。例如门户为 `https://docs.example.internal`，则站点列表位于 `https://docs.example.internal/api/v1/sites`。`hosting.base_domain` 是默认站点子域名的基准，不一定等于门户主机。

终端窗口

```


curl --fail https://docs.example.internal/api/v1/sites

curl --fail https://docs.example.internal/api/v1/sites/demo

curl --fail https://docs.example.internal/api/v1/sites/demo/releases
```

站点 Host 提供静态文件、站点清单和页面 Markdown，不是管理 API 的另一个 base URL。探针 `/healthz`、`/readyz`、`/version` 是任意 Host 都可访问的例外。

## 按任务选端点

| 任务 | 主要入口 | 权限 |
|---|---|---|
| 查看站点 | `GET /api/v1/sites`、`GET /api/v1/sites/{site}` | 公开 |
| 登记站点 | `POST /api/v1/sites` | admin |
| Git来源 | `GET/PUT/DELETE /api/v1/sites/{site}/source`，`POST source:pause/source:resume` | manage/admin，private/no-store，仅凭据名 |
| 读取发布基准文件快照 | `GET /api/v1/sites/{site}/releases/{release}/files`，release为UUID或current，可带preview | 本站publish/admin，gzip与private/no-store |
| 上传版本 | `POST /api/v1/sites/{site}/releases` | 本站 publish / admin |
| 读取发布历史 | `GET /api/v1/releases`、`GET /api/v1/sites/{site}/releases` 与单版本端点 | 公开 |
| 激活或重处理 | `POST .../releases/{id}/activate`、`POST .../releases/{id}/reindex` | 本站 publish / admin |
| 回滚 | `POST /api/v1/sites/{site}/rollback` | 本站 publish / admin |
| 比较文件 | `GET /api/v1/sites/{site}/releases/diff` | 本站 publish / admin |
| 域名与主域名 | `/api/v1/sites/{site}/domains` 与 `/domains/primary` | 本站 manage / admin |
| TLS 许可判断 | `GET /api/v1/hosting/allowed` | 公开，只回答许可结果 |
| token 生命周期 | `/api/v1/tokens`、`POST /api/v1/tokens/{id}/revoke` | admin |
| 搜索与统计 | `GET /api/v1/search`、`GET /api/v1/search/stats` | 公开 |
| 读取页面 Markdown | `GET /api/v1/sites/{site}/pages/{path}` | 公开 |
| 读取主题 | `/themes.css`、`/themes/{preset}/fonts/{file}`、`GET /api/v1/themes` | 公开 |

表中的 `...` 表示同一站点 releases 路径前缀，不是可原样发送的 URL。发布上传涉及归档、等待与结果处理，通常优先使用 [CLI](https://mudssky.github.io/guide/publish/) 而不是自行重写上传客户端。

## 私有站点与认证

写接口使用 Bearer token。admin、站点 publish 与站点 manage 的操作范围不同；拥有某站发布权限不代表能管理其域名，也不代表能操作其他站点。公开站点默认匿名可读；私有站点需要本站 read / publish / manage 或 admin，全局 read 不足。Agent 可使用最小的 `site:demo:read`，无需获得发布权限。

`PATCH /api/v1/sites/{site}` 可由 manage / admin 设置 `visibility`（public 或 private），详情与管理详情返回该字段。站点数据、版本、页面、搜索、统计、related、根 llms 与 MCP 结果按身份过滤，不可读私有站点返回安全 404。站点 Host 支持 Bearer。浏览器通过 `GET /api/v1/sites/{site}/access?host=demo.docs.example.internal&return=%2F` 经门户登录并换取一次性票据，响应为 no-store/no-referrer。未登录访客在这个入口访问未登记或私有站点时，合法请求均跳到登录页。证书许可仍可发现站点存在，私有正文仍参与已配置 embedding。

托管页面内不注入退出入口。需要退出时，在当前站点域名下打开内置 `/_sitehub/auth/logout`：GET/HEAD 显示确认表单，提交后退出本站，再前往门户确认退出门户。两步完成后，再进入私有站点需要重新登录；只完成第一步时，已有门户登录仍可自动签发站点票据。

浏览器无法保存站点 Cookie 时会停止登录跳转，并显示“重新登录”链接。允许 Cookie 后点击该链接，会去掉 `__sitehub_login` 探测标记并保留原页面及查询串，重新开始登录。

不要将 token 放进 URL、示例产物或错误日志。token create 的新 secret 仅创建时返回一次，调用方应直接交给安全存储。完整权限关系见 [鉴权与 token scope](https://mudssky.github.io/design/auth/)。

## 增量上传协议

上传接口可带`base=<UUID>`，tar只包含新增/改动文件和必带sitehub.json；可选根`.sitehub-delete`以UTF-8逐行声明删除的base普通文件（最多4MiB）。同路径删除加覆盖、重复或歧义路径拒绝；不递归删除目录。base跨站、非ready、已清理或源文件缺失返回409 `base_unavailable`，客户端可重新整包上传。完成后返回同一UploadReleaseResult，可选transfer说明本次上传/复用，不改变摘要、激活与unchanged。

## 处理结果与错误

release 的保留状态与处理状态是两个维度。重处理返回 202 表示已接收，不是整链已完成；回滚有独立激活历史栈语义，不能用“激活任意旧版本”代替。内容晋升边界见 [发布流水线](https://mudssky.github.io/design/pipeline/#promotion)。

`/api/` 错误使用 RFC 9457 `application/problem+json`，客户端应按稳定 `code` 分支，并保留 `request_id` 供排查，不要依赖面向人的消息文本。常见情况包括：

| 情况 | 处理方向 |
|---|---|
| 400 `validation_failed` | 修正字段、语法或范围，不原样重试 |
| 401 / 403 | 检查认证及 scope，不打印凭据 |
| 404 | 检查站点、版本和页面归属 |
| 409 | 根据具体 code 处理状态冲突，例如无可回滚历史 |
| 503 `search_unavailable` | 搜索暂不可用，目录与静态读取可独立使用 |

时间使用 RFC 3339 UTC，资源 ID 使用 UUIDv7。分页上限、请求体格式和各操作的完整错误集合以 API 分区为准。

## 契约覆盖范围

MCP 是门户 `/mcp` 上的独立协议入口，不由此 REST 契约描述。静态站点、站点/分区 `llms.txt` 与页面 `.md` 也不是一组需要添加 `/api/v1` 前缀的 REST 资源。门户总目录为 `/llms.txt`；需要工具调用时参见 [MCP](https://mudssky.github.io/guide/mcp/)。

## 依据

- `api/openapi.yaml`：端点、模型、认证、错误与公共描述的唯一来源。
- `.trellis/spec/backend/api-guidelines.md`、`auth-guidelines.md`、`error-handling.md`：Host、scope 与 problem 合同。
- `.trellis/spec/backend/release-guidelines.md`、`agent-guidelines.md`：异步处理、回滚与协议边界。
- `internal/httpapi/`、`internal/auth/`：HTTP 与认证实现。
