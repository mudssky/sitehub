<!-- source: sitehub release  -->

# 路线图

本页以当前 main 的代码、规范与验收记录为准。已开 PR 的工作与进行中的接入单独列出；任务 slug 用于在仓库 `.trellis/tasks/` 或归档目录定位来源，不是发布日期承诺。

## 已交付

| 能力 | 当前状态 | 来源任务或 PR |
|---|---|---|
| tag 搜索范围、MCP 多选、结构化查询、匹配策略与按页面分组 | REST/MCP 合同与代码已实现 | `10-17-docs-search-scoping` R1–R3；#25 |
| `sites`、`search`、`read`、`overview` | 只读 CLI，含项目配置默认范围与 JSON 输出 | `10-17-docs-search-scoping` R4 |
| `sitehub mcp`、`sitehub setup` 与源码安装 CLI | 已交付；实例 Skill 和默认连接可通过 setup 配置 | `10-17-docs-search-scoping` R8–R9、`11-27-sitehub-onboarding` |
| 全局共享 skill | 已在 agent-skills 发布；MCP 或 CLI 均先限定范围，再搜索和逐页读取 | `10-17-docs-search-scoping` R6 |
| 根页面 canonical Markdown 地址与域名校验提示 | 根页面新链接使用 `/index.html.md`；空正文搜索故障已修复 | `10-17-review-debt`；#29、#30 |
| 根 llms 分层 | 站点目录最多 8 KiB，列简介、设计入口与分区链接；根分区清单独立 | `10-17-docs-search-scoping` R7；#42 |
| setup 配置写入安全 | 保留权限与数字精度，写入前比较快照；操作前仍须退出宿主 | `10-18-setup-json-write-safety` |
| Markdown 分区与完整 HTML 外壳 | 已交付解析、双链、目录/TOC/反链、断链诊断、搜索、Markdown 与独立 HTML 页面；外壳含主题、导航、关系图与正文增强 | `10-17-markdown-sections`、`10-19-markdown-html-shell`；#74–#79、#81、#82 |
| 命名预览通道 | 独立 alias、TTL、预览发布与 list/delete；不进入正式激活历史或聚合搜索，尚未自动接入 PR 发布 | `10-17-preview-channel` |
| 在线备份与离线恢复 | admin 一致快照下载、离线 restore 与测试实例冷恢复演练已完成；索引从已发布内容回填 | `10-17-backup-restore` |
| 混合语义搜索与相关文档 | 可选 embedder，支持 keyword、hybrid、semantic；整查询计划降级并报告 `mode_used` / `degraded_reason`，REST 缺省仍为 keyword | `10-17-docs-semantic-search`；#38 |
| 语义搜索效果评估 | 2026-10-21 已完成中英文查询评估；负责人决定 MCP / CLI 缺省 hybrid 0.5（已由 #120 交付） | `10-17-docs-semantic-search` R5，`research/eval.md` |
| 语义搜索可靠性与 Agent 默认 hybrid | 缺向量的公开代次在 provider 恢复后自动补齐（与既有回填互斥、不重复计费）；降级原因区分 `semantic_rate_limited` / `semantic_cooling_down`；MCP 与 CLI 缺省 hybrid 0.5，门户与 REST 缺省仍为 keyword | `10-21-semantic-reliability`；#120 |
| 门户搜索与项目范围 | 范围条、语法标签、斜杠命令、帮助卡、按页面合并和混合开关已接入；项目与站点取并集，项目分面的辅助请求固定 keyword | `10-17-docs-search-scoping` R5 / R5b；`10-17-search-ui-components` |
| 范围方案示例 | 按真实站点标签生成，避免固定项目示例与实例数据不符 | #101 |
| 管理控制台 | token 登录，站点/版本/元数据/域名/预览/删除管理，token 管理与实例状态已交付 | `10-19-admin-console-backend`、`10-19-admin-console-frontend`、`10-20-admin-console-followups` |
| 登录限流 | 按来源前缀分桶，不让一个来源耗尽所有来源的登录预算 | `10-21-login-limiter-buckets`；#100 |
| 删除站点验收 | Claude 已完成 `sitehub-smoke` 备份后删除、公开面/数据面核对与同名重新登记；真实 Meili 删除退休集成已有通过记录 | `10-19-admin-console` PRD 2026-10-21 验收记录；`10-21-delete-site-search-integration` |
| 代码 Wiki 两种发布形态 | `/wiki/` 是可搜索、可直接链接、Agent 可读的人读入口；`/openwiki/` 是不参与搜索的 OpenWiki 原样图谱；`/prototypes/` 也不参与搜索 | `10-19-openwiki-publish` R1–R6；#71、#72、#78 |
| 发布后分区入口巡检 | dev-site 发布 ready 后核对当前版本，再逐个请求全部分区入口（含 `/wiki/`），有界重试后汇总所有非 200 并让 workflow 失败；2026-10-23 首个 main run 六个入口全部 200 | `10-19-openwiki-publish` R7；#118 |
| OpenWiki Agent 对比评估 | 2026-10-21 完成：4 个真实任务、有无 wiki 各跑一次，结论正确性一致（8/8），核心文件覆盖 27/27 对 26/27；有 wiki 组每任务多读约 5 个文件、多约 1.2k token，耗时持平。收益在跨层任务的覆盖面，暂不推广到其他项目，先在 sitehub 日常使用中观察 | `10-19-openwiki-pilot`，`research/agent-comparison.md`；#108 |
| 临时 sitehub 本地预览 | `sitehub preview --mode sitehub` 在本机起一次性完整 sitehub（门户、llms、MCP），`--search` 只连本机 Meili、用临时索引并在退出时删除；`publish --preview-branch` 用分支名作预览别名，`--open` 发布后打开浏览器 | `10-23-local-temp-sitehub`；#129 |
| 本地快速预览与 dev 模式 | `sitehub preview` 直接托管 `sitehub.yaml` 的全部或部分分区（`--section`），`sitehub dev` 监听变化自动刷新、出错保留上一代；无需服务端、token 或 Meili，默认不建索引、不生成 llms；`--host` 可开放给局域网 / tailnet，主机名访问时站点与门户占相邻两个端口 | `10-23-local-fast-serve`、`10-23-local-preview-remote-access`；#125、#127 |
| 站点可见性（私有站点） | 站点可设 private：未授权者在托管 Host（含预览与额外域名）、门户、搜索、llms、MCP 中都看不到；`site:<name>:read` 授权，浏览器经门户一次性票据换站点会话，两步退出同时退出门户。显式无效 Bearer 读公开内容一律 401。2026-10-24 线上与真实浏览器验收通过；SSO（Gitea OAuth2）后续接入 | `10-24-site-visibility`；#132 |
| 增量上传 | `sitehub.yaml` / 带清单目录发布按当前版本逐文件 SHA-256 协商，只传变化文件，服务端硬链接复用并核对复用文件摘要；不支持或基准不可用时回退整包。线上只改一个文件时上传 264 B（整包 270,633 B），摘要一致 | `10-24-incremental-upload`；#133 |
| Git 同步 | 站点登记公开或凭据绑定 hosts/sites 的 Git 来源，服务端 go-git 浅拉取、只导出 `--path` 子树的 markdown / html 分区，按新提交发布；永不执行仓库代码，手动回滚不会被同一提交撤销。线上已对内网 Gitea 开启（5m 轮询） | `10-24-git-sync`；#134 |
| 测试稳定性与 10-24 评审遗留 | httpapi 独立夹具并行化，`go test -race ./...` 恢复默认包时限（httpapi 单独 race 284s → 69s）；写进度续期改用 synctest 虚拟时间验证；UI story 在初始化阶段预载无障碍引擎。Git 同步的显式 IP 例外绑定端口、pack 预算随 `max_bytes` 收紧、已登记来源每次同步按当前策略复核；增量上传复用后基准变化时回退整包；站点 Cookie 说明页提供安全重新登录入口 | `10-24-stability-followups`；#137 |
| CI 候选晋升与范围感知 lane 接入 | 同仓 PR 写入候选镜像，FF 合并的 main 直接晋升同一 digest、不重复构建；非 FF 合并未命中时回退完整构建。qa / publish-action 两条 lane 按改动范围启用，仅 `web/src/**`、`apps/dev-docs/src/**` 可只跑 qa，未登记路径全量，main 补跑 PR 未验证的 lane；每日自然 schedule 全量质量与本地镜像冒烟，不发布不部署。提速收益未评估（负责人 2026-10-26 豁免三轮耗时对比）。本地提交前仍须完整 `pnpm qa` | `10-22-ci-product-adoption`；#112–#116 |
| 本站发布与基础托管 | 已随 main 自动发布六个分区；发布、差异、回滚、域名与主域名、五种适配器和公开读取均可用 | `10-17-sitehub-dev-site`、`10-16-publish-observability`、`10-16-site-domains`；`sitehub.yaml` |
| Git 仓库建站与发布文件规则 | 公开或凭据绑定的 Git 仓库整库建站；repopolicy 按 include/exclude 与保留路径裁决发布文件，防止 `sitehub.yaml`、`.env` 等进入产物 | `11-06-git-knowledge-site` |
| 单端口路径托管 | `hosting.mode = "path"`：站点托管在门户同源 `/s/<site>/` 下，`base_domain` 不使用；无通配域名与证书也能部署 | `11-06-git-knowledge-site` |
| 默认 Starlight 渲染知识库 | markdown 分区缺省使用 Starlight 渲染，`renderer = "go-template"` 显式保留旧引擎 | `11-09-starlight-default-renderer` |
| 目录阅读菜单与返回顶部 | 生成的目录页提供阅读菜单与返回顶部交互，`directory_pages` 配置控制 | `11-09-directory-agent-reading` |
| SVG 提取隔离与 md-shell 迁移 pele | HTML/Starlight 提取丢弃整个 SVG 子树；浏览器渲染迁移 pele 1.9.1，ShellVersion 3 / GeneratorVersion 6 | `10-27-svg-extraction-pele-mdshell`；#151 |
| 项目级 skill 端点与 well-known 发现索引 | 站点提供 SKILL.md 端点与 `/.well-known/` 发现索引；SKILL.md 带 YAML frontmatter，`npx skills add` 可识别 | `11-12-sitehub-skill-endpoint` |

