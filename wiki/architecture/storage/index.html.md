<!-- source: sitehub release  -->

# SQLite 状态与文件代次

## 数据库与文件的职责

`internal/store/store.go` 的 `Open` 打开 `data_dir/sitehub.db`（`FileName` 常量），使用 modernc.org/sqlite 纯 Go 驱动，并通过内嵌 goose provider（禁用全局注册表、不读磁盘）把迁移执行到最新版本。DSN 在每个新连接上启用 WAL、外键、NORMAL synchronous 与 5 秒 busy\_timeout，并把连接池设为 `max(4, GOMAXPROCS(0))`；路径中的 `%`、`?`、`#` 按 URI 规则转义。

写事务 `InTx` 依赖 DSN 默认 `_txlock=immediate` 以 BEGIN IMMEDIATE 开始：先拿写锁，避免读事务升级为写事务时的 SQLITE\_BUSY。`ReadTx` 在独立连接上显式 BEGIN DEFERRED，只建立读快照、不阻塞 WAL 写入，回调必须只执行读查询。`CheckWritable` 开启并回滚一个写事务，供 `/readyz` 判定可写；`SchemaVersion` 读 `goose_db_version`。时间统一存 UTC Unix 毫秒（`Millis`/`FromMillis`）；`IsUniqueViolation`、`IsForeignKeyViolation`、`IsNotFound` 把 SQLite 扩展错误码归类为 409/404 语义。

产物在 `data_dir/sites/<site>/releases/<id>`（`Directory`），不存入 SQLite。成功生成内容使用 release 目录旁的 `<id>.content`；候选目录由 Job 指定为 `<id>.content.candidate.<generation>`；被替换的目录先改名成 `.backup` 或 `.partial.<uuid>.retired`，再在锁外删除。文件改名和数据库提交不能视为一个天然原子操作，`internal/release/content_promotion.go` 与 `content_install.go` 因而维护安装、备份、失败恢复和清理步骤；站点级读写锁（`locks.go`）只串行化同站点提交与激活，物理清理一律在锁外进行。

```


erDiagram

    SITES ||--o{ RELEASES : "站点外键"

    SITES |o--o| RELEASES : "current 与 content 指针"

    RELEASES ||--|| RELEASE_PROCESSING_REQUESTS : "处理 generation"

    RELEASES ||--|| RELEASE_CONTENT_CANDIDATES : "候选 generation 与 version"

    RELEASES ||--|| RELEASE_CONTENT_SUCCESSES : "成功 version"

    RELEASES ||--|| RELEASE_CONTENT_MANIFESTS : "生成元数据"

    RELEASES ||--|| RELEASE_MANIFESTS : "发布清单"

    RELEASES ||--|| RELEASE_FILE_SNAPSHOTS : "文件快照"

    RELEASES ||--o{ SEARCH_GENERATIONS : "site 与 release_id 逻辑关联 无外键"

    SEARCH_GENERATIONS ||--o{ SEARCH_TASKS : "generation_key 外键"

    SITES |o--o| SITE_SOURCES : "Git 来源"

    TOKENS ||--o{ SESSIONS : "会话来源"
```

图：核心状态表关系——两个站点指针、三张内容身份表与搜索代次都在 release 之上分层；会话与 Git 来源各自独立。

## 状态全景

| 状态所有者 | 关键表 | 作用 |
|---|---|---|
| 站点与发布 | sites、releases、site\_activation\_history | 当前静态发布、公开成功内容指针、激活回滚历史 |
| 发布元数据 | release\_manifests、release\_file\_snapshots、release\_files | 持久清单、文件身份及 diff 输入 |
| 处理请求 | release\_processing\_requests | generation、重试账本、retry\_current\_only、renderer\_override |
| 内容产物 | release\_content\_candidates、release\_content\_successes、release\_content\_manifests | 本次候选身份、最后成功身份、生成统计 |
| 搜索远端 | search\_generations、search\_tasks、search\_repair\_requests、search\_bundled\_state | 远端代次、异步任务、修复请求、bundled 镜像状态机 |
| 认证与会话 | tokens、sessions | token 哈希、管理台浏览器会话摘要 |
| 站点访问 | sites.visibility、site\_tickets、site\_sessions | 私有站点访问凭据与过期/空闲清理 |
| Git 来源 | site\_sources | 同步配置、结果、退避与配置代次 |
| 域名与预览 | site\_domains、preview\_channels | 域名归属、带过期时间的预览指针 |

