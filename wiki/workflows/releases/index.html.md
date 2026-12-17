<!-- source: sitehub release  -->

# 发布、激活与恢复

## 上传与激活先于异步内容完成

调用链为 `cmd/sitehub/publish.go → 生成 Go client → httpapi.UploadRelease → release.Service.Upload`。HTTP 认证中间件先建立 principal，UploadRelease 用 principal 的前缀和名称填充上传者，并映射 activate/preview 等参数。

Upload 先做静态校验：path 托管模式拒绝 preview；preview 选项要求 activate=false 且 TTL 在 1 秒至 30 天之间（缺省 7 天）。随后登记上传生命周期（并发活动上传上限 8），生成 UUIDv7，把请求流完整落到 tmp/uploads。压缩大小按实际读到的字节限额，超限靠限额后再读一字节探测，不依赖 Content-Length。完整落盘后才 acquirePreparation 等待全局解包准备槽位（容量 4），避免慢上传占用解包名额。

解包与校验在站点锁外进行。prepareUpload 只写全新 partial 目录，使用 os.Root 限制访问；路径、条目、解压字节及 tar 包络受预算约束；无 base 时全量解包，带 base 时增量组装并复核复用文件的摘要。随后读取 sitehub.json 清单、计算内容摘要和文件快照，并按仓储规则校验文件。

commitUpload 只在站点写锁内串行化最终身份检查、提交与保留标记：非预览上传若与当前产物 ArtifactDigest 相同直接返回 unchanged 复用，不落新目录；预览不走此复用分支。否则 rename partial 到正式目录，commitRelease 在单事务内写 release 行、持久清单与文件快照，并按选项继续：预览 upsert preview channel；不激活则登记处理请求；激活则走 activateTx。事务失败会清除已就位目录。

激活路径为 activateTx：旧 current（与目标不同 id 时）推入 activation history；activateTargetTx 在同一事务完成 MarkReleaseActivated（影响行数非 1 即 ErrConflict）、SetSiteCurrentRelease、目标已有成功内容（ContentBuiltAt 非空且 `.content` 目录经 Lstat 确认存在）时 SetSiteContentRelease 恢复内容指针、requestProcessing 重置处理状态，以及 mergeMetadata 更新清单元数据。Activate 拒绝 pruned 与 preview\_only 版本。

finishActivation 在持锁窗口内 enqueue 并失效站点快照缓存，然后以 5 秒超时执行 markPruned 保留标记；unlock 之后才物理删除 pruned 目录。因此默认正式发布先切换静态 current，内容与搜索由 worker 随后异步完成：“上传成功/已激活”不表示内容/索引 ready；CLI 默认再等待处理完成，可由 –no-wait 跳过。切勿把调用链写成搜索成功之后才首次激活静态站点。

```


sequenceDiagram

    participant CLI as CLI publish

    participant API as httpapi.UploadRelease

    participant S as release.Service

    participant DB as SQLite

    participant W as 处理 worker

    CLI->>API: 发布包上传

    API->>S: Upload

    S->>S: 流式落盘 tmp/uploads

    S->>S: 准备槽位内、站点锁外解包校验

    S->>S: 站点写锁内 commitUpload

    S->>DB: 单事务写 release 并按选项切换 current

    S-->>CLI: 返回上传与激活结果

    S->>W: finishActivation 入队处理

    W->>DB: claim pending 为 running

    Note over W: 内容候选与搜索索引异步完成

    CLI->>API: 默认轮询处理完成（no-wait 可跳过）
```

图：静态激活与指针切换先于异步内容搜索完成。

## 队列以数据库为事实来源

内存队列容量 64；enqueue 满时非阻塞丢弃，不阻塞发布请求，数据库 pending 是事实来源。Run 同步运行单个 worker：必须先完成 Recover 且同一 Service 只允许启动一次；处理器须在 Run 前注册，无处理器时退化为 NoopProcessor，按注册顺序串行执行，任一失败停止本轮。