使用入口见 [搜索](https://mudssky.github.io/guide/search/)、[CLI](https://mudssky.github.io/guide/cli/) 和 [MCP](https://mudssky.github.io/guide/mcp/)。

## 进行中与待验收

| 工作 | 状态与边界 | 来源任务或 PR |
|---|---|---|
| OpenWiki 增量 CI | 负责人 2026-10-20 暂缓；当前 Wiki 不随每次代码提交自动增量更新 | `10-19-openwiki-incremental` |

## 后续方向

| 方向 | 当前约束 | 来源任务 |
|---|---|---|
| 内嵌搜索后端（零依赖关键词模式） | 未排期。目的是让 sitehub 不部署 Meilisearch 也能提供关键词搜索（他人自托管、`sitehub dev` 本地预览）；语义 / 混合检索与拼写容错仍只由 Meilisearch 提供。可选方案见下文 | 未建任务（2026-10-25 负责人决定先登记方案） |

### 内嵌搜索后端的可选方案

现有搜索层通过 `internal/search` 的 `Index` 接口访问索引（设置、写入、等待任务、删除代次、多路查询、核对代次、健康检查），Meilisearch 是其中一个实现。内嵌方案就是再提供一个进程内实现，REST、MCP、门户与 CLI 的合同不变。

| 方案 | 做法 | 优点 | 代价与风险 |
|---|---|---|---|
| A. SQLite FTS5 | 独立 db 文件存记录与 FTS5 表；BM25 排序；分面用 `GROUP BY`；片段用 `snippet()` | 不新增依赖（已用纯 Go SQLite）；备份可并入现有快照 | 默认分词器不切中文、trigram 查不到两字词，需写入前自行做中日韩二元组切分；须与主库隔离，避免写锁争用 |
| B. Bleve | 纯 Go 全文索引库，独立索引目录 | 自带中日韩二元组分析器、分面与高亮 | 新增依赖与索引目录，备份恢复要扩展；向量检索需 cgo，不采用 |
| C. 浏览器端索引（Pagefind / MiniSearch 等） | 构建或处理阶段生成静态索引，门户在浏览器里检索 | 服务端零计算 | REST、MCP、CLI 用不了；Storybook、OpenAPI、Markdown 分区要自行生成索引；私有站点的索引无法按授权裁剪。只适合作为门户的补充，不作为后端替代 |

共同工作：把现在拼成 Meilisearch 语法的过滤条件改为结构化表示，再由各后端翻译；把搜索集成测试改为两个后端都必须通过的一致性测试；配置上以 `meilisearch.url` 为空时是否启用内嵌后端作为开关。倾向 A 或 B，C 不作为后端方案。

备份恢复的运行态边界另见 [部署形态与运维](https://mudssky.github.io/design/operations/)。

## 依据

- `.trellis/tasks/archive/2026-10/10-17-post-mvp-queue/research/completion.md`：早期队列交付记录。
- `.trellis/tasks/archive/2026-10/10-17-docs-search-scoping/`、`10-17-sitehub-dev-site/`：搜索与文档站原始范围。
- `.trellis/tasks/archive/2026-10/10-17-docs-semantic-search/research/eval.md`：2026-10-21 效果评估与默认模式决定。
- `.trellis/tasks/archive/2026-10/10-19-markdown-html-shell/`：已交付外壳的设计与实施记录。
- `.trellis/tasks/archive/2026-10/10-19-admin-console/prd.md`：删除验收和真实 Meili 集成的追加记录；旧待办已被文末验收更新。
- `.trellis/tasks/archive/2026-10/10-19-openwiki-publish/prd.md`、`10-19-openwiki-pilot/`：代码 Wiki 发布、入口巡检与 Agent 对比评估。
- `.trellis/tasks/archive/2026-10/10-21-semantic-reliability/`：语义搜索可靠性、降级原因与 Agent 默认 hybrid 的交付与验收记录。
- `.trellis/tasks/archive/2026-10/10-23-local-site-preview/` 及其子任务：本地快速预览、dev 模式、局域网访问与临时 sitehub 的设计、实施与验收记录。
- `.trellis/tasks/archive/2026-10/10-13-sitehub-mvp/`：Git、增量上传与团队阶段早期规划。
- `.trellis/spec/backend/`：CLI、搜索、Agent、内容处理、发布与备份恢复的当前合同。