`sites.current_release_id` 与 `content_release_id` 是不同指针，都以复合外键约束到本站 release（`(name, id) REFERENCES releases(site, id)`，刻意用 NO ACTION 而非 RESTRICT，使 `IsForeignKeyViolation` 只需识别一种错误码）。静态发布切换不等于内容处理成功；读取路径必须按自身语义选择快照——`ReadSite` 在一个 ReadTx 内同时装载站点、Git 来源、当前 release、成功内容指针与生成统计。

## 迁移地图

| 迁移 | 引入的状态 | 说明 |
|---|---|---|
| 00001 init | sites、releases、tokens | 登记基础；`current_release_id` 复合外键 |
| 00002 content\_release | sites.content\_release\_id | 成功内容指针分离 |
| 00003 release\_manifests | release\_manifests | 持久发布清单 |
| 00004 processing\_requests | release\_processing\_requests | 处理 generation |
| 00005 retry\_and\_uploader | retry\_attempts、retry\_at、uploader\_name、index\_error\_kind | 重试账本与安全错误分类 |
| 00006 content\_history | content\_built\_at、site\_activation\_history | 成功时间与激活历史 |
| 00007 content\_manifests | release\_content\_manifests | 生成统计 |
| 00008 content\_generations | release\_content\_candidates、release\_content\_successes | 候选与成功身份分表 |
| 00009 search\_generations | search\_generations、search\_tasks、search\_repair\_requests、retry\_current\_only | 搜索代次与远端任务 |
| 00010 release\_files | release\_file\_snapshots、release\_files | 文件级 diff |
| 00011 site\_domains | site\_domains、sites.primary\_domain | 自定义域名 |
| 00012 preview\_channels | preview\_only、preview\_files\_deleted、preview\_channels | 预览通道与触发器保护 |
| 00013 sessions | sessions | 管理台浏览器会话 |
| 00014 site\_visibility | sites.visibility、site\_tickets、site\_sessions | 站点访问凭据与撤销触发器 |
| 00015 site\_sources | site\_sources | Git 同步来源与配置代次 |
| 00016 git\_failed\_sha | site\_sources.last\_failed\_sha | 已知确定性失败 SHA |
| 00017 bundled\_search | search\_generations.source\_kind、search\_bundled\_state | bundled 镜像索引状态机 |
| 00018 renderer\_override | release\_processing\_requests.renderer\_override | 历史版本渲染器覆盖 |

## 00013–00018 新表与既有代次表的边界

00013 之后的迁移扩出了会话、站点访问、Git 来源与 bundled 搜索四类状态。它们与内容/搜索代次表互不外键关联：会话与访问凭据只存摘要并按 token/站点级联；Git 来源有自己的「配置代次」；bundled 状态通过引用 `search_generations` 的键加入既有退休与墓碑生命周期，而不是另立一套身份。

### 会话与站点访问（00013/00014）

`sessions` 只保存摘要：`id_hash`、`csrf_hash` 与 admin 来源 `admin_fingerprint` 都是 32 字节摘要，CHECK 约束要求身份来源恰好为签发 token 或配置 admin 之一；token 删除经 ON DELETE CASCADE 清掉会话。`Login` 在与吊销共享的写事务内建会话，避免「吊销已删会话后又插入新会话」；`AuthenticateSession` 每次回查会话与来源 token，不缓存权限；`TouchSessionLastSeen` 原子复检过期、空闲与来源后再做每分钟一次的节流写入。空闲边界 `auth.SessionIdleTimeout` 为 2 小时，绝对期限 12 小时；发布 worker 的清理循环按到期或空闲删除（`DeleteExpiredSessions`）。

