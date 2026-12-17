<!-- source: sitehub release  -->

# 部署形态与运维

这一章回答：跑起 sitehub 需要哪些进程和持久化目录？配置从哪里来，故障如何判断，已交付的备份恢复又覆盖到哪里？本章区分命令与一致性合同、部署负责人的运行态切换，以及测试实例上已做过的恢复演练能证明什么。 承接[本地预览](https://mudssky.github.io/design/local-preview/)，本章回到持久运行的正式实例，收束部署与恢复边界。

## 单实例拓扑

查看 Mermaid 源码

```mermaid
flowchart TB
  Proxy[反代与 TLS] --> Hub[sitehub serve]
  Hub --> Data[data_dir]
  Hub -.-> Meili[可选 Meilisearch]
  Meili --> Volume[独立数据卷]
```

一个二进制通过 `serve` 提供门户、发布 API、托管、MCP 和探针。示例镜像使用 distroless static、UID 65532，可使用只读根文件系统，健康检查执行 `sitehub healthcheck`。Meilisearch 是独立的可选搜索依赖，不配置也可运行，但搜索能力以及 `search_docs`、`related_docs` 两个工具不可用。

SQLite 和本地目录组成单实例数据模型，不是多个副本直接共享同一目录的设计。部署更新还要注意迁移只进不退，不能把旧二进制回退等同于数据库可以安全降级。

## data\_dir 中有什么

| 路径或数据 | 用途 |
|---|---|
| `sitehub.db` | SQLite 数据库，使用 WAL；站点、release、清单、处理请求、身份和快照 |
| `sites/<site>/releases/<id>/` | 不可变的原始产物 |
| `<id>.content/` | 公开成功生成物 |
| `<id>.content.candidate.<generation>/` | 本轮候选，不是公开正文 |
| `<id>.content.backup` | 晋升中断恢复使用的内部目录，不是用户备份产物 |
| `.partial` 与 `tmp/uploads/` | 解包与上传临时数据 |

启动接请求前执行 Recover：核对数据库提交身份与生成目录，清理临时包、候选和孤儿，将中断 running 重置 pending。不能证明备份目录安全或清理失败时拒绝启动，避免带不确定身份继续提供服务。这个内部恢复机制与用户级灾难恢复不是同一件事；协议细节见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)。

## 配置来源优先级

| 从低到高 | 来源 | 约束 |
|---|---|---|
| 1 | 内置默认值 | 只作缺省，不吞掉显式配置错误 |
| 2 | TOML 文件 | `--config` 优先于 `SITEHUB_CONFIG`；都没有则不自动找文件 |
| 3 | `SITEHUB_*` 环境变量 | 双下划线表示层级，空字符串视为未设置 |
| 4 | 用户显式 flag | flag 默认值不作为覆盖来源 |

例如 `hosting.base_domain` 对应 `SITEHUB_HOSTING__BASE_DOMAIN`；单下划线保留在键名里。每层先严格验证再合并，未知键、未知环境变量或类型错误以配置错误退出 2，高优先级不能遮住低层错误。

secret 值不能直接写 TOML，只能通过环境变量或配置 `*_file` 路径读取；直接值与文件同时设置报错。`sitehub config show [--format json]` 展示每个键的最终值与来源，secret 只显示配置状态和来源。`config check` 离线校验配置并读取 secret 文件，不连接数据库或 Meili。

| 常见缺省 | 值 |
|---|---|
| listen / data\_dir | `:8080` / `/var/lib/sitehub` |
| 上传压缩体 / 解包预算 | 512 MiB / 2 GiB（目录成本也计入后者） |
| 文件与目录数量预算 | 50000 |
| 每站版本保留 | 10，另有 current/content/running 保护 |
| 分区 full 上限 | 2 MiB |
| `meilisearch.url` | 空，表示搜索禁用；示例文件可显式配置 |

主题预设是 ui-kit ThemeTokens JSON，启动时加载校验，非法主题作为配置错误退出；不是向运行进程注入未经校验的 CSS。

## 探针与降级

`/healthz` 只判断进程是否能处理请求，不检查下游，避免 Meili 短暂故障引起反复重启。`/readyz` 检查 database、data\_dir 和 search；`/version` 返回构建信息，三者均可在任意 Host 访问。

| database | data\_dir | search | 整体 status | HTTP |
|---|---|---|---|---|
| ok | ok | ok | ok | 200 |
| ok | ok | disabled | ok | 200 |
| ok | ok | failed | degraded | 200 |
| failed | 任意 | 任意 | unavailable | 503 |
| 任意 | failed | 任意 | unavailable | 503 |

`failed` 是检查项状态，`degraded` 是整体状态，不要把它们互换。关键依赖失败应停止向实例转发流量；search 降级仍可托管和接收发布。Meili 故障不阻止 HTTP 启动，搜索接口会明确返回不可用而不是伪造空结果。

CLI 的 `sitehub healthcheck` 默认访问 `/readyz`，可以通过 `--addr` 和 `--path /readyz|/healthz` 指定目标。诊断时先区分存活、关键就绪与搜索降级，再看相应安全日志，不应只见 degraded 就重启。

