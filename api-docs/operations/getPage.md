<!-- source: sitehub release  -->

# GET /api/v1/sites/{site}/pages/{path}

页面 Markdown

公开成功生成代次中该页面去掉外壳后的 Markdown 正文；当前处理未完成或失败时回退到上一成功代次并注明来源。 生成地址缺失时读取当前产物同址文件；支持 HEAD、Range 与 ETag 条件请求。 Agent 通常直接访问同一内容的站点地址 \`&lt;site&gt;.&lt;base&gt;/&lt;页面路径&gt;.md\`（托管层生成内容叠加层）。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| path | path | true | string | 相对站点根的页面路径，例如 \`guide/intro.md\`。服务端以通配路由匹配剩余路径，接受 \`/\` 或 \`%2F\`，仅解码一次。 映射到 Markdown 文件后，路径最多 1024 个 UTF-8 字节、64 段，每段最多 255 字节；空段、点段、反斜杠、百分号与控制字符等非法路径字符会被拒绝。 |
| site | path | true | string | 站点名（即子域名）。 |

## Responses

### 200

Markdown 文本

#### text/markdown

Schema: string

### 206

Markdown 部分文本

#### multipart/byteranges

Schema: string

#### text/markdown

Schema: string

### 304

页面内容未变化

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

### 412

If-Match 前置条件未满足（无正文）

### 416

Range 无法满足，沿用标准文件传输的文本响应；领域与参数错误仍为 problem+json。

#### text/plain

Schema: string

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
