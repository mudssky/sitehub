<!-- source: sitehub release  -->

# GET /themes/{preset}/fonts/{file}

主题预设附带的字体

woff2 字体。地址含内容哈希，内容变化地址就变，所以返回 \`Cache-Control: public, max-age=31536000, immutable\`。 由手写路由提供（不生成 strict handler），与 \`/themes.css\` 一样只在门户域名上可用。 支持 HEAD、Range 和 \`If-None-Match: \*\` 条件请求。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| file | path | true | string | 内容哈希加原文件名，由 \`/themes.css\` 的 \`@font-face\` 给出，不需要自己拼。 |
| preset | path | true | string |  |

## Responses

### 200

woff2 字体

#### font/woff2

Schema: string (binary)

### 206

部分字体数据

#### font/woff2

Schema: string (binary)

#### multipart/byteranges

Schema: string (binary)

### 304

字体已存在（无正文）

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

Range 无法满足，沿用标准文件传输的文本响应。

#### text/plain

Schema: string
