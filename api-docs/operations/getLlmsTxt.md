<!-- source: sitehub release  -->

# GET /llms.txt

总目录（三层 llms.txt 的第一层）

提供 Agent 接入说明、MCP 地址与用法，以及站点标题、一句话描述、站点地址和站点目录 \`&lt;site&gt;.&lt;base&gt;/llms.txt\` 的链接；不列页面。 站点目录与 section 清单由站点 Host 上的托管层提供，不在本契约中。 支持 HEAD、Range 与 ETag 条件请求。

## Responses

### 200

llms.txt 文本

#### text/plain

Schema: string

### 206

llms.txt 部分文本

#### multipart/byteranges

Schema: string

#### text/plain

Schema: string

### 304

目录内容未变化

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

### 412

If-Match 前置条件未满足（无正文）

### 416

Range 无法满足，沿用标准文件传输的文本响应。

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