worker 用 ticker（默认 1 秒）周期 scanPending：先执行 PromoteDueProcessingRetries 把到期的 failed(transient) 恢复为 pending，再按 index\_status=pending 补扫数据库入队，覆盖队列满时的丢弃与重启后的恢复。

processQueued 在单个事务内用 ClaimReleaseProcessing 把 pending 领取为 running（影响行数为 0 表示已被处理，直接跳过），EnsureProcessingRequest 与 GetProcessingRequest 在同一事务读取 generation 与 rendererOverride，避免本轮使用后来请求的选项。随后按 generation 构造 Job：Dir 为只读产物目录，ContentDir 为本轮候选内容目录，PreviewOnly 取自领取后的 release 行；release 行已不存在则丢弃候选目录。内容 Processor 先生成候选，搜索 Processor 再写候选 version 的索引。

retryDatabase 只重试数据库阶段（scan、claim、读取、finish），100ms 起指数退避封顶 2 秒，取消时返回 ctx.Err；处理器不会因数据库重试而重复执行。完成失败时 release 保留 running 及本轮 generation/result，直到提交成功或取消，避免漏扫 running 与清理窗口；取消时同样保留 running 供下次启动恢复（Recover 将 running 重置为 pending），并删除本轮候选，旧成功正文继续可读。

处理错误只持久化安全原因和 content/transient 分类：ContentError 提供去控制字符、512 字符上限的公开原因，原文不进数据库；瞬态错误在数据库登记 retry\_attempts 与 retry\_at（1 秒起倍增、封顶 1 分钟，此前已重试 6 次及以上则固定 15 分钟），与最终状态同事务提交，重启不丢失，也不让单 worker 为某任务阻塞睡眠；content 类错误不自动重试。目录晋升、统计、成功身份和公开内容指针的关系见[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)。

```


stateDiagram-v2

    [*] --> pending: 上传登记处理

    pending --> running: ClaimReleaseProcessing

    running --> ready: 成功晋升候选

    running --> failed: 处理失败

    running --> pending: 完成时 generation 已过期

    running --> pending: Recover 重置中断任务

    failed --> pending: 到期瞬态重试
```

图：releases.index\_status 的处理生命周期；superseded 与到期重试都经由 pending 重跑。

## 激活、回滚和保留

Activate 持站点写锁校验目标：pruned 或 preview\_only 版本返回 ErrConflict，然后走与上传相同的 activateTx。

Rollback 在同一站点写锁内先核可选 expected\_current：不匹配返回 ErrCurrentMismatch，站点没有 current 返回 ErrRollbackUnavailable。rollbackTargetTx 循环 PopActivationHistory 从曾激活历史中选目标，跳过当前版本、preview\_only、非 ready 及目录缺失的候选——existingDirectory 用 os.Lstat 拒绝符号链接和损坏文件；被跳过的已清理目标随事务持久弹出，即使本轮没有剩余目标也提交弹出，下次不再重复扫描；历史耗尽返回 ErrRollbackUnavailable。目标经 activateTargetTx 恢复已有成功内容指针并重新请求处理，因此索引失败仍允许回滚静态产物。

```


flowchart TD

    A["Rollback 持站点写锁"] --> B{"expected_current 匹配"}

    B -- "否" --> E["ErrCurrentMismatch"]

    B -- "是" --> C{"存在 current"}

    C -- "否" --> F["ErrRollbackUnavailable"]

    C -- "是" --> D["PopActivationHistory"]

    D --> G{"ready 非预览且目录存在"}

    G -- "是" --> H["activateTargetTx 切换目标"]

    G -- "否" --> D

    D -- "历史耗尽" --> F

    H --> I["finishActivation 入队与保留清理"]
```

图：回滚目标的乐观并发校验与历史弹出选择。

