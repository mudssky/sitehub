<!-- source: sitehub release  -->

# POST /api/v1/sites/{site}/rollback

原子回滚到上一个曾激活版本

在同一事务内弹出上一个 current，跳过已清理、非 ready 或缺失产物的记录。索引失败不妨碍回滚；历史为空返回 409 rollback\_unavailable，expected\_current\_id 不匹配返回 409 current\_release\_mismatch。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| site | path | true | string | 站点名（即子域名）。 |

## Request body

Required: false

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| expected\_current\_id | string (uuid) | false | 可选的当前版本前置条件；不匹配时不改变站点。 |

## Responses

### 200

已回滚并重新入队内容处理

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| activated\_at | string (date-time) | false | 最近一次激活时间；从未激活时缺省。 |
| active | boolean | true | 是否是站点当前激活的版本。 |
| artifact\_digest | string | true | 产物摘要（sha256:&lt;hex&gt;）。 |
| content\_version | string | false | 本版本最近一次成功处理的代次；首次成功前省略，重建中或失败时可能属于旧成功。 |
| content\_warnings | array&lt;PublishWarning&gt; | false | 与 content\_version 绑定的成功内容警告，不代表当前运行中的候选。 |
| created\_at | string (date-time) | true |  |
| dirty | boolean | true |  |
| file\_count | integer (int64) | true |  |
| id | string (uuid) | true |  |
| index\_error | string | false | 内容处理失败的原因；只在 index\_status 为 failed 时出现。 |
| index\_error\_kind | IndexErrorKind | false | 处理错误分类；content 需修正内容或手动重试，transient 将自动退避重试。 |
| index\_status | IndexStatus | true | 内容处理（提取、llms.txt、搜索索引）状态；失败不影响托管。 |
| indexed\_at | string (date-time) | false |  |
| message | string | true |  |
| preview\_only | boolean | true | Preview-only releases cannot be activated or rolled back to (409). |
| revision | string | true |  |
| site | SiteName | true | 站点名即子域名；保留名 www、api、mcp、admin、static 不可用。 |
| status | ReleaseStatus | true | \`ready\` 文件就位可激活；\`pruned\` 已按保留策略删除文件，只保留记录。 |
| total\_bytes | integer (int64) | true |  |
| uploaded\_by | string | true | 上传者 token 名称（缺省 token，admin token 为 admin），不公开认证前缀。 |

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
