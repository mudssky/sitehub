<!-- source: sitehub release  -->

# GET /api/v1/search

跨站点聚合搜索

服务端持有 Meilisearch key 并转发查询；Meilisearch 不可用时返回 503 \`search\_unavailable\`。

## Parameters

| Name | In | Required | Type | Description |
| --- | --- | --- | --- | --- |
| group | query | false | string enum(page) | page 在查询期按页面 Markdown 地址去重，分页与估计总数由搜索引擎计算。 |
| kind | query | false | array&lt;DocumentKind&gt; | 可重复选择文档粒度；同一字段内为或，不同筛选字段之间为与。 |
| limit | query | false | integer |  |
| match | query | false | string enum(all, last, frequency) | 关键词匹配策略；缺省保持 Meilisearch last 行为。 |
| mode | query | false | string enum(keyword, hybrid, semantic) | 默认 keyword；向量不可用时整体退回关键词并返回安全降级原因。 |
| offset | query | false | integer |  |
| q | query | true | string | 支持 site/tag/type/kind/section 筛选、双引号短语、-排除词及 in:title；与显式同字段筛选取交集，语法错误返回字段级 400。 |
| ratio | query | false | number (double) | 仅 hybrid 可用，默认 0.5；显式 0 保留。 |
| section | query | false | string | 只搜索该 section（站点内的路径前缀，例如 \`/storybook/\`）。 |
| site | query | false | array&lt;SiteName&gt; | 可重复选择站点（例如 \`site=a&site=b\`）；同一字段内为或，不同筛选字段之间为与。 |
| tag | query | false | array&lt;string&gt; | 可重复的项目标签，同字段为或；基于同一公开快照内的站点登记标签解析，并与 site 取交集；未知标签返回空结果。 |
| type | query | false | array&lt;SectionType&gt; | 可重复选择 section 类型；同一字段内为或，不同筛选字段之间为与，可跨站点只搜 API 文档或组件。 |

## Responses

### 200

搜索结果

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| degraded\_reason | SearchDegradedReason | false |  |
| estimated\_total | integer (int64) | true |  |
| facets | SearchFacets | true | 析取分面：每个分面的计数保留公开成功代次与其他字段的筛选，但不受自身字段筛选影响；无匹配值时返回空映射。 |
| hits | array&lt;SearchHit&gt; | true |  |
| limit | integer | true |  |
| mode\_used | SearchModeUsed | false |  |
| offset | integer | true |  |
| query | string | true |  |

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

### 503

依赖暂时不可用（例如 \`search\_unavailable\`）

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
