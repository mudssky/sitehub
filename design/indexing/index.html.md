<!-- source: sitehub release  -->

# 搜索索引是怎么建出来的

这一章回答：[内容适配器](https://mudssky.github.io/design/adapters/)产出的 Document，怎样经过后台处理变成能查到的记录？为什么上传成功或 Meili 写入成功，都不等于公开搜索已经切到新内容？本章讲写入与建索引；查询快照、分面和降级继续见[聚合搜索与索引代次](https://mudssky.github.io/design/search/)。

## 先分清同步请求和后台工作

| 阶段 | 执行位置 | 完成代表什么 |
|---|---|---|
| 上传、安全解包、完整产物组装、清单校验与 release 提交 | HTTP 请求内 | 新 release 已持久化，不代表正文或索引就绪 |
| 激活 current、登记处理请求 | HTTP 请求内事务 | 原产物切换并请求后台处理；已有成功内容可先恢复 |
| 适配器提取、生成 Markdown/外壳/JSONL | release 后台 worker | 只安装本轮候选，不公开候选正文 |
| 读取候选、写入正文和完整 marker | 同一 worker 的 search 处理器 | 物理搜索代次 indexed，但仍须 Finish |
| 候选复核与整链成功晋升 | 同一 worker 的 Finish | 成功正文身份、统计和公开指针按合同提交 |
| 搜索设置、成功内容回填、补向量和退休 | 独立搜索协调循环 | 修复与清理，不把候选提前公开 |

服务端缺省按 **content → search** 串行调用处理器；未启用搜索时不注册 search 处理器。CLI 等待处理完成是客户端行为，不会把后台工作变成上传请求内的同步索引。晋升与失败矩阵统一见[发布流水线](https://mudssky.github.io/design/pipeline/#promotion)。

## 从上传到可查询

查看 Mermaid 源码

```mermaid
sequenceDiagram
  participant Client as 发布端
  participant Release as 发布服务
  participant Query as 查询服务
  participant DB as SQLite
  participant Worker as 后台 worker
  participant Meili as Meilisearch
  Client->>Release: 上传产物
  Release->>DB: 提交 release 与处理请求
  Release-->>Client: 返回上传结果
  Worker->>DB: 认领 pending 与整数 generation
  Worker->>Worker: 提取并安装内容候选
  Worker->>DB: 登记物理代次与写入意图
  Worker->>Meili: 分批提交 Document 记录
  Meili-->>Worker: 任务成功
  Worker->>Meili: 写完整 marker
  Meili-->>Worker: marker 任务成功
  Worker->>DB: 物理代次标为 indexed
  Worker->>Worker: 复核候选
  Worker->>DB: Finish 提交成功身份与指针
  Query->>DB: 读取成功快照
  Query->>Meili: 按成功 generationKey 过滤
```

最后两步表示服务端查询路径，不是浏览器直接连接 SQLite 或 Meilisearch。查询还受站点可读权限约束。

1. worker 认领 pending，取得处理请求的整数 `generation`，使用对应候选目录。
2. content 遍历本 release 的分区与文件，生成 `pages/`、`documents.jsonl`、llms、Markdown 外壳及 `manifest.json`。每次生成都有新的 UUID **Version**，同一个 release 重处理也不会复用旧 Version。
3. search 预开本候选的 manifest 与 JSONL，验证输入后逐行转换 Record，为写入登记代次与任务意图，等待每批任务明确成功。
4. 所有正文写完后写 `recordType=generation` 的完整 marker（含 documentCount），成功后将该物理代次标为 indexed。marker 不会出现在公开搜索结果里。
5. worker 复核候选，Finish 决定能否晋升；过时处理请求不晋升，而是回到 pending。只有正式、已激活且仍为 current 的 release 才能推进站点公开内容指针。
6. 查询从 SQLite 的成功快照取得 release 与成功 Version，要求对应物理代次 indexed 且身份、计数一致，再向 Meili 发带硬范围的查询。

任务批次最多 **1000 条或 16 MiB**，包含实际写入控制字段的预算还会进一步分批。持久化意图、UID 等待及退休协议细节保留在[搜索章节](https://mudssky.github.io/design/search/)，这里不再复制整套写入协议。

## Document 到索引记录

这是字段转换，不是重新定义[Document 模型](https://mudssky.github.io/design/model/)。一条 Document 对应一条正文 Record，**没有固定长度、token 或滑动窗口切块机制**；页面与 heading 的粒度由适配器决定。

| 内容输入 / 生成身份 | Meilisearch Record | 处理方式 |
|---|---|---|
| Document `id` | `logicalId` | 保留稳定逻辑身份 |
| site + release + Version + logicalId | `id` | 长度编码后 SHA-256，物理主键 |
| site + release + Version | `generationKey` | 长度编码后 SHA-256，整代过滤键 |
| 本轮身份 | `site`, `releaseId`, `version` | 来自已验证代次 |
| 分区、类型、kind、路径 | `section`, `sectionType`, `kind`, `path` | 对应复制 |
| `url`, `markdown_url` | `url`, `markdownUrl` | 保留人读与 Agent 读取的区别 |
| `title`, `content` | `title`, `content` | 保留正文与标题 |
| 站点标题 | `siteTitle`, `hierarchy_lvl0` | lvl0 固定为站点标题 |
| Document hierarchy 前三项 | `hierarchy_lvl1`–`hierarchy_lvl3` | 超出的层级不再增加索引字段 |
| `summary`, `content_hash`, `anchor` | 无独立对应字段 | NewRecord 不复制；锚点仍可体现在 URL 与逻辑身份中 |
| 正文记录类型 | `recordType=document` | 与完整 marker 区分 |

搜索字段为 title、hierarchy\_lvl1–3、content；站点标题放在 lvl0 不意味着它也被配置成正文 searchable 字段。`document_template` 的字节限制也不是切块器，它约束向量输入文本，不把一个 Record 拆成多个 Record。

## 单索引，不是蓝绿切索引

普通服务共用默认名为 `documents` 的单个 Meilisearch 索引，不为每个站点、release 或处理请求创建独立索引。新旧物理代次可以同时存在；公开查询始终附加：

```


recordType = "document" AND generationKey IN [成功快照中的物理代次键]
```

这里必须区分两个名称相似的身份：

- **处理 generation**：release 内的递增整数，用于识别最新处理请求、命名候选并拒绝过时结果。
- **物理代次 generationKey**：site、release ID 与成功生成 Version 的哈希，用于 Meili 记录隔离；不是上面的整数，也不是 release ID。

\*\*公开晋升的权威在 SQLite Finish 事务，不是 Meili swap-index。\*\*事务核对最新处理 generation，保存成功生成身份、状态与元数据，并在 release 仍是已激活 current 时推进 `sites.content_release_id`；候选目录按安装协议同步晋升且具备失败恢复。事务没有声称把 Meili 与文件系统变成跨系统 ACID：依赖先写完候选和完整索引，再提交公开身份，失败保持旧成功入口。查询快照与 lease 的详细保护见[查询侧设计](https://mudssky.github.io/design/search/)。

## 向量写入：Meili 计算，sitehub 决策

可选 `search.embedder` 配置使用 **Meilisearch REST embedder** 调用 OpenAI 兼容服务，sitehub 不在 Go 里计算或返回向量。配置的 model、dimensions、`document_template` 与 `max_bytes` 决定文档语义输入；默认模板使用标题、前三层文档 hierarchy 与正文，仅标题与正文均为空时用 path，历史 marker 用固定非空短语。默认 max\_bytes 为 2000，这是模板输入约束，不是把长正文变成多个 chunk。

### 新代次探测和 KeywordOnly 熔断

新的非空、未重放代次在首次自动嵌入批次前做一次有界探测，经 Meili 确认 provider 可用。探测失败时本代次走 `KeywordOnly`，避免先提交一批昂贵且长时间等待的自动嵌入任务。

写入时每个实际批次检查安装语义身份和健康状态。一旦不能继续保证向量完整，后续批次保持关键词路径；明确的 embedding 任务失败可安全地以 KeywordOnly 重提该批。但**本地等待超时不是远端 failed**：已受理 UID 必须继续等待或恢复，不确定受理、取消与未知终态不能被当成关键词成功并盖完整 marker。重放有写入历史的同物理代次先排空旧任务，避免重复收费嵌入。

普通内容 marker 禁止自动 embedding；只有全部正文向量任务成功、安装身份仍一致时才带 `embeddingFingerprint`。关键词回退仍可写完整普通 marker、完成内容晋升，但不带向量完整指纹。指纹涵盖 model、dimensions、模板和 max\_bytes，**不含 URL 或凭据**；更换 endpoint 不自动改变语义身份，背后模型语义改变则必须同步改 model 配置。

### 历史回填与后台补向量是两件事

搜索协调循环先初始化设置与 embedding；设置成功本身不证明历史记录已有兼容向量。历史 marker 回填只覆盖设置前捕获且期间未改写的代次，分页证明正文身份、计数及实际向量后，才补 marker 指纹，不靠一句“PATCH 成功”给所有历史数据盖章。

初始化完成后，后台还会在公开成功 lease 下检查缺向量代次；站点存在新候选时优先候选，避免同时为新旧版本付费。它有界分页证明已有向量，只从受保护的成功 JSONL 取缺失向量对应的正文补齐；完成整代证明与任务后才更新同代 marker 指纹，**不切 release、Version 或关键词 indexed 状态**。缺历史任务时先只读重证，不盲目重提可能已收费的正文。不兼容或被安全锁定的代次仍可显式 reindex 恢复，不能承诺所有故障都自动补齐。

查询侧如何判断向量完整、如何整体回退关键词，见[聚合搜索](https://mudssky.github.io/design/search/)及[搜索用法](https://mudssky.github.io/guide/search/)，这里不复写降级矩阵。

## 什么会触发处理

| 入口 | 后台行为 |
|---|---|
| 默认上传激活、手动 activate、rollback | 登记处理请求；已有成功目标可先恢复成功内容，再重处理 |
| 只上传、不激活 | pending 仍会被扫描处理，但不会因此推进公开站点内容指针 |
| 预览上传 | 处理本版本内容；search 入口跳过，不建立聚合代次或 marker |
| 显式 release reindex | 请求重新处理；运行中请求保留 running，旧轮结束后再跑最新 generation |
| 影响内容的站点元数据变更 | 请求重处理当前版本 |
| 搜索后台发现缺失公开索引 | 按成功来源回填，必要时请求重新处理修复 |

`index_status` 是整条处理链状态，不只是远端 Meili 的任务状态：

查看 Mermaid 源码

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> running: worker 认领
  running --> ready: 整链成功
  running --> failed: 处理失败
  running --> pending: 有更新请求
  running --> pending: 启动恢复
  failed --> pending: 可重试故障到期
  failed --> pending: 显式重处理
  ready --> pending: 新处理请求
```

状态图的“启动恢复”指上次进程遗留 running；不是运行中的任意取消立即改状态。failed 的自动重试受错误类型与 current 限制，内容错误不会自动退避重跑；具体失败分类、退避与旧成功内容保护只链接[流水线](https://mudssky.github.io/design/pipeline/)。

## 增量上传，仍然全量处理

增量上传在上传阶段用 base 文件快照、变更归档与删除列表组装**完整的新产物树**。随后仍遍历新 release 的全部分区，生成完整候选与物理索引代次；按变更文件增量提取、增量索引均未实现。摘要与 current 相同可返回 unchanged，不创建新 release，也就没有新处理。

[本地 dev 预览](https://mudssky.github.io/design/local-preview/)的重抽策略是另一条本地流程，不能用它推断正式服务已有增量索引。

## 常见误解

- **上传返回成功就能查到新版？** 上传只完成同步提交，公开查询还要等整链成功。
- **indexed 就等于公开？** 物理代次 indexed 还在等待 Finish 的公开身份提交。
- **晋升是切换 Meili 索引？** 不是，单索引靠成功 generationKey 过滤。
- **整数 generation 就是 generationKey？** 前者协调处理请求，后者隔离物理记录。
- **有 heading 就是通用 chunk 系统？** 不是，粒度由适配器语义决定。
- **向量失败必然让发布失败？** 安全关键词回退可继续；未知远端任务不能伪装为成功。

## 依据

- `internal/release/service.go:225–268,540–563`、`incremental.go:59–125`：上传、unchanged、激活与完整增量组装（后一个文件同属 release 目录）。
- `internal/release/queue.go:207–278,313–391`、`internal/store/queries/processing.sql:1–46`：认领、串行调用、请求整数、状态与重试。
- `cmd/sitehub/serve.go:209–223`：content → 可选 search 的注册顺序。
- `internal/content/processor.go:55–158`、`internal/content/generate.go:24–84,283–321`：全量提取、候选、随机 Version 与 JSONL。
- `internal/search/model.go:21–92`：逐条字段映射、物理身份和 marker；`internal/search/meili.go:18–20,46–55,132–141`：批次和索引设置。
- `internal/search/processor.go:19–222`、`generation_store.go:14–119`：候选写入、探测、熔断、持久意图与 indexed（后一个文件同属 search 目录）。
- `internal/release/content_promotion.go:14–105`、`internal/store/queries/processing.sql:28–34`：Finish 事务和公开指针约束。
- `internal/search/service.go:141–214`、`filter.go:25–52`：成功快照、权限与 generationKey 过滤（后一个文件同属 search 目录）。
- `internal/config/config.go:118–128,179–185`、`internal/search/meili_semantic.go:38–48`：REST embedder 配置、模板与非秘密指纹。
- `internal/search/meili_embedding_backfill.go:10–101`、`internal/search/embedding_repair.go:33–115,154–245`、`internal/search/runtime.go:65–118`：历史证明、成功代次补向量与协调顺序。
- `internal/search/runtime.go:248–308`、`internal/release/site_metadata.go:100–110`：重处理修复与元数据触发。
- `internal/search/meili_embedding_backfill.go:115–213`、`internal/search/meili_embedding_repair.go:15–77`、`internal/search/meili_probe.go:19–38,71–90`：向量证明、只补空向量与纯语义探测；`internal/release/queue.go:90–176`：pending 扫描与单 worker。
