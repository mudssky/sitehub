<!-- source: sitehub release  -->

# 发布流水线

这一章回答：一次 publish 从上传到 Agent 能读、搜索能查经历哪些步骤？上传成功、激活与处理成功不是同一时刻，失败也不意味着原站停止托管。 承接[站点与分区模型](https://mudssky.github.io/design/model/)，这里关注版本如何流转；处理器内部的数据转换继续见[内容适配器](https://mudssky.github.io/design/adapters/)与[索引构建](https://mudssky.github.io/design/indexing/)。

## 从上传到公开读取的泳道

| 阶段 | CLI / CI | HTTP / release | 队列 worker | 公开读取 |
|---|---|---|---|---|
| 准备 | 构建、组装清单，流式 tar + gzip | 认证并接纳上传 | — | 继续旧版本 |
| 接收 | 上传 revision、dirty、message | 落盘、安全解包、校验清单、计算摘要 | — | 不等待上传锁 |
| 提交 | 收到 unchanged 或 created | 短写锁内复读站点、比较摘要、rename、提交 | 持久化处理请求 | 激活后静态产物可切换 |
| 提取 | 默认等待结果 | 保留当前公开成功身份 | content 写候选，search 读取候选建索引 | 生成读取仍选旧成功 |
| 完成 | 按结果退出或警告 | Finish 校验并提交成功身份 | 最新代次整链成功 | 生成正文、统计和搜索转向新成功身份 |

目录上传通过 `io.Pipe` 边打包边传输，不先生成本地临时归档；跳过 `.git`，拒绝链接和特殊文件，tar 权限、时间与 uid/gid 规范化。服务端上传准备不持站点锁，慢上传不会锁住同站点读取。

认证后全局最多 8 个活跃上传，容量满立即返回 503 `upload_busy`。解包仅接收普通文件与目录，拒绝绝对路径、越界路径、链接及设备；文件数、路径深度、解包字节都有预算，新增目录按 4 KiB 计入解包成本。压缩体超限返回 413。

## unchanged 比较的是产物字节

服务端逐文件计算 SHA-256，再汇总为 `artifact_digest`，包括 `sitehub.json` 和普通点文件。只有摘要等于**当前激活版本**时才返回 200 `unchanged`，复用该 release；其他情况返回 201 `created`，并不是遍历历史查重。

若 created 对应的提交前 active 与新版本具有相同非空 revision、双方都非 dirty、摘要却不同，响应附带 `non_reproducible_build` 警告。它不改变发布或激活结果。时间戳、随机构建元数据也属于产物字节变化，应由构建流程规范化；`release diff` 可以定位差异。

## release 有两个状态维度

| 维度 | 值 | 表示什么 |
|---|---|---|
| `status` | `ready` / `pruned` | 原始产物可用 / 已被保留策略清理 |
| `index_status` | `pending` / `running` / `ready` / `failed` | 处理请求等待、运行、整链完成或失败 |
| `index_error_kind` | `content` / `transient` | 可确定的内容错误 / 临时依赖或运行错误 |

上传响应里的 `release.status=ready` 不代表已经入搜索；action 的 `release-status` 输出也是这个产物状态。没有启用搜索时，处理 ready 只表示已配置的内容处理链完成。

## 整链成功晋升

有两条不同指针：`current_release_id` 选择静态托管产物，`content_release_id` 选择公开成功生成内容。普通激活先更新 current；content、search 则按以下协议完成后才公开。

1. 每次发布、激活或 reindex 持久递增处理 `generation`。单 worker 按注册顺序运行，serve 默认是 content → search；内存队列容量 64，满了也保留数据库 pending，由周期扫描补入。
2. content 写完整临时目录，再安装到 `<id>.content.candidate.<generation>/`。候选含 Markdown、`documents.jsonl`、manifest 与本轮随机 Version。安装候选不改变公开正文、统计或成功时间。
3. search 读取本轮候选并写独立物理代次，等待每批远端任务成功，最后写完整标记。它返回成功也不等于已经公开。
4. Finish 在锁外再次有界验证候选。只有请求仍是最新 generation 且所有处理器成功，才在短站点写锁与同一数据库事务中执行目录替换协议，保存公开成功身份、manifest、统计、`content_built_at` 与处理 ready 状态。
5. 只有曾激活、仍是 current 且产物 ready 的版本才可推进 content 指针。预发版本可处理完成，但不抢占公开内容。运行中收到新请求时递增 generation，旧轮即使成功也转回 pending，重跑最新请求。

公开目录为 `<id>.content/`，替换中使用 `<id>.content.backup`。SQL 或真实 COMMIT 失败会恢复旧 final 与候选，并只重试 Finish；同 UUID reindex 失败也不能覆盖上一成功 Version。公开读取在短保护范围内预开文件，旧请求持有的描述符不会因晋升或清理而被截断。

| 时刻 | current | content | 读者看到什么 |
|---|---|---|---|
| A 整链成功 | A | A / Version a1 | HTML、生成正文和搜索均对应 A |
| 激活 B，处理中 | B | A / Version a1 | HTML 为 B；生成读取回退 A 并提示来源 |
| B 下游失败 | B | A / Version a1 | 同上；候选不公开 |
| B 最新轮全部成功 | B | B / Version b2 | 公开正文、统计与搜索选择 B 成功身份 |

## 激活历史栈与回滚

| 操作 | current | 历史栈（右侧为栈顶） |
|---|---|---|
| 激活 A | A | 空 |
| 上传 B，`--no-activate` | A | 空 |
| 激活 C | C | A |
| rollback | A | 空 |

回滚不是按创建时间找“上一个 ready”，B 从未激活就不会入栈。服务端在站点写锁与同一事务内弹栈，跳过非 ready、已清理和缺目录版本，不截断到最近 100 条。栈空返回 409 `rollback_unavailable`；可选 `expected_current_id` 不匹配返回 409 `current_release_mismatch`。同 current 重复激活不压栈，rollback 不把被回滚版本重新压入。

目标若曾整链成功且生成目录仍存在，同事务先恢复其 content 指针，再请求处理；后续失败仍保留该目标的成功内容。仅安装候选、下游失败过的版本不具备这一资格。

## 失败矩阵

| 情况 | 服务端行为 | 默认 publish 等待结果 | 公开成功内容 |
|---|---|---|---|
| 内容错误，如缺规范、非法输出 | failed/content；不自动重试 | 退出 1 | 保留旧成功 |
| 临时依赖或处理器错误 | failed/transient；持久退避重试 | 警告，退出 0 | 保留旧成功 |
| 等待超过默认 5 分钟 | 服务端任务继续 | 警告，退出 0 | 不因客户端超时改变 |
| 运行中取消或进程中断 | 启动恢复为 pending | 取决于客户端取消 | 保留旧成功 |
| Finish 数据库错误 | 退避重试完成事务，不重跑处理器 | 等待或超时警告 | 保留旧成功 |

transient 前六次等待 1/2/4/8/16/32 秒，此后每 15 分钟重试；搜索恢复只自动重跑当前版本。content 错误需修正发布或显式 reindex。处理失败不改变产物 ready 状态，也不停止其静态托管。

## 保留与比较

默认每站保留最近 10 个 ready release，current、content 和 running 版本受保护。先在写锁内标记 pruned，再在锁外删目录；已提交操作不会因后续清理失败改成失败响应。文件快照仍在 SQLite，pruned 版本可以继续 diff；没有快照的旧版本返回 409，不把未知版本当空目录。diff 默认比较 active 与其前一个 UUIDv7 版本，**不是**激活历史栈的上一个版本。

## 常见误解

- **误解：相同于任意历史产物都会 unchanged。** → 实际只比较当前 active 的摘要。
- **误解：上传 ready 就是搜索可见。** → 实际产物状态与处理状态独立，还取决于是否启用搜索。
- **误解：候选安装成功即可更新 Agent 内容。** → 实际需要最新处理轮整链成功，由 Finish 统一公开。
- **误解：回滚就是激活最近创建的旧 release。** → 实际消费激活历史栈，预发版本不会被选中。
- **误解：所有处理失败都应重跑 CI。** → 实际 transient 自动重试；内容错误才需要修正输入或手动重处理。

## 依据

- `.trellis/spec/backend/release-guidelines.md`：上传锁、状态、队列、Finish、回滚、恢复与保留协议。
- `.trellis/spec/backend/content-guidelines.md`：候选 manifest、Version 和公开读取身份。
- `.trellis/spec/backend/search-guidelines.md`：候选索引、完整标记和重试限制。
- `.trellis/spec/backend/cli-guidelines.md`：流式打包、等待与退出码。
- `internal/release/digest.go`、`internal/release/service.go`：摘要及 unchanged 判定。
- `api/openapi.yaml`：发布、rollback、diff 的响应与错误合同。
