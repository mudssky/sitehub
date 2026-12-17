<!-- source: sitehub release  -->

# 搜索

聚合搜索面向所有已公开成功处理的文档，可跨讲解站、组件目录和 API 文档发现内容。搜索摘要用于定位，页面 Markdown 才是阅读正文的入口。

## 从问题到页面

1. 在门户搜索框输入要找的概念或组件名。
2. 先限定相关站点，再按分区类型或文档种类缩小范围。
3. 查看标题、层级与摘要，确认结果所属站点和分区。
4. 打开页面，或让 Agent 使用结果的 `markdown_url` 读取完整正文。

| 分区类型 `type` | 典型内容 | 文档种类 `kind` |
|---|---|---|
| `starlight` | 开发讲解与使用文档 | `page`、`heading` |
| `storybook` | 组件说明与文档页 | `component` |
| `openapi` | 接口操作 | `operation` |
| `html` | 普通静态页面 | `page`、`heading` |
| `markdown` | 直接发布的 Markdown 目录 | `page`、`heading` |

`type` 是分区的处理方式，`kind` 是命中的内容粒度；它们不是同一组枚举。标题段命中会指向所属页面的 Markdown，不需要逐段下载。

## 查询语法

查询框和 API 的 `q` 使用同一套语法。普通词按关键词检索，下面的写法可以混在同一个查询里：

| 写法 | 作用 | 示例 |
|---|---|---|
| `site:<站点名>` | 只搜某个站点 | `site:ui-kit Button` |
| `tag:<标签>` | 只搜带该项目标签的站点 | `tag:lifeops 发布` |
| `type:<分区类型>` | 只搜某类分区，取值见上表 | `type:openapi token` |
| `kind:<文档种类>` | 只要某种粒度的命中 | `kind:component 输入框` |
| `section:<分区前缀>` | 只搜路径以此开头的分区 | `section:/storybook/ 搜索` |
| `"短语"` | 词语按原顺序相邻出现 | `"release guide"` |
| `-词` | 排除包含该词的命中 | `恢复 -备份` |
| `in:title` | 只在标题和层级里匹配 | `in:title 备份` |

几条容易踩的规则：

- **同字段取或，不同字段取交集**：`site:a site:b Button` 搜两个站点；再加 `type:storybook` 就只看这两个站点的组件目录。
- **门户的范围条例外**：门户把 `tag:` / `site:` 收进搜索框上方的范围条，范围条里的项目与站点之间取**并集**（加一个站点是扩大范围），门户会先把项目展开成站点再请求。CLI、API 与 MCP 里 `tag` 与 `site` 仍按上一条取交集。
- **`section` 指分区，不是页面目录**：分区是发布时声明的 `/`、`/storybook/`、`/api-docs/` 这类路径。`section:/design/` 不会匹配根分区里 `/design/` 下的页面，只会得到空结果；这类页面用关键词或 `in:title` 缩小。q 里的 `section:` 按前缀匹配（`section:/story` 也能命中 `/storybook/`），显式 `section` 参数则必须写完整分区路径。
- **前缀大小写不敏感，值保持原样**：`SITE:ui-kit` 与 `site:ui-kit` 相同。值里有空格时用双引号包住，例如 `section:"/my guide/"`，引号内可用 `\"` 转义。
- **不认识的前缀照常当关键词**：`foo:bar`、`https://example.com/x` 都按普通文本检索，不会报错。
- **写错的范围不会退化成全站搜索**：缺值（`site:`）、未闭合引号、不支持的取值（`type:pdf`）返回 400 并指出字段；q 里的筛选与同名显式参数互相冲突时（q 写 `site:a`、参数给 `site=b`）结果为空，而不是忽略其中一个。

## 匹配策略与按页分组

`match` 决定多个关键词都找不全时怎么办：

| 取值 | 行为 | 适合 |
|---|---|---|
| `last`（默认） | 优先全部命中，不够时从最后一个词开始逐个放宽 | 一般查询 |
| `all` | 每个词都必须出现 | 精确核对一组术语 |
| `frequency` | 先放宽最常见的词，保留少见词 | 查询里混有“的”“如何”这类高频词 |

`group=page` 在检索时按页面去重：同一页的多个标题段只占一条结果，分页和计数都按页面算。想快速找到“哪几页讲了这件事”时打开它；想定位到页内具体段落时保持默认的 `none`。

## 语义与混合模式

实例配置了 embedding 服务时，可以按意思而不只按字面检索：

| `mode` | 行为 |
|---|---|
| `keyword`（门户 / REST 默认） | 只做关键词检索 |
| `semantic` | 只按语义相似度排序 |
| `hybrid`（MCP / CLI 默认） | 关键词与语义混合，`ratio` 为语义权重，0–1，默认 0.5 |

`ratio` 只在 `hybrid` 下有效；显式给 0 等于纯关键词排序，给 1 等于纯语义排序。

语义检索不可用时，sitehub 不报错，而是在同一个成功快照内改用关键词完成整个查询（含分面），并在响应里说明：`mode_used` 是实际使用的模式，`degraded_reason` 是原因。

