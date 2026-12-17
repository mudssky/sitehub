<!-- source: sitehub release  -->

# GET /api/v1/dev/sessions/{session}/revisions/{revision}

查询本地批次接收与应用状态

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| revision | path | true | integer (int64) |  |
| session | path | true | string |  |

## Responses

### 200

当前批次状态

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
