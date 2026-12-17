<!-- source: sitehub release  -->

# PATCH /api/v1/sites/{site}

编辑未由当前产物管理的站点元数据

需要 admin 或本站 manage。当前公开版本清单中已声明的字段（含空字符串和空数组）由产物管理，请求包含这些字段时原子拒绝并返回 409 field\_managed\_by\_artifact。未声明的 title/description 实际变化且有 current 时重新处理 current。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| site | path | true | string | 站点名（即子域名）。 |

## Request body

Required: true

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| description | string | false |  |
| tags | array&lt;string&gt; | false |  |
| title | string | false |  |
| visibility | SiteVisibility | false |  |

## Responses

### 200

更新后的站点

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| bundled\_search\_status | string | false | 内置来源的索引状态；不表示发布状态。 |
| bundled\_version | string | false | 只读内置文档的镜像版本；缺省表示普通登记站点。内置文档无数据库 release，索引就绪后可参与跨站搜索；未登记的内置投影 created\_at/updated\_at 为构建源码时间，已登记站点保留登记时间；sections 来自内置清单。 |
| content\_generated\_at | string (date-time) | false | 成功生成清单中的生成时间；旧无清单生成物时缺省。 |
| content\_release | allOf(Release) | false | 成功内容来源版本，与 content\_release\_id 一致；index\_status 是该 release 最新处理状态，可能为 pending/running/failed，而以下内容统计仍属于其上一成功代次。 |
| content\_release\_id | string (uuid) | false | 最近一次作为当前激活版本处理成功的 release ID；尚无成功版本时缺省，当前处理失败回落到原指针，被回滚版本重新处理不推进。 |
| content\_sections | array&lt;Section&gt; | false | 已公开成功生成代次的完整分区和统计，是成功统计的权威来源；与当前 sections 可以不同，旧无生成清单时缺省。 |
| content\_version | string | false | 已公开成功生成代次的缓存身份；同 UUID 成功重处理也会变化，旧无身份生成物时缺省。 |
| created\_at | string (date-time) | true |  |
| current\_release | Release | false |  |
| description | string | true |  |
| domains | array&lt;DomainName&gt; | false | 已绑定额外域名（按名称排序），匿名可读；不包含创建者、时间或来源审计。 |
| git\_sync | GitSyncStatus | false | Synchronization status included only for callers with site manage or admin permission; repository configuration requires the source endpoint. |
| incremental\_upload | boolean | false | This server supports file snapshots and incremental release uploads. |
| metadata\_sources | MetadataSources | false |  |
| name | SiteName | true | 站点名即子域名；保留名 www、api、mcp、admin、static 不可用。 |
| sections | array&lt;Section&gt; | true | 当前激活版本的 sections（来自 sitehub.json）；内置文档取镜像清单，其余没有激活版本时为空数组。仅当前版本最新处理成功且分区 path/type 与成功清单完全一致时附文档统计，其余情况 document\_count 缺省。 |
| tags | array&lt;string&gt; | true |  |
| title | string | true |  |
| updated\_at | string (date-time) | true |  |
| url | string (uri) | true | 当前规范站点地址；沿用 public\_url 的协议与端口，主域名未设置时使用默认站点地址。 |
| visibility | SiteVisibility | false |  |

### 400

请求不符合契约（\`validation\_failed\`）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |

### 401

缺少或无效的 token（\`unauthenticated\`）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |

### 403

token 没有所需作用域（\`forbidden\`）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |

### 404

资源不存在（\`not\_found\`）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |

### 409

与当前状态冲突（\`conflict\`）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |

### default

错误（RFC 9457 problem details）

#### application/problem+json

Schema: object

RFC 9457 problem details，是 /api/ 下所有错误响应的唯一格式。 任何字段都不包含内部错误文本、SQL、堆栈或 secret；排查时用 request\_id 关联服务端日志。

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| code | string | true | 稳定的 snake\_case 错误码，已知取值见 ProblemCode。 |
| detail | string | false | 给人看的说明，客户端不得据此分支。 |
| errors | array&lt;FieldError&gt; | false | 字段级错误，只在 validation\_failed 时出现。 |
| request\_id | string | false | 与 X-Request-Id 响应头及日志中的 request\_id 相同。 |
| status | integer | true | HTTP 状态码。 |
| title | string | true | 简短英文摘要，同一 code 固定不变。 |
| type | string | true | 统一为 about:blank，具体类型由 code 区分。 |
