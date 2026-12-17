<!-- source: sitehub release  -->

# POST /api/v1/tokens

签发 token

明文只在本响应中出现一次；数据库只保存 SHA-256 与前缀。需要 \`admin\`。

## Request body

Required: true

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| expires\_at | string (date-time) | false | 过期时间；缺省表示不过期。 |
| name | string | true | 名称将公开显示在发布记录中；不可使用保留身份 admin。 |
| scopes | array&lt;Scope&gt; | true |  |

## Responses

### 201

已签发

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| secret | string | true | token 明文，只显示这一次。 |
| token | Token | true |  |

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