保留清理 markPruned 先在事务内把超出 retention.releases（见[配置](https://mudssky.github.io/sitehub/wiki/operations/configuration/)）的候选持久标为 pruned 并删除内容候选登记，再返回保护检查后的列表：current/content 指针或 running 的 pruned 行受保护并报 ErrConflict。removePruned 在释放站点锁后经 deletes.deferRemoval 物理删除（目录、`.content`、`.content.backup` 与候选残留）；删除失败不会把状态回滚成 ready，后续发布/激活会重试清理。读取和备份租约必须保护尚在使用的目录身份，不能新增无保护的 RemoveAll。

## 预览是独立来源

预览要求 activate=false，TTL 为 1 秒至 30 天，默认 7 天。preview\_channels 把 site/alias 指到 ready、preview\_only 版本；读取时在同一租约内核对过期时间与绑定版本，不改正式 current/content 指针。

公开地址使用 alias–site 子域名，HTTP 强制 no-store；内容可处理但不入聚合搜索。到期或删除先撤销引用并标记孤儿，再锁外清盘。晚到的 worker 完成不能复活已经清理的预览。

## 启动恢复与实例备份

Recover 必须在接收请求和 Run 之前执行：拒绝运行中的 worker、进行中的恢复、活跃上传，并要求 deleteLease 空闲（busy 同时覆盖活动备份与在途删除）。它清理受管临时目录与残留（上传临时文件、partial、无 ready 行/保护指针的 UUID 版本及 content）、删除候选登记，将中断的 running 重置为 pending，再 scanPending 扫描入队，最后才置 recovered 允许 Run 启动。它不是对任意数据目录的通用清理器。

在线备份入口由 release.BeginBackup 固定时间点：先在队列锁内 deleteLease.begin 取租约（与 Recover 互斥），等待在途删除排空，再 VacuumInto 到 tmp 下专属 UUID 数据库固定数据库时间点，只读打开读取 SchemaVersion；随后 prepareBackupDirectories 在短站点读锁内固定 ready 版本目录与匹配的内容代次目录，用 os.Root 打开并以 os.SameFile 复核身份，防止同 UUID 内容晋升切换期间归档撕裂。BackupSnapshot{Database, Directories \[]BackupDirectory(os.Root), SchemaVersion, SiteCount, ReleaseCount} 持有删除租约，调用方写完归档必须 Close；backup.Write 流式写 tar.gz 和校验清单，不关闭调用方 writer 或快照。

BackupSnapshot.Close 用 sync.Once 幂等执行：关闭全部 Root、删除快照数据库、释放 deleteLease 并排空延后删除。deleteLease.begin 在已有活动备份时返回 ErrBackupInProgress，恢复进行中返回 ErrBackupUnavailable；deferRemoval 只在短锁内登记，备份活动期间删除延后，否则立即执行；磁盘操作不占租约锁或队列锁，deleteLease.release 先把延后删除转为在途计数再释放租约，使下一次备份能等到这批删除完成。

离线 Restore 只写目标同级 staging：校验归档完整性（单 gzip member、tar 结束包络、无尾随数据）、hash 清单、数据库结构及版本，拒绝新于二进制的 schema；全部验证并同步后，先复查目标为空再用 Rmdir+rename 发布完整实例，不覆盖并发填充的目标。不要用原地逐文件覆盖实现恢复。入口适配在 `internal/httpapi/backup.go`、`cmd/sitehub/backup.go`、`restore.go`。

## 修改入口与测试

上传/幂等/激活看 service.go、upload.go、digest.go、metadata.go；重试和重建看 queue.go、content\_promotion.go；预览看 preview.go；恢复看 recovery.go、content\_recovery.go；diff 看 diff.go 与文件快照。

代表验证：`internal/release/queue_test.go`、`content_generation_test.go`、`content_recovery_test.go`、`rollback_test.go`、`backup_promotion_test.go`、`backup_deletion_test.go`、预览测试；`cmd/sitehub/publish_e2e_test.go` 与 `publish_wait_test.go`；`internal/backup/backup_test.go`。

关联：[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/)、[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[CLI/MCP](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)、[快速开始](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [运行时组装与 HTTP 边界](/sitehub/wiki/architecture/runtime/)
- [SQLite 状态与文件代次](/sitehub/wiki/architecture/storage/)
- [内容适配与公开读取](/sitehub/wiki/concepts/content/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [配置加载与发布清单](/sitehub/wiki/operations/configuration/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [流程](/sitehub/wiki/workflows/)