`site_tickets`（一次性消费）与 `site_sessions` 绑定站点与 host，凭据同样只存摘要且来源互斥。`sites.visibility` 仅允许 `public`/`private`；触发器 `revoke_public_site_access` 在 private→public 时删除本站凭据，重新设回私有也不能复活旧凭据，过期与空闲由 `cleanupSiteAccess` 周期清理。

### Git 来源（00015/00016）

`site_sources` 每站一行（主键即站点名，随站点级联删除），保存 url/branch/path/credential/enabled 与同步结果。`revision` 是服务生成的不可预测 UUID 配置代次：`CompleteSiteSource` 以 `WHERE revision = ? AND enabled = true` 做 CAS，旧作业无法把结果写进新配置；暂停/恢复与重新 upsert 都会更换 revision。upsert 仅在 url/branch/path 身份变化时重置同步历史，但总是清空 `last_error`、`last_failed_sha` 与 `failures`；`SetSiteSourceEnabled` 保留历史与退避，恢复时把下次尝试提前到现在。00016 增加 `last_failed_sha`：gitsync 仅对确定性发布配置/树内容错误记录失败 SHA，成功后清空，同步循环遇到同一 SHA 直接短路，不再重复下载已知会失败的提交；失败按站点级退避（封顶 6 小时），关停时用 3 秒窗口落库完成意图。

### bundled 搜索（00017）

`search_generations` 增加 `source_kind`（`release` 或 `bundled`），单行表 `search_bundled_state`（`id = 1`）保存 fingerprint、candidate\_key、success\_key 与 keyword\_only。bundled 代次的 generation\_key 由 `(bundled, site, version)` 推导，候选行与保护指针在同一事务出现；`PromoteBundledSearch` 是单条受保护 UPDATE，要求候选已 indexed 且 source\_kind 为 bundled 才把 candidate\_key 升为 success\_key。退休扫描同时保护这两个键；候选遇到未受理任务时保留退休墓碑并置 `keyword_only=true`，下一候选只写关键词。bundled 代次因此与 release 代次共用 writing/indexed/retired 状态与任务墓碑，只是没有 release\_id 外键链。

### 渲染器覆盖（00018）

`release_processing_requests.renderer_override` 只允许 `go-template` 或 NULL。`ReindexWithRenderer` 在推进 generation 的同一事务里校验清单（需存在无渲染器的 markdown 分区）并保存覆盖；worker 领取任务时通过 `GetProcessingRequest` 与 generation 一起原子读取，之后的新请求不影响已领取的本轮（`ReadProcessingManifest` 在读取清单时应用覆盖）。

## current 与 content 指针

- 复合外键拒绝跨站点指针：激活或推进内容指针只能指向属于本站的 release。
- `AdvanceSiteContentRelease` 要求 release 为 ready、`index_status = 'ready'`、`activated_at` 非空且 `current_release_id` 已指向该版本；`MarkReleaseActivated` 拒绝 preview\_only。
- 保留清理与 prune 都会复查两个指针（`MarkReleasePruned` 的 NOT EXISTS 条件），running 任务也阻止 prune；`SetSiteContentRelease` 只接受 ready 版本。
- 测试锚点在 `internal/store/queries_test.go`：`TestContentPointerRequiresCurrentActivation`、`TestPrunedReleaseCannotBecomeContentPointer`、`TestProcessingClaimAndContentPointerProtection`。

## 三种代次不能混用

**处理 generation** 是 `release_processing_requests.generation` 请求序号。`AdvanceProcessingRequest` 在 reindex 时插入 1 或自增并重置重试字段；`RequestReleaseProcessing` 对 running 版本保持 running，靠完成时比较代次来重跑。worker 在领取事务里捕获 generation，完成事务里 `GetProcessingGeneration`：期间有更新请求则本轮转回 pending（superseded）并重新入队；相等且成功才晋升。

