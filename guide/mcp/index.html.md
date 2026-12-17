<!-- source: sitehub release  -->

# MCP

sitehub 的 MCP 只提供公开内容读取。HTTP 入口位于门户的 `/mcp`，使用 Streamable HTTP；只支持 stdio 的宿主可以运行 `sitehub mcp`，由 CLI 转发远端相同的只读工具。

## 先确认服务端地址

假设门户地址为 `https://docs.example.internal`，HTTP MCP 地址就是 `https://docs.example.internal/mcp`。不要使用 `demo.site.example.internal` 这样的站点 Host，也不要把站点泛域名基准误当作门户。

MCP 默认允许匿名读取；`auth.anonymous_read=false` 时要求有效 token 或门户会话，`read` scope 足够，任何已有有效 token 也天然可读，但不因此获得发布或管理权限。CLI stdio 转发沿用 `SITEHUB_TOKEN` / `--token-file`。`sitehub setup` 不保存凭据，需由宿主安全环境提供 token，或在宿主运行命令中配置 `--token-file`；不要把明文放进项目文件。非门户 Host 和不可信跨来源浏览器请求仍被拒绝；浏览器跨来源保护不是 token 认证。

若宿主直接连接 HTTP `/mcp`，收紧模式下需要为该连接配置静态 `Authorization: Bearer <read-token>` 请求头，由宿主安全凭据配置提供真实值。`SITEHUB_TOKEN` 仅用于 `sitehub mcp` 等 CLI 转发，不会自动注入其它客户端的 HTTP 请求。不要把真实 Authorization 头提交到项目文件。

## 用项目自带命令配置宿主

先安装 [sitehub CLI](https://mudssky.github.io/guide/cli/)，并确保宿主进程的 `PATH` 能找到 `sitehub`。以下流程以 Claude 为例：

终端窗口

```


sitehub setup --client claude --server https://docs.example.internal --dry-run

sitehub setup --client claude --server https://docs.example.internal

sitehub setup --client claude --server https://docs.example.internal --check
```

将 `--client claude` 改为 `codex` 或 `cursor` 即可使用对应配置。这里使用项目实际实现的配置器，不维护未经核对的外部客户端 JSON 示例。

| 模式或客户端 | 行为 |
|---|---|
| `--dry-run` | 只显示计划，不写配置 |
| `--check` | 核对所选接入方式，不写配置 |
| 默认 `--mode mcp` | 写入用户级 `sitehub` MCP 条目 |
| `--mode skill` | 安装实例的 `sitehub-docs` |
| `--mode both` | 配置 MCP 并安装实例 Skill |
| `--save-default` | 保存此实例为 CLI 的用户级默认连接 |
| `claude` | 用户目录下 `.claude.json` |
| `codex` | 用户目录下 `.codex/config.toml` |
| `cursor` | 用户目录下 `.cursor/mcp.json` |

`--dry-run` 与 `--check` 互斥。已有不同的 `sitehub` 条目会拒绝覆盖，需要人工检查；其他 server 条目保留。配置只记录 `sitehub mcp --server …`，不持久化 token、secret 文件路径或环境变量。

带 CLI 的 Agent 可以只安装实例 Skill。Skill 使用已保存的默认实例查找和读取文档。 切换到已确认的另一个实例时，添加 `--replace-default`。更新已有且内容不同的 SiteHub Skill 时，使用 `--replace-skill`。

## 工具选择

| 工具 | 什么时候用 | 主要输入 |
|---|---|---|
| `list_sites` | 发现站点与当前分区 | 可选 `tag`，字符串或非空数组，多值 OR |
| `site_overview` | 阅读站点目录 | `site` |
| `section_overview` | 阅读某个分区目录 | `site`、`section`，如 `/storybook/` |
| `search_docs` | 定位相关文档；仅启用搜索时注册 | `query`，可选范围、类型、种类、匹配与分组参数 |
| `read_page` | 读取完整 Markdown | `site`、页面/组件/接口 `path` |

通常先 `list_sites`，再按需 `site_overview` 或 `section_overview`；知道问题时用 `search_docs` 找页面，再 `read_page` 读全文。`search_docs` 的 site/tag/type/kind 接受字符串或非空数组，默认 limit 20、最大 100，没有 offset 分页参数。缺省 `mode=hybrid`、`ratio=0.5`；显式 `mode=keyword` 保留关键词。以 `mode_used` / `degraded_reason` 为准，语义令牌或并发不足是 `semantic_rate_limited`，失败冷却是 `semantic_cooling_down`；未配置 embedder 时按关键词返回并标明 `embedder_not_configured`。

## stdio 与故障定位

终端窗口

```


sitehub mcp --server https://docs.example.internal
```

这是给 MCP 宿主启动的长驻进程，不是交互式查询命令。stdout 只承载协议，诊断写 stderr；不要在外层脚本向 stdout 打欢迎语或混入日志。

`mcp` 和 `setup` 依次使用 `--server`、`SITEHUB_SERVER`、显式服务端 TOML 的 `public_url` 和用户级默认实例。普通远端 CLI 不读取服务端 TOML。

- 找不到工具：确认接的是门户；若仅缺 `search_docs`，确认实例是否启用了搜索。
- 工具返回 `IsError`：检查站点、分区或路径；这与 JSON-RPC 传输错误不同。
- stdio 初始化失败：检查 CLI 是否可执行、服务端地址是否可达、已有配置是否冲突。
- 远端会话终止：stdio 进程退出 1，由宿主决定重启；空闲本身不会耗尽下一次调用的请求预算。

Markdown、页面 API 与 MCP 使用同一成功内容读取来源；发布处理中读到旧成功版本并不代表 MCP 缓存失效。详见 [内容生成与 Agent 入口](https://mudssky.github.io/design/agent/)。

## 依据

- `.trellis/spec/backend/agent-guidelines.md`：传输、工具、无 token 与同源读取合同。
- `.trellis/spec/backend/cli-guidelines.md`：“Agent stdio 与一键配置”。
- `cmd/sitehub/setup.go`、`cmd/sitehub/mcp.go`、`internal/agent/mcp.go`、`internal/agent/search.go`：配置器、桥接与工具实现。
- `README.md`：“CLI stdio MCP 与客户端配置”。
