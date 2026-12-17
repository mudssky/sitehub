<!-- source: sitehub release  -->

# GET /themes.css

全部主题预设的 CSS 变量

每个预设渲染为 \`:root\[data-theme-preset="&lt;名&gt;"\]\` 与 \`:root\[data-theme-preset="&lt;名&gt;"\]\[data-theme="dark"\]\` 下的 \`--ui-\*\` 变量； 默认预设同时写在无属性的 \`:root\` 与 \`:root\[data-theme="dark"\]\` 上。预设附带字体时，在最前面输出对应的 \`@font-face\`。 带强 ETag 与 \`Cache-Control: no-cache\`（预设随部署配置变化，地址不变），支持 If-None-Match。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| If-None-Match | header | false | string |  |

## Responses

### 200

CSS 文本

#### text/css

Schema: string

### 304

未变化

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
