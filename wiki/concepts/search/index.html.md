<!-- source: sitehub release  -->

# 搜索代次与语义查询

## 索引属于内容流水线

搜索 Service 实现 release.Processor，在内容处理器之后运行。`Process` 读取 Job 的候选 IndexInput，使用候选 manifest.version 建立 Generation，只写本 nonce 的索引；公开晋升仍由发布完成事务决定。预览 Job 直接跳过聚合索引，不依赖 Meilisearch 可用。

`indexInput` 获取代次写保护，恢复未决向量写入，然后在条数（`MaxBatchRecords` 1000）和字节（`MaxBatchBytes` 16 MiB）预算内分批写入文档。最后写 generation marker 并标记 indexed。marker 只有在整个代次向量完整、设置身份未变化时才带 embedding fingerprint。远端 task 的接受与完成必须持久追踪；终态向量失败可以改用关键词重提，不确定受理不能直接当作失败吞掉。

代次状态与远端任务见[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)。后台修复、退休与清理由 `runtime.go`、`generation_store.go` 等维护；新增重试逻辑要保留 retired 墓碑与查询租约保护。

## 一次查询的边界

HTTP `internal/httpapi/search.go` 将契约参数映射为 SearchQuery；MCP 直接复用服务。核心 `Search`：

1. prepareQuery 校验并合并结构化语法。
2. acquireSuccesses 在一个 ReadTx 内捕获公开成功代次并取得租约。
3. checkQueryGenerations 检查远端健康及代次完整性，再由 selectTagSuccesses 应用 tag 范围。
4. BuildSearchPlan 构造主查询和析取分面，executeSearchPlan 在同一代次范围执行 MultiSearch。
5. aggregateSearch 校验结果身份、计数和片段，preparePublicHits 准备公开 Markdown 地址，最后 projectURLs 投影规范域名。

即使成功快照为空也检查远端健康，不能将依赖故障报告为精确的零。aggregateSearch 一旦发现响应与计划、成功快照不一致（计数、分面键、代次归属），会 signalRepair 唤醒后台并以 `invalid_response` 依赖故障失败，绝不悄悄丢弃可疑命中。

```


sequenceDiagram

    participant C as 调用方 HTTP 与 MCP

    participant S as Search Service

    participant D as SQLite

    participant M as Meilisearch

    C->>S: Search SearchQuery

    S->>S: prepareQuery 校验与语法解析

    S->>D: ReadTx 读取公开成功快照并登记 lease

    S->>M: Health 加 CheckGenerations

    M-->>S: 健康与每代次完成标记

    S->>D: selectTagSuccesses 按 tag 收窄快照

    S->>M: semanticDecision 用 CheckEmbeddings 核对 fingerprint 预算 5 秒

    alt 语义可用且通过成本准入

        S->>M: MultiSearch 整份计划按 hybrid 或 semantic 执行

    else 未配置 不完整 超时 限流或失败

        S->>S: setPlanMode 清空全部子查询的模式

        S->>M: MultiSearch 关键词重跑整份计划

    end

    S->>S: aggregateSearch 一致性校验与片段转义

    S->>S: preparePublicHits 加 projectURLs

    S-->>C: SearchResult 附 mode_used 与 degraded_reason

    S->>D: 释放全部代次 lease
```

图：一次 Search 的租约-计划-降级时序——快照与 lease 同源，语义决策与整份计划降级都发生在同一租约内。

`Stats` 用无 hits 的每站 section 分面查询求精确计数：aggregateStats 将每个分面值与成功 manifest 的分区期望逐项对账，任何缺失、重复或溢出都返回 ErrUnavailable 并 signalRepair，不伪造统计。随后 embeddingStats 在 5 秒预算内用 CheckEmbeddings 逐代次核对 fingerprint，按站点与总量给出 ready、incomplete 或 unavailable 的向量覆盖。

SearchQuery 同字段多选为 OR，不同字段为 AND；支持 sites、tags、types、kinds、section，以及 match、group、mode、ratio 和分页。q 按 Unicode 字符校验，limit 为 1–100，offset 为 0–1000。语法白名单包括 site、tag、type、kind、section、in:title；未知前缀保留为文本，不把用户输入直接当 Meili filter。

分面使用独立查询实现析取语义：BuildSearchPlan 为主查询保留全部用户筛选，并为 sectionType、kind 及按 64 站点分块的 site 分面各自生成移除对应字段的 NoHits 查询，例如选定站点后仍能看到其他可用站点计数。片段由 `snippet.go` 的 SafeSnippet 生成：每请求 256 位随机高亮分隔符，先整体 HTML 转义再替换成对且不嵌套的受控标记；前端只应消费约定标记，不能直接信任远端 HTML。HTTP 响应层还强制 bundled 命中与 release 命中互斥：带 `bundled_version` 的命中不得有 release\_id，其余命中必须能解析为 UUID。

## 语义是整份计划的选择

