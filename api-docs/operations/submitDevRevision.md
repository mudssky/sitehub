<!-- source: sitehub release  -->

# PUT /api/v1/dev/sessions/{session}/revisions/{revision}

接收本地渲染批次

仅 dev 的回环控制监听器可用；使用 Go 分配的会话 Bearer，浏览器不持有此凭据。 result\_file 必须位于会话受控工作根，digest 为完成结果 JSON 的 SHA256。 同批同摘要幂等；同批不同摘要、旧批次返回409。202仅表示接受，应用完成须GET查询。 最大正文64KiB，禁止浏览器Origin，不接受cookie或跨域写入。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| revision | path | true | integer (int64) |  |
| session | path | true | string |  |

## Request body

Required: true

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| digest | string | false | ready 批次必需。 |
| message | string | false |  |
| protocol\_version | integer enum(1) | true |  |
| result\_file | string | false | ready 批次必需，必须位于会话工作根。 |
| revision | integer (int64) | true |  |
| session | string | true |  |
| status | string enum(ready, failed) | true |  |

## Responses

### 202

已接收或同摘要幂等重试，状态独立表示是否应用

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| digest | string | false |  |
| revision | integer (int64) | true |  |
| session | string | true |  |
| status | string enum(accepted, applied, failed) | true |  |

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
