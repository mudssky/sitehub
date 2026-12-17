<!-- source: sitehub release  -->

# 鉴权与 token scope

这一章回答：谁能读、谁能写，CI 应拿哪种 token？token 同时提供门户操作权限与私有站点读取身份。站点默认 public；设为 private 后，所有托管 Host 和聚合读取均按本站权限控制。`auth.anonymous_read=false` 另行收紧门户公开数据，探针保持公开。 承接[Host 路由](https://mudssky.github.io/design/hosting/)，地址选中站点之后，还需要判断调用者能否读取或修改它。

## 操作 × scope

下表的 publish/manage 均指目标站点的 scope：`site:demo:publish`、`site:demo:manage`。持有其他站点 scope 不满足本表权限。

站点名写 `*` 得到全站 scope：`site:*:publish` 可以向所有站点（包括以后登记的）发布，`site:*:manage` 同理管理所有站点的域名。它适合多个仓库共用的 CI token，新站点登记后不必重签；但仍只覆盖同一动作，不含 admin 专属的站点登记与 token 管理。

| 操作 | 匿名 / 全局 read | 本站 read | 本站 publish | 本站 manage | admin |
|---|---|---|---|---|---|
| 公开站点托管 | 可 | 可 | 可 | 可 | 可 |
| 公开门户、llms、页面、MCP、版本与搜索 | 默认可；收紧时需身份 | 可 | 可 | 可 | 可 |
| 私有站点、预览Host及其聚合读取 | 不可 | 可 | 可 | 可 | 可 |
| 上传、activate、rollback、reindex | 不可 | 不可 | 可 | 不可 | 可 |
| release diff与预览版本元数据 | 不可 | 不可 | 可 | 不可 | 可 |
| 域名与可见性管理 | 不可 | 不可 | 不可 | 可 | 可 |
| 站点登记、token create/list/revoke | 不可 | 不可 | 不可 | 不可 | 可 |

publish 与 manage **互不包含**，也都不能跨站。证书许可 allowed 是公开接口，但不是域名 list 管理操作。CI 发布应只拿目标站点 publish scope；确实需要域名管理时，单独授权 manage，而不是为了方便交出 admin。

上表匿名列描述默认配置。收紧读取后，门户数据读取需 Bearer 或门户会话；纯 `read` scope 足够，任何有效 publish/manage/admin token 也天然可读，仍不能越权写入或读取预览版本元数据。公开站点及其预览/额外域名上的内容仍匿名可读，私有站点仅本站或通配 read/publish/manage 与 admin可读，全局read不包含私有内容；SPA 页面、静态资源、探针和证书许可检查不收紧。CLI/MCP 使用宿主已有 `SITEHUB_TOKEN` / `--token-file`，`setup` 不保存凭据。

发布权限允许发起处理，但不会绕过[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)的版本与安全守卫。

## 浏览器进入私有站点

未登录的HTML导航跳到门户access，登录后签发60秒、一次性、绑定目标Host与原页面的票据；callback原子消费并设置站点host-only只读cookie。站点cookie使用SameSite=Lax，HTTPS为Secure与`__Host-`；门户管理cookie仍Strict。会话最长12小时、空闲2小时且不超过来源token期限，撤销或失去权限立即失效；改回公开会撤销本站全部票据和会话。`/_sitehub/auth/logout` 的 GET/HEAD 只显示表单，POST 退出站点后前往门户同源 POST 确认，同时退出门户；完成后再次进入私有页须重新登录。

鉴权绑定实际读取快照，早于文件预开与ETag/304，私有响应仅允许private缓存。私有正文仍发往已配置embedding服务。Host跳转、证书许可与证书透明日志仍可暴露站点存在，建议双域名部署。

未登录访客通过门户 `/access` 访问未登记或私有站点时，合法请求统一跳往登录页。登录回到原入口后，未登记站点返回 `404`，获授权的私有站点返回访问票据。公开站点直接跳往目标地址。

## 凭据如何保存

| 凭据 | 来源与保存 | 对外可见性 |
|---|---|---|
| admin token | 环境 secret 或 `*_FILE`，至少 32 字符；进程仅保留 SHA-256，不入数据库 | 不在普通输出和日志中出现 |
| 签发 token | `shp_` + 32 字节随机数的小写无填充 base32；数据库保存 SHA-256、前 8 字符前缀及管理字段 | 明文仅创建响应一次返回 |
| token 名称 | 创建时去首尾空白；禁止大小写不敏感的 admin/token 保留名称 | 公开 release 的 uploaded\_by 显示此名称 |

签发 token 可以携带已授予 scope，但不是按前缀推导权限。前缀供 token list 等受保护管理接口识别，公开 release 不返回前缀、哈希或 secret。旧无名称身份回落为 `token`，admin 身份显示 `admin`。不要把私密信息放进 token 名称。

认证使用单个 `Authorization: Bearer ...` 头；空值、重复头或混杂分隔被拒绝。未配置 admin 时，受保护操作统一 401，并不会因此开放管理接口。

## 门户登录与可信反代

`POST /api/v1/session` 的登录限流为突发 5 次、每分钟补 5 次。默认 `auth.trusted_proxies=[]`，只按 RemoteAddr 分桶，忽略转发头；部署在反代后而不配置时，所有客户端会共享反代的桶。

分桶身份按来源前缀：IPv4（含映射地址）按单个地址，IPv6 按 `/64` 前缀——单个用户通常拥有整个 `/64`，按完整地址分桶会让人靠换地址获得成倍的突发。最多跟踪 1024 个来源桶；存满且没有已补满的桶可以回收时，新来源归入一个共享的溢出桶，与普通桶同样的速率和突发。这样满表时被削弱的只是溢出那部分流量，已有活跃来源不受影响，攻击者也不能靠逐出别人的桶来换取额外突发。被限流返回 429 与 `Retry-After: 12`。

仅将直接连接 sitehub 的可信代理及链上的可信代理加入 CIDR 列表，优先精确到 `/32` 或 `/128`。以下地址属于文档保留地址段，实际部署换成代理网段：

```


[auth]

trusted_proxies = ["192.0.2.10/32", "2001:db8::10/128"]
```

也可设置 `SITEHUB_AUTH__TRUSTED_PROXIES=192.0.2.10/32,2001:db8::10/128`，在 `sitehub config show` 或管理配置报告中检查值与来源。仅可信 RemoteAddr 可以使用 `X-Forwarded-For`：自右向左跳过可信代理，取首个不可信 IP；它左侧的条目由客户端控制，不采信也不校验。扫描到的可信段出现非法地址、缺失转发头或全部可信时回退 RemoteAddr，`X-Real-IP` 等其它头始终不参与。

代理必须正确覆写或追加真实来源；不要把任意客户端网段或全网 CIDR 列为可信，否则攻击者可伪造 IP 绕过限流。此设置只改变登录桶，不改变认证、Origin/CSRF、审计或其它限流。HTTPS cookie 与 CSRF 保护仍按门户 origin 执行，不由 XFF 决定。

## 删除站点后的权限

删除站点一律移除本站精确 scope，即使同一 token 还有 admin 或全站通配。例如 `["site:docs:publish", "site:*:manage"]` 变为 `["site:*:manage"]`，`["admin", "site:docs:manage"]` 变为 `["admin"]`。scope 变化会清理该 token 的会话；剥离后为空才吊销。仅含 admin/通配且没有本站精确 scope 的 token 及其会话保持不变。以后同名登记不恢复已移除的精确 scope，保留的全站 scope 仍覆盖新站点。

## 错误含义

| 状况 | HTTP | 应对方向 |
|---|---|---|
| 缺失、无效、过期或吊销凭据 | 401 `unauthenticated` | 检查凭据来源与有效期，不把 secret 写进日志 |
| 凭据有效但 scope 不足或跨站 | 403 `forbidden` | 检查目标站点和授权，不重复发送同一请求期待放行 |
| 非法 scope 或保留名称 | 400 `validation_failed` | 修正管理请求；CLI 本地无效输入退出 2 |
| 吊销未知 token | 404 `not_found` | 使用管理列表中的正确 ID |

有效凭据的 last\_used\_at 更新按一分钟节流；无效、过期和吊销凭据先走只读验证，避免每次随机请求都抢写事务。更新失败仍按内部错误处理，不静默放行。

## 轮换顺序

先签发新 token，更新 CI 使用的 secret，再吊销旧 token。明文只返回一次，应在创建时交给合适的 secret 管理系统；不能指望稍后从 token list 找回。命令接受显式 scope，例如 `--scope site:demo:publish`，不是旧设计稿中的 `--site demo`。

## 常见误解

- **误解：publish token 自然能管理域名。** → 实际需要独立 manage scope。
- **误解：持有任意站点 token 就能跨站发布。** → 实际 scope 绑定站点，跨站返回 403；只有显式签发的 `site:*:publish` 覆盖所有站点。
- **误解：token 名称和 secret 一样私密。** → 实际名称会出现在公开发布记录。
- **误解：token list 可以重新显示明文。** → 实际明文仅创建时返回一次，数据库没有可恢复明文。
- **误解：关闭 admin 配置等于关闭鉴权。** → 实际受保护操作统一拒绝。

## 依据

- `.trellis/spec/backend/auth-guidelines.md`：scope、凭据格式、存储、公开身份和错误。
- `.trellis/spec/backend/config-guidelines.md`：secret 来源与 admin 最小长度。
- `.trellis/spec/backend/release-guidelines.md`：公开 uploaded\_by 的序列化边界。
- `api/openapi.yaml`：安全方案、受保护读写与 token scope 枚举。
- `README.md`：token 签发与轮换用法。