keyword、hybrid、semantic 共用搜索计划。`semanticDecision` 核对 embedder 配置、当前 fingerprint 和每个成功代次的向量覆盖，并产生固定降级原因：未配置返回 `embedder_not_configured`，索引不支持语义或指纹不可用返回 `embedder_unavailable`，任一代次 marker fingerprint 不匹配返回 `vectors_incomplete`。semantic 的 ratio 固定为 1；hybrid 默认 0.5（`DefaultSemanticRatio`），显式 ratio 只能用于 hybrid。

`executeSearchPlan` 在同一租约中整体切换主查询与分面：setPlanMode 把 mode 与 ratio 写入计划中每一条子查询，语义请求预算为 5 秒（`semanticRequestBudget`），并先经查询成本准入。超时返回 `embedding_timeout`；其余语义失败以关键词重跑整份计划并在 `degraded_reason` 保留原因，取消请求直接返回取消。Meilisearch 本身不可用时仍报搜索不可用，不能保证关键词兜底。

成本准入由全部公开查询共享的 `semanticQueryGuard` 实现：令牌桶容量 64、每秒补充 2，并发上限 4，一次语义计划按子查询数扣费（hybrid 严格比例 0&lt;r&lt;1 因可能触发探测再加 1）；冷却中拒绝 `semantic_cooling_down`，配额不足拒绝 `semantic_rate_limited`，两种拒绝都把请求降级为关键词而不排队等待。批处理失败还会开启 30 秒熔断冷却，且在途旧请求不能延长新周期。

`Related` 在同一成功快照与租约中定位源文档、校验候选代次和结果；候选范围默认本站，源即使不在筛选范围也必须把其所在代次加入向量完整性检查。语义路径调用 Similar（服务端物理 ID 加受快照约束的过滤器，排除同 id 与同 markdownUrl 记录），失败按同一规则降级为 relatedKeyword 关键词重跑。公开结果沿用命中校验与地址投影。

## bundled 镜像作为搜索来源

随镜像交付的文档站点固定名为 `sitehub-dev`（`hosting.BundledDocsSite`），通过 `WithBundledDocs` 注入只读镜像能力，不联网、不启动任务。`search_generations` 的 `source_kind` 取 `release` 或 `bundled`（migration 00017）；单行表 `search_bundled_state`（id=1）保存 fingerprint、candidate\_key、success\_key 与 keyword\_only，是把镜像索引纳入同一生命周期里的状态机：

- `ensureBundled` 先按镜像 fingerprint 准备状态行；已有 success\_key 时走 `repairBundledSuccess` 重证远端 marker，需要时回填。
- 无 success 时创建候选 Generation（版本为随机 UUID），候选行与保护指针在同一事务出现，退休扫描没有保护空窗；`retirementCandidates` 同时保护 candidate\_key 与 success\_key。
- 索引完整后 `PromoteBundledSearch` 用单条受保护 UPDATE 把 candidate\_key 升为 success\_key，条件包括行已 indexed 且 source\_kind 为 bundled。
- 候选遇到未受理（TaskUid 为空）或取消终态的任务时，`abandonBundledCandidate` 保留退休墓碑并置 keyword\_only=true：下一候选只写关键词，绝不重复未知受理的收费正文。

读取侧 `bundledSuccess` 与正式站点选择处于同一 ReadTx（由 appendBundledSuccess 追加），要求 fingerprint 与当前镜像一致且 success\_key 已晋升；若数据库已登记同名站点，则仅在该站点无 current release 且公开时采用登记的标题与 tags，否则整体排除。bundled 命中的 origin 是 `bundledURL`——`TrimRight(PublicURL, "/") + "/s/sitehub-dev/"`，projectURLs 用它替换 scheme/host，命中携带 `bundled_version` 而非 release\_id，preparePublicHits 跳过其 Markdown 规范化。`BundledStatus` 只报告本地 pending、indexing、ready、failed，不访问远端。reconcileBundled 在主协调循环内运行，局部失败按 1 分钟退避并把状态置为 failed，不阻断正式来源修复。

## 后台协调与修复

`Run` 是唯一的串行协调循环：初始化故障不阻止 HTTP 启动，每轮失败记录固定原因并把延迟从 100ms 有界翻倍到 30s，成功后回落到 `scanEvery`（默认 5s）；失败轮次禁用 wake 唤醒，避免写入释放绕过退避。每轮 `reconcile` 固定顺序执行：

1. 未就绪时 EnsureSettings（创建索引、校验主键、应用设置，stage `index_settings`）。
2. Health（stage `index_health`）。
3. 可选语义索引 EnsureEmbedding（5 秒预算）；失败只记 `error_kind`/`error_reason` 警告并延迟，不使关键词 readiness 失效。
4. 置 ready 后先 reconcileBundled，再 repairPublicGenerations（stage `generation_repair`）。
5. 仅当本轮 embedding 初始化成功时执行 repairPublicEmbeddings，避免第二条路径重复证明或提交同一代次。
6. 首轮恢复 resumeCurrentSearchFailures：把 current 发布中 transient 索引失败重新提交处理。
7. retirementCandidates 在 mu 与一个写事务内核对内容保护、bundled 指针、writers 与 leases，退休失去保护的代次；cleanGeneration 逐个排空意图后远端删除并清除相关缓存。

