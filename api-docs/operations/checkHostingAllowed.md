<!-- source: sitehub release  -->

# GET /api/v1/hosting/allowed

按需证书域名许可检查

公开且不泄露站点身份。已绑定或合法且存在的默认站点返回 200；未知或非法域名返回 404。响应无正文，Cache-Control 为 no-store；每实例共享限流（每秒 100 次，突发 200 次），不信任转发头。缺失、重复或非法 domain 均为 404。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| domain | query | false | string |  |

## Responses

### 200

允许

### 404

不允许（无正文）

### 429

请求过多（无正文）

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
