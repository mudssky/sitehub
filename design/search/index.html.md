<!-- source: sitehub release  -->

# 聚合搜索与索引代次

这一章回答：一个 Meilisearch 索引如何容纳所有站点，并在新版本失败或中断时完整保留旧搜索结果？结果、分面与统计如何保持同一个版本视图？公开身份切换规则统一见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)。 上一章[索引构建](https://mudssky.github.io/design/indexing/)解释数据怎样写入；本章转向查询如何只读取已公开的完整代次。

## 逻辑 ID 不等于远端主键

所有文档进入单个 `documents` 索引，但不会用稳定 ID 直接覆盖旧版本。

| 身份 | 构成 | 稳定性与用途 |
|---|---|---|
| `logicalId` | site、section、path、anchor 的长度编码 SHA-1 | 不含 release；对外 Hit.ID 使用它 |
| `generationKey` | site、release、Version 的长度编码 SHA-256 | 选择具体处理成功代次 |
| 物理 `id` | 上述三元组加 logicalId 的长度编码 SHA-256 | 同一页面的新旧记录可同时存在 |
| 完整 marker | 特定 generation 的 documentCount | 证明这一代次全部写入，含显式零文档 |

| 同一个逻辑页面 L | 物理记录 | 是否可直接公开 |
|---|---|---|
| release A，Version a1 | hash(site, A, a1, L) | 若为公开成功身份则参与查询 |
| A reindex，Version a2 | hash(site, A, a2, L) | 候选写完仍不能直接参与 |
| release B，Version b1 | hash(site, B, b1, L) | 必须由公开成功快照选择 |

Version 是每轮生成的随机 nonce，不是 release UUID 或正文摘要。同 UUID 重处理也不会先覆盖旧正文。因此第二批写入失败时，第一批新文档不会挤掉原来的完整成功代次。

## 索引写入时序

| 顺序 | SQLite / 本地 | Meilisearch | 安全意义 |
|---|---|---|---|
| 1 | 登记本次 submission 意图 | 尚未发送 | 发送后丢响应仍有恢复证据 |
| 2 | — | Add 一批文档 | 每批最多 1000 条或 16 MiB |
| 3 | 保存 task UID | 返回受理 UID | 受理不等于执行成功 |
| 4 | 保留待完成状态 | 等待同 UID 任务 succeeded | 拒绝失败、取消或身份不符 |
| 5 | 循环直到所有正文完成 | 写完整 marker | 不以部分批次冒充完整 |
| 6 | 登记 indexed | 候选仍隔离 | Processor 成功不等于公开 |
| 7 | 由 release 完成公开身份切换 | 按快照可选新 key | 规则见流水线章节 |
| 8 | 核对 retained、candidate、writer、query lease | 删除具体旧 key | 不按 releaseId 或 NOT IN 批量猜删 |

远端受理状态不明或 task 历史缺失时，不能假定没有写入。系统保留 uncertain 墓碑并反复清理具体目标，以应对晚到写入。旧具体代次清理延期不应让健康查询永久不可用。

## 查询捕获一次成功快照

REST 与 MCP 使用同一个 `search.Service`。每次请求在一个 SQLite ReadTx 中取得所有站点的公开内容指针、成功 Version、metadata 和 indexed 身份，并登记内存 lease。主查询、分面和 stats 都在这份视图下完成，不各自重新选择 current。

所有远端查询固定过滤 `recordType=document` 和快照里的成功 generationKey。内部 marker、候选与无代次的旧记录不可见；返回后还会核对站点 origin、分区、类型和身份。lease 保护在途请求，避免旧代次在请求中途被退休。无公开站点或成功零文档时也要检查依赖，不能用空数组掩盖故障。

## 当前查询能力

当前实现已经支持结构化语法和 tag 硬范围，不再只有关键词：

| 选择 | 含义 |
|---|---|
| `site:demo`、`tag:frontend`、`type:starlight`、`kind:page` | 查询内筛选；同字段多选 OR、字段间 AND |
| `section:/guide/` | 查询语法的分区前缀；显式 section 参数仍是精确分区 |
| `"发布流程"`、`-旧版`、`in:title` | 短语、排除词、只搜索标题与标题层级 |
| `match=all/last/frequency` | 选择 matchingStrategy；缺省保持 last |
| `group=page` | 查询期按 MarkdownURL distinct，主查询与分面一致 |

q 必需，1–512 个 Unicode 字符；site/tag 每类最多 100 项，type 最多 5 项、kind 最多 4 项。limit 为 1–100（默认 20），offset 为 0–1000。语法与显式同字段筛选取交集，空交集是真实零，不能退化成无限制；未知前缀按文本处理，未闭合引号或无效已知值返回安全 400。tag 从同一 SQLite 成功快照关联当前站点登记标签，不是由远端旧记录决定。

## 析取分面例子

假设关键词相同，A 有 8 条 page、2 条 heading，B 有 3 条 page。选择 `site=A`、`kind=page` 后：

| 输出 | 应看到什么 | 为什么 |
|---|---|---|
| hits | A 的 page | 所有筛选共同生效 |
| site 分面 | A=8，B=3 | 移除自己的 site 筛选，保留 kind=page |
| kind 分面 | page=8，heading=2 | 移除自己的 kind 筛选，保留 site=A |

这是说明计数规则的示例，不是线上数据。site 分面仍受 tag 硬范围约束。站点超过分面上限时按最多 64 个站点的互斥块查询再合并，不直接截成前 64 站。

搜索响应的 `estimated_total` 是估计数。精确总数使用 `/api/v1/search/stats`：空查询、无 hits，按站点和分区计算并对照成功 manifest，不能用 index stats 或分页命中数代替。

## 片段、空正文与公开地址

摘要约 40 词，不返回原长正文；每请求随机高亮分隔符，先转义 HTML，再仅把受控分隔符转成 `<mark>`。合法空正文可以不携带 formatted.content，按空摘要处理，不会因一条空正文命中把整页误报为 503。字段存在却不是字符串仍属于上游响应错误。

结果通过身份校验后才投影到站点主域名；页面 Markdown 用 `/guide.md`，根页保持 `/index.html.md`。普通 `.md` 碰撞时保留旧目录页地址，持久索引本身不重写。

## 错误与降级矩阵

| 条件 | REST / MCP | 服务整体 |
|---|---|---|
| 非法查询、类型或越界参数 | 400 validation\_failed / 安全 IsError | 不影响托管 |
| 未启用搜索 | 503 search\_unavailable；不注册 search\_docs | readyz search=disabled |
| Meili 不可用、marker 缺失、统计或身份不符 | 503 search\_unavailable / 安全不可用结果 | readyz 200 degraded（关键依赖正常时） |
| 合法空正文 | 空摘要的正常命中 | 不是依赖故障 |
| 无站点或零文档且依赖健康 | 真实空命中与精确零统计 | 正常 |
| 候选输入损坏 | 不公开候选，保留旧成功 | 安全内容错误 |

后台发现公开 marker 缺失时，从原成功 nonce 回填，不生成新内容代次；Meili 故障不阻止 HTTP 启动。静态托管照常，已启用搜索的处理链则记临时失败并按当前版本恢复。

## 常见误解

- **误解：发布先按站点删旧文档。** → 实际新旧物理代次共存，退休只删明确旧 key。
- **误解：同 UUID 的 reindex 可以直接覆盖。** → 实际 Version 不同，需要独立物理身份。
- **误解：estimated\_total 是精确统计。** → 实际精确总数由 stats 与 manifest 交叉验证。
- **误解：当前还不支持 tag 或查询语法。** → 实际这些能力已合并，应按当前查询合同使用。
- **误解：空正文命中必然是损坏响应。** → 实际省略正文是合法情况；类型错误才拒绝。

## 依据

- `.trellis/spec/backend/search-guidelines.md`：物理身份、提交协议、lease、分面、统计和当前语法。
- `internal/search/syntax.go`、`query.go`、`filter.go`、`group.go`：结构化解析与查询选择。
- `internal/search/meili_search.go`、`meili_decode.go`：摘要字段与响应验证。
- `internal/search/empty_content_integration_test.go`：合法空正文回归覆盖。
- `api/openapi.yaml`：REST 搜索参数及错误契约。