**内容 version** 由内容生成器产生的随机 UUID 标识。候选行记录 generation 与 version，成功行单独保存 version，因此失败重建不能覆盖上次成功身份。安装时把 envelope（`source_release_id` + `version`）写进候选目录的 `.sitehub-install.json`；晋升事务内重新核对目录身份（`os.SameFile`）与 envelope。

**搜索 generation\_key** 是 `(site, release_id, version)`（bundled 为 `(bundled, site, version)`）的 SHA-256；文档数不参与身份。`search_generations` 以 `UNIQUE (site, release_id, version)` 去重，状态为 writing、indexed 或 retired；`uncertain` 与 `task_uid` 表达远端受理的不确定性。搜索代次不随 release 级联删除——迟到的远端任务需要可清理墓碑；`search_tasks` 外键引用搜索代次。`InsertSearchGeneration` 拒绝为 preview\_only release 建代次；`MarkSearchGenerationIndexed` 把 `uncertain` 置为「仍有未完成任务」。

除这三种外，`site_sources.revision` 是第四类独立代次（配置代次），同样用于拒绝过期写入，但与内容/搜索身份无任何外键关系。

```


stateDiagram-v2

    [*] --> pending : 上传激活或恢复登记处理请求

    pending --> running : 事务领取并捕获 generation

    running --> ready : 本轮 generation 仍最新且晋升成功

    running --> failed : 处理失败按 content 或 transient 分类

    running --> pending : 完成前 generation 已被 reindex 推进

    failed --> pending : 数据库内到期重试晋级

    ready --> pending : reindex 推进 generation 重跑
```

图：`releases.index_status` 生命周期——领取、完成、被更新请求压回与瞬态重试都在 SQL 状态机内完成，不依赖内存状态。

搜索代次侧的状态与退休保护见[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)；`retirementCandidates` 在同一写事务内核对成功/候选内容保护、bundled 指针、writers 与查询租约，退休失去保护的代次，已删净且确定的墓碑才可跳过。

## finishProcessing 晋升事务与失败恢复

`finishProcessing` 把成功正文、统计、状态与指针一起提交；数据库重试不重跑处理器。

1. 站点锁外 `prepareSuccessfulPromotion`：仅成功链校验候选——候选 generation 必须等于 Job generation（否则视为 noop），校验目录树与 envelope。
2. 取站点写锁后 `processingRelease` 复查：release 已被清理则撤销所有权（`AbandonPrunedPreview` + 删除候选）并直接返回；`status != ready` 时延期删除候选目录。
3. `prepareContentBackup` 核对落盘 envelope 与 SQLite 已提交身份（成功 version 或内容 manifest），只做短 rename：已提交身份与 final 一致则退休 backup；backup 与已提交身份一致则退休 final、恢复 backup；无法证明有效备份时保留目录并拒绝继续——坏 final 不得压过有效 backup。
4. `InTx` 内先读最新 generation：大于本轮则置 pending（superseded）；处理器失败则置 failed 并写入安全原因与错误分类；相等则 `promoteContentTx`——事务内再次核对候选 generation、release running、同一文件身份与 envelope，然后 `final → final.backup`、`候选 → final` 两次 rename，写生成元数据与成功身份。
5. 同一事务内 `FinishReleaseProcessing`（WHERE `index_status = 'running'` 防竞态）、`saveProcessingRetry`；仅当状态 ready 且非 preview\_only 才 `AdvanceSiteContentRelease` 推进成功内容指针；最后删除本轮候选登记。
6. 事务失败时 `restoreFailedInstall` 把已改名目录改回：installed 则 final 回退为候选目录，`final.backup` 恢复为 final。

```


sequenceDiagram

    participant WK as Worker

    participant FS as releases 目录

    participant DB as SQLite 事务

    WK->>WK: 锁外校验候选身份与 envelope

    WK->>WK: 取站点写锁并复查 release

    WK->>FS: prepareContentBackup 核对已提交身份并备份旧目录

    WK->>DB: 读取最新 generation

    alt generation 已更新

    DB->>DB: 状态转回 pending 不晋升

    else 处理器失败

    DB->>DB: 状态置 failed 并登记安全原因与重试

    else generation 一致

    DB->>FS: 两次 rename 晋升候选目录

    DB->>DB: 写成功身份与生成元数据

    DB->>DB: 非预览且仍 current 时推进 content 指针

    end

    DB->>DB: 删除本轮候选登记

    WK->>FS: 事务失败时 restoreFailedInstall 回滚目录改名
```