| `degraded_reason` | 含义 | 怎么办 |
|---|---|---|
| `embedder_not_configured` | 实例没有配置 embedding | 用关键词即可；需要语义检索时联系部署负责人 |
| `embedder_unavailable` | embedding 服务暂时不可用 | 结果仍可用；稍后重试语义模式 |
| `semantic_rate_limited` | 实例的语义查询并发或令牌额度已满 | 稍后重试，或显式使用 keyword |
| `semantic_cooling_down` | 前次失败后的 30 秒冷却期 | 等待冷却结束后再试 |
| `vectors_incomplete` | 所选范围有内容还没生成完整向量 | 结果按关键词排序；运维可查看 `/api/v1/search/stats` 的覆盖情况 |
| `embedding_timeout` | 查询向量生成超时 | 稍后重试，或改用关键词 |

REST 不传 `mode` 的普通关键词请求不会带这两个字段。MCP / CLI 缺省使用 hybrid 0.5，未配置 embedding 时仍按关键词返回并标明 `embedder_not_configured`；显式 keyword 不请求语义模式。读结果时以 `mode_used` 为准。

发布时缺失的空向量会在 provider 恢复后由后台逐页自动补齐，完整前 stats 仍为 incomplete；不会重新嵌入已有向量文档。临时失败有退避与次数上限；明确失败、取消或未知受理的任务锁定，放弃日志含站点与代次。此时由负责人核查后显式 reindex。整个成功快照内，主查询与所有分面始终使用同一模式。

### 相关文档

已经找到一页、想看“还有哪些页讲类似的事”时，用相关文档：`GET /api/v1/sites/{site}/related?path=<页面路径>`，CLI 为 `sitehub related <site> <path>`，MCP 为 `related_docs`。

- `path` 是搜索命中里的页面路径（如 `/guide/publish/`），不是完整 URL。
- 候选默认来自同一站点；用 `site`、`tag`、`type`、`kind`、`section` 可以扩到其它公开范围。
- 结果不包含源页面本身。语义不可用时按源页面的标题与层级做关键词检索，同样通过 `mode_used` / `degraded_reason` 报告。

## 使用公开搜索 API

终端窗口

```


curl --get https://docs.example.internal/api/v1/search \

  --data-urlencode 'q=tag:lifeops "release guide" -draft in:title' \

  --data-urlencode 'type=starlight' \

  --data-urlencode 'match=all' \

  --data-urlencode 'group=page' \

  --data-urlencode 'limit=20'
```

| 参数 | 说明 |
|---|---|
| `q` | 必填查询，最长 512 字符，可含上文的结构化语法 |
| `site`、`tag` | 可重复；分别按站点名和项目标签限定范围 |
| `type` | 可重复：`starlight`、`storybook`、`openapi`、`html`、`markdown` |
| `kind` | 可重复：`page`、`heading`、`component`、`operation` |
| `section` | 单个完整分区路径，例如 `/storybook/` |
| `match` | `all`、`last`、`frequency`；默认 `last` |
| `group` | `none` 或 `page`；默认 `none` |
| `mode` | `keyword`、`hybrid`、`semantic`；默认 `keyword` |
| `ratio` | 仅 `hybrid`，0–1，默认 0.5 |
| `limit` | 1–100，默认 20 |
| `offset` | 0–1000，默认 0 |

响应包含 `hits`、`estimated_total`、分页参数与 `facets`。每条结果有稳定逻辑 ID、站点与分区信息、`release_id`、页面 URL、标题层级、摘要和 `markdown_url`。`estimated_total` 是估计命中数；`GET /api/v1/search/stats` 提供成功内容的精确文档统计，不是当前查询的精确命中总数。

分面按“析取”计算：每个分面的计数受其它字段筛选影响，但不受自身字段影响，所以选中一个站点后仍能看到其它站点各有多少命中。搜索与分面基于同一个成功内容快照，不能因为上传了一个新 release 就假定新内容已经出现。

## 没结果与服务不可用

- **200 且空命中**：先检查范围、类型、站点是否已有成功内容；未知标签可合法得到空结果。`section:` 写成了页面目录也会得到空结果，见上文。
- **400 `validation_failed`** ：响应的 `errors[].field` 指出哪一项不合法；按提示修正查询、枚举或分页，不要通过删除所有范围来掩盖错误。
- **503 `search_unavailable`** ：检索服务暂不可用，不等于静态站点不可访问。可先读站点 `/llms.txt` 与单页 Markdown。语义 provider 故障不会走到这里，而是降级为关键词。
- **新内容暂未出现**：检查 release 的处理状态；失败或处理中会继续使用成功来源，原理见 [搜索与索引代次](https://mudssky.github.io/design/search/)。

MCP 可用时使用 `search_docs` 后接 `read_page`，避免把摘要当成完整答案。未启用搜索的实例没有 `search_docs`，但内容目录与读取工具仍可使用。命令行用法见 [CLI](https://mudssky.github.io/guide/cli/#%E6%9F%A5%E8%AF%A2%E6%96%87%E6%A1%A3)，交给 Agent 的提示词见 [For Agents](https://mudssky.github.io/guide/agents/#%E5%A4%8D%E5%88%B6%E7%BB%99-agent)。

## 依据

- `api/openapi.yaml`：SearchDocuments、SearchResults、SearchHit、SearchStats、RelatedDocuments 契约与 `mode_used` / `degraded_reason` 枚举。
- `.trellis/spec/backend/search-guidelines.md`、`agent-guidelines.md`：成功快照、结构化语法、筛选、分面、语义降级与 MCP 参数。
- `README.md` 的“结构化搜索与项目范围”“可选混合语义搜索与相关文档”；`internal/search/`、`internal/agent/search.go`：当前实现。
- 语法表中的行为（前缀匹配、冲突为空、400 字段）已在测试实例上逐条实测。