排查搜索故障时，查看后台协调日志或按请求 ID 找到 REST 错误和 `MCP search completed`。`error_kind` 指示连不上、超时、鉴权、索引或任务故障等类别，`error_reason` 是固定摘要，`stage` 标明发生阶段。后台恢复后会记录 `search background reconciliation recovered`。

从带 `search_operation` 的 HTTP 访问日志统计 REST 搜索，从 `MCP search completed` 统计 MCP 搜索。按 `duration_ms` 计算延迟分位数，按 `degraded_reason` 统计回退。REST 失败由 HTTP 状态判定，MCP 工具失败看 `result=error`，即使对应 HTTP 状态为 200。

## 在线备份与离线恢复

`sitehub backup --out <file.tar.gz>` 已交付，通过门户 `GET /api/v1/admin/backup` 下载在线一致归档，仅允许 admin，站点 publish/manage scope 不够。服务端用 `VACUUM INTO` 固定 SQLite 时间点，并以目录租约固定对应的 ready 产物与已提交成功内容代次；不是直接复制运行中的数据库与 WAL。新发布和托管读取可继续，相关物理清理延后到租约释放。

`sitehub restore --from <archive> --data-dir <directory>` 已交付，完全离线，不读取 server/token/TOML。目标须不存在或为空；在同级 staging 中检查归档路径、逐文件哈希、SQLite 完整性、schema 版本和成功内容身份，全部通过后才发布目录。不会覆盖非空目录，也不能静默恢复比当前二进制更新的数据库 schema。

| 事项 | 当前合同与限制 |
|---|---|
| 归档范围 | SQLite、ready release 产物与对应已提交成功内容；不是盲目打包整个 data\_dir |
| 不包含的内容 | Meili 数据、临时/候选/内部备份工作目录、外部 TOML 与 secret 文件；部署配置和凭据需单独管理 |
| 输出保护 | 文件模式用 0600 临时文件完整接收后原子替换；`--out -` 只输出二进制，管道接收方负责权限与旧文件保护 |
| 恢复部署 | 停止目标服务后恢复到新目录，按原配置重新注入外部凭据与目录权限，再启动 serve；命令本身不停止或启动服务 |
| Meili 恢复 | 归档不带索引；启动后从公开成功代次按原 nonce 回填，建议新建空 Meili 卷，避免旧索引残留孤儿文档 |
| token 状态 | 恢复到备份时间点；备份之后已吊销的 token 需要重新吊销，归档本身按敏感数据保护 |
| 调度、加密与保留 | 由外部备份工具负责，不能把已有 backup 命令当成已内置定时任务或保留策略 |
| 运行态验收 | 一次性 Meili 的 integration 用例（含备份恢复）已通过；测试实例做过一次冷恢复演练：在线备份约 188 MB，离线 restore 后停机切换约 11 秒，启动时完成迁移并约 10 秒回填 2766 篇搜索文档，恢复前后站点、版本与 token 状态一致。其他部署仍须在自己的环境演练 |

内部 `.content.backup` 只处理晋升协议的中断窗口，不能替代跨故障域的备份。完整命令与部署限制见仓库 README“在线一致备份与离线恢复”；不要把普通 QA 通过当成真实 Meili 恢复验收。

## 常见误解

- **误解：不配 Meili 就不能启动。** → 实际搜索可禁用，托管与内容读取仍可运行。
- **误解：admin token 可以直接写进 TOML。** → 实际 secret 字段被排除在普通配置树之外，直接写会被拒绝。
- **误解：readyz degraded 就该重启进程。** → 实际这是非关键搜索依赖失败，HTTP 仍返回 200。
- **误解：有 `.content.backup` 就等于做好灾难备份。** → 实际它只是内部晋升恢复目录。
- **误解：有 backup 命令就代表灾难恢复已演练。** → 测试实例的演练只证明这一套部署的流程可行；换了宿主、存储或外部凭据的部署，切换步骤与回滚方案仍要单独演练。

## 依据

- `deploy/compose.example.yaml`、`deploy/Dockerfile`：进程、网络、卷、镜像与健康检查。
- `deploy/sitehub.example.toml`、`internal/config/config.go`：配置说明与真实缺省值。
- `.trellis/spec/backend/config-guidelines.md`：优先级、严格解析与 secret。
- `.trellis/spec/backend/database-guidelines.md`、`release-guidelines.md`：SQLite 与启动恢复。
- `internal/httpapi/probes.go`：就绪状态和 HTTP 状态映射。
- `.trellis/spec/backend/search-guidelines.md`：搜索降级与原成功 nonce 回填。
- `.trellis/spec/backend/backup-guidelines.md`、`cli-guidelines.md`：在线 VACUUM 快照、目录租约、归档范围与安全离线恢复。
- `README.md`：“在线一致备份与离线恢复”的命令、部署权限、token 状态与真实 Meili 验收限制；`docs/ci.md`：迁移部署约束。
