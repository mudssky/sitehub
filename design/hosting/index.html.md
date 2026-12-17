<!-- source: sitehub release  -->

# 托管与 Host 路由

这一章回答：同一个进程如何按 Host 区分门户与站点？为什么选择主域名不需要重建内容？这里讨论路由与文件服务；生成内容的版本切换见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)。 上一章[Agent 入口](https://mudssky.github.io/design/agent/)确定读取地址，本章解释这些地址如何路由到对应站点。

## Host 分流决策树

| 判断顺序 | 命中 | 未命中 |
|---|---|---|
| 请求是否为 `/healthz`、`/readyz`、`/version`？ | 任意 Host 都可访问探针 | 继续 Host 分类 |
| 规范化 Host 是否等于 `public_url` 主机？ | 门户、REST API、MCP | 查额外域名快照 |
| 是否为已绑定额外域名？ | 对应站点文件服务 | 查默认子域规则 |
| 是否为合法站点标签 + `hosting.base_domain`？ | 进入该站点托管；无站点或无 active 则 404 | 未知 Host，404 |

入站 Host 忽略大小写、端口和单个尾点。额外域名登记则更严格：只接受 ASCII DNS hostname，不含端口、尾点、通配符或 IP。门户不能配置成一个合法站点的默认子域，避免把该站点遮住。

## 域名模式：共用父域或分开部署

| 配置 | 单域名示例 | 双域名示例 |
|---|---|---|
| `public_url` | `https://docs.example.com` | `https://portal.example.com` |
| `hosting.base_domain` | `docs.example.com` | `sites.example.com` |
| 门户 / API / MCP | `docs.example.com` | `portal.example.com` |
| demo 默认站点 | `demo.docs.example.com` | `demo.sites.example.com` |
| 裸 base\_domain | 同时是门户 | `sites.example.com` 返回未知 404 |

未显式设置 public\_url 时默认是 `https://<base_domain>`；并不是任何部署都把 base\_domain 当门户。部署方负责 DNS、证书与反代，并保留原 Host，sitehub 不自动完成这些工作。

## 只有一个 Host：按路径托管

上表两列都按站点分配子域。如果地址栏的主机名必须完全相同，使用 `hosting.mode = "path"`，站点入口是门户下的 `/s/<site>/`。这种部署只适合可信的公开内容，不隔离不同站点的脚本。

在路径模式下，SiteHub 返回发布包里的 HTML 和 CSS 时，会把声明的站内根相对资源地址映射到当前站点。例如 A、B 两个站点都引用 `/assets/app.js`，浏览器会分别请求 `/s/a/assets/app.js`、`/s/b/assets/app.js`，不依赖 Referer 或标签页状态。转换只影响响应，不修改发布包；JS 运行时拼出的路径不在此范围内。

## 额外域名的归属

绑定可来自 TOML 的 `[hosting.site_domains]` 或 API/CLI。配置来源启动时单事务同步、通过 API 只读；API 来源即时生效。每站两来源合计最多 20 个，全局唯一，不能占门户或默认命名空间。删除 config 来源返回 409 `configured_domain_read_only`，应改配置再启动同步。

主域名必须从本站已绑定域名里选择，包含配置来源；空字符串恢复默认，删除当前主域绑定也会在同事务回落。其他别名仍直接提供同一内容，**不会**重定向到主域名。

| 层次 | 地址来源 | 是否随 primary 改变 |
|---|---|---|
| 提取、JSONL、持久索引校验 | 稳定的 `Config.SiteURL` | 不变，不重建 |
| 门户、MCP 站点摘要、搜索结果 | 公开域名 resolver | 读取时变为主域名 |
| sitehub 生成 llms/full 的同 origin 链接 | 共享读取投影 | 只替换 origin，保留路径、查询、锚点 |
| producer llms、普通产物、页面 Markdown | 原始字节 | 不改写 |

主域名只替换 hostname，协议与端口沿用 public\_url。投影发生在验证成功之后，不放宽持久索引对原 origin 的验证，也不是全文字符串替换。

## 按需证书许可不是域名管理

门户公开 `GET /api/v1/hosting/allowed?domain=...` 可供反代的按需证书策略调用，但它不申请证书、不校验所有权。

| domain 情况 | 响应 |
|---|---|
| 精确命中已绑定域名 | 空 200 |
| 合法默认子域且站点已登记，即使尚无 release | 空 200 |
| 未登记、门户自身、非法、缺失或重复参数 | 空 404 |
| 每实例 100 次/秒、突发 200 的令牌桶超限 | 空 429，`Retry-After: 1` |
| 站点查询故障 | 安全 500，不伪装成许可或不存在 |

所有结果 `no-store`；不信任转发头来建立额外许可或独立额度。绑定删除成功后许可立即消失，默认站点存在性读取新鲜数据库信息。

## 文件服务的边界

公开站点的 GET/HEAD 匿名可读；私有站点先授权，再进入文件与缓存选择。目录只有存在 index.html 才提供，不列目录；缺尾斜线目录 301 补斜线，普通文件多尾斜线 301 去除，均保留 query。任意点开头路径段返回 404，根 `.well-known` 是限定例外，其内部其他点段仍被拒绝。CLI 可能上传点文件，但上传成功不代表可访问。

默认 `no-cache`，产物 ETag 来自摘要与实际路径；不设置 Last-Modified，避免回滚后依赖时间戳。配置的 immutable 前缀可给普通成功资源一年缓存，但 Agent 资源仍 no-cache。404 优先使用站点 404.html，保持 404/no-cache，不因条件请求变成 304；无站点、无 active 或无错误页时使用门户风格错误页。

下载只在短读锁内预开文件，传输不持站点锁或 SQLite 事务。v1 下载开始后，即使发布 v2 并清理 v1，已预开的 v1 文件仍可完整读取。

## 私有站点

站点 `visibility` 默认 public，管理端可改为 private；不接受产物声明。私有站点的默认 Host、额外域名和预览都先验证 Bearer 或绑定 Host 的只读站点会话。admin 与本站或 `*` 的 read / publish / manage 可读；全局 read 不包含私有内容。

浏览器 HTML 导航跳到门户，登录后经 60 秒一次性票据返回原地址。站点 cookie 为 host-only、HttpOnly，HTTPS 使用 Secure 与 `__Host-`，SameSite=Lax；管理 cookie 保持 Strict。站点会话最长 12 小时、空闲 2 小时，来源 token 撤销或失去权限立即失效；`/_sitehub/auth/logout` 的 GET/HEAD 只显示表单，POST 退出站点后前往门户同源 POST 确认，同时退出门户；完成后再次进入私有页须重新登录。发布拒绝保留目录 `/_sitehub/auth/`。

鉴权早于 ETag、Range、生成叠加层与自定义 404；私有资源仅用 private 缓存，immutable 不允许共享缓存。门户、搜索与 MCP 按身份过滤。私有正文仍参与配置的 embedding 服务；Host 跳转、证书许可和证书透明日志仍可泄露存在性。建议双域名部署。回滚旧二进制前先将私有站点改回公开；00014 迁移可逆。

## 常见误解

- **误解：base\_domain 永远是门户。** → 实际门户由 public\_url 主机决定，双域名时裸 base\_domain 返回 404。
- **误解：设置主域名会跳转所有别名。** → 实际各别名继续提供正文，主域名影响公开地址投影。
- **误解：绑定域名就完成 DNS/TLS。** → 实际这些仍由部署方负责。
- **误解：所有 Markdown 都会换成主域名链接。** → 实际 producer、普通资产和页面 Markdown 保持原字节。
- **误解：点文件既然上传了就能下载。** → 实际托管路径规则独立，普通点段不可访问。

## 依据

- `.trellis/spec/backend/hosting-guidelines.md`：分流、文件、缓存、allowed 与主域名投影。
- `.trellis/spec/backend/domains-guidelines.md`：绑定来源、限制、事务与归属。
- `.trellis/spec/backend/config-guidelines.md`：public\_url 与 base\_domain 的关系。
- `.trellis/spec/backend/content-guidelines.md`、`search-guidelines.md`：只读链接投影边界。
- `deploy/sitehub.example.toml`、`README.md`：部署与反代说明。
