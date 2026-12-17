<!-- source: sitehub release  -->

# GET /api/v1/session

当前身份（whoami）

任何有效 token 均可查询自己的身份，无需 admin scope。Bearer 不读取 cookie，不返回 csrf\_token。 cookie 认证返回 csrf\_token 和会话 expires\_at；Bearer expires\_at 为来源 token 的到期时间，无到期时间时省略。 HEAD 具有同样的认证和响应头，但不返回正文。所有响应均 no-store。

## Responses

### 200

当前身份

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| csrf\_token | string | false | 仅 cookie 认证返回，前端只在内存保留。 |
| expires\_at | string (date-time) | false | cookie 认证为会话到期时间；Bearer 为 token 到期时间，无到期时间时省略。 |
| kind | SessionKind | true | 身份来源；数据库签发的 admin scope token 仍属于 token。 |
| name | string | true |  |
| scopes | array&lt;string&gt; | true |  |
| token\_prefix | string | false |  |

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