图：finishProcessing 的晋升事务——generation 比较、目录晋升、成功身份与指针推进在同一 InTx 内，失败路径按「文件改名非天然原子」分别回滚。

进程在两次 rename 之间中断时，数据库要么已提交要么未提交，目录与库可能短暂不一致：启动恢复与下次安装用 `prepareContentBackup` 修复（envelope 与已提交身份对齐的那份目录获胜）。被替换目录退休为 `.partial.<uuid>.retired`，由 `deleteLease` 在锁外删除，备份快照可等待这批删除排空。

## 启动恢复与备份快照

`Recover` 必须在接收请求或启动 worker 前执行，且拒绝运行中的 worker、活跃上传或备份：清理受管临时目录与残留站点目录、`DeleteAllReleaseContentCandidates`、`ResetRunningProcessing` 把中断的 running 重置为 pending，`recoverContentEntry` 修复 `.content.backup` 与 `.content` 目录，随后扫描入队。取消任务走 `discardProcessingCandidate`：以 5 秒独立 deadline 拿站点锁、删除候选登记并退休候选目录，公开成功内容始终可读。

瞬态失败的重试意图与最终状态一起提交（`saveProcessingRetry`）：`retry_attempts` 指数退避（`retryBase * 2^n`，封顶 1 分钟，第 7 次起 15 分钟），`retry_current_only` 由受信处理器标记，`PromoteDueProcessingRetries` 晋级时要求该 release 仍是站点 current。content 类错误不自动重试；`retryDatabase` 只重试数据库阶段。

在线备份 `BeginBackup` 先通过删除租约拒绝并发备份并等待在途删除排空，再 `VACUUM INTO` 固定数据库时间点，最后在短站点读锁内固定目录代次；快照 `.content` 与库内成功身份核对，跨同 UUID 晋升时扫描退休目录。`Restore` 只写同级 staging，校验归档、哈希、`PRAGMA integrity_check`/外键与 schema 版本（拒绝新于二进制的 `LatestSchemaVersion`），全部通过后才 rename 到空目标。

## 修改入口与验证

表结构改 `internal/store/migrations/`，查询改 `internal/store/queries/*.sql`，然后运行 `pnpm gen`（漂移检查 `pnpm gen:check`）。不要手改 `internal/store/sqlcgen/` 生成代码；查询 SQL 只能写 ASCII——sqlc 的 sqlite 引擎按字节/字符混算偏移，多字节字符会生成损坏的 Go 代码。已有 migration 中的中文注释不应复制进查询文件。可空列生成指针类型，`nil` 即 NULL。

关系与代次约束的测试入口在 `internal/store`：`content_generations_test.go`（候选/成功约束与级联）、`search_test.go`（未知受理、墓碑与不确定性）、`site_sources_test.go`（配置代次 CAS 与退避）、`previews_test.go`（预览隔离）、`site_access_test.go` 与 `site_visibility_transition_test.go`、`migration_test.go`（升降级与回滚）、`queries_test.go`（指针保护）、`backup_test.go`（VACUUM INTO 与只读快照）。跨文件安装恢复还要看 `internal/release/content_promotion_test.go`、`content_install_test.go`、`content_recovery_test.go`，不能只验证数据库查询。

关联：[发布流程](https://mudssky.github.io/sitehub/wiki/workflows/releases/)、[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/)、[配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/)、[导航](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [架构](/sitehub/wiki/architecture/)
- [运行时组装与 HTTP 边界](/sitehub/wiki/architecture/runtime/)
- [内容适配与公开读取](/sitehub/wiki/concepts/content/)
- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [配置加载与发布清单](/sitehub/wiki/operations/configuration/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