repairPublicGenerations 经 ReadTx 读取各站当前成功快照；无法读取输入的站点走 requestLegacyRepair（认领 search\_repair\_requests 并请求重新处理），CheckGenerations 失败时 checkOrInitializeGenerations 先 EnsureSettings 再重证。backfillSource 在处理器已持有写保护时跳过，完成时记录 site、generation、result、duration\_ms 等固定属性；读取冲突用 sourceSuperseded 区分过期快照（静默放弃）与真实损坏。

向量补齐是独立提交路径（`embedding_repair.go`）：repairPublicEmbeddings 在成功租约内跳过有不确定写入或待处理候选的站点，避免为新旧代次各付一次嵌入费用。每个代次的状态绑定 embedder 版本：页面证明用 readEmbeddingRepairPage 按 `RetrieveVectors` 读取，只把确认为空向量的正文交给补齐；提交前同一事务 MarkSearchGenerationUncertain 并登记 search\_task，AddDocuments 确定未发出时用 DiscardUnsentSearchTask 撤销意图，受理后即使请求取消也以 WithoutCancel 上下文持久化 UID。远端历史缺失转为只读重证模式（provingMissing），不再重提该 UID 的收费正文；终态失败、不确定受理或重试达 `embeddingRepairAttempts`（8 次）上限则放弃，退避从 1 分钟翻倍到 1 小时封顶，全程记录 started/succeeded/abandoned 及 duration\_ms。

## 错误分类与诊断

`failure.go` 的 failureError 只携带固定 kind、reason 与 stage，公开错误统一表现为 ErrUnavailable；withFailureStage 只保留首个 stage。failureDetails 把终态任务分类为 task\_failed/task\_canceled/task\_missing，超时为 timeout，其余为 unavailable。Meili 适配器的 meiliError/meiliSDKFailure 把 SDK 错误收敛为固定诊断（authentication、invalid\_index、timeout、invalid\_response、upstream\_unavailable），原始 URL、响应与 SDK 消息不外泄。日志字段由 FailureLogAttrs（error\_kind、error\_reason、stage）与 QueryLogAttrs（search\_operation、requested\_mode、mode\_used、degraded\_reason）提供，均来自固定枚举。

`AdminStatus` 提供不访问远端的搜索运行态：Ready 布尔与 Embedder 状态（disabled、deferred、initializing、ready、failed）。Meili 适配器直接读内存快照；其余实现按 SemanticIndex 指纹判 ready。诊断文本经 safeAdminEmbeddingIssue 白名单过滤——只有 `bad uri: Rejected URI` 等固定原因可透出，其余映射为 provider unreachable、provider authentication failed、provider rate limited、embedding probe timed out 或 embedder failure。HTTP `GetAdminStatus` 在其上补充 pending search\_tasks 计数，并用 5 秒预算调用 Stats 暴露文档统计与向量覆盖，Stats 失败时搜索状态回落为 unavailable 而不是伪造零。

## 修改与验证

加参数联动 OpenAPI、HTTP 映射、SearchQuery/prepareQuery/BuildSearchPlan、CLI query scope、MCP 参数和前端 URL 状态；不要只在 API 添加字段。改排序或分面重点看 `service_query.go`、`filter.go`、`group.go`；改语义看 `semantic_query.go`、`meili_semantic*.go` 和 `semantic_guard.go`；改后台与补齐看 `runtime.go`、`embedding_repair.go`、`bundled.go`。bundled 状态查询在 `internal/store/queries/search.sql`，迁移在 `internal/store/migrations/`。

单元测试包括 `service_query_test.go`（空快照健康检查、聚合一致性、租约无泄漏）、`processor_semantic_test.go`（终态失败才关键词重提、可选 embedding 失败保持 readiness）、`semantic_*_test.go`（决策、准入与降级）与 `runtime_test.go`、`bundled_test.go`、`embedding_repair_test.go`。真实 Meili 测试使用 integration build tag（`integration_fixture_test.go` 提供共享夹具）：需要可丢弃实例及 SITEHUB\_TEST\_MEILI\_URL（可选 SITEHUB\_TEST\_MEILI\_KEY），语义 stub 还要求 Meili 能访问测试进程并按 SITEHUB\_TEST\_EMBEDDER\_HOST 放行网络。完整门禁入口见[前端与质量](https://mudssky.github.io/sitehub/wiki/development/frontend-quality/)。

关联：[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/)、[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)、[运行时](https://mudssky.github.io/sitehub/wiki/architecture/runtime/)、[CLI/MCP](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)、[配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/)。


## Backlinks

- [运行时组装与 HTTP 边界](/sitehub/wiki/architecture/runtime/)
- [SQLite 状态与文件代次](/sitehub/wiki/architecture/storage/)
- [概念](/sitehub/wiki/concepts/)
- [内容适配与公开读取](/sitehub/wiki/concepts/content/)
- [前端扩展与质量门禁](/sitehub/wiki/development/frontend-quality/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
