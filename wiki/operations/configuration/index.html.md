<!-- source: sitehub release  -->

# 配置加载与发布清单

## 四种输入不要混用

| 输入 | 所有者 | 用途 |
|---|---|---|
| 服务 TOML、SITEHUB\_\*、serve flags | internal/config | 监听、数据目录、域名、搜索、认证、主题 |
| server/token 客户端变量及 flags | internal/config/client.go | CLI 到远端服务的连接与认证 |
| 仓库 sitehub.yaml | internal/publishcfg | 把多个本地构建目录组装为发布归档 |
| 产物根 sitehub.json | internal/release + api/schemas/sitehub.schema.json | 服务端持久化和内容处理使用的公开分区清单 |

## 服务配置的合并与校验

优先级为默认值 &lt; TOML &lt; 环境变量 &lt; 显式 flag。只有 Changed flag 参与合并；–config 优先于 SITEHUB\_CONFIG，均未提供则不自动发现 TOML。

每层在合并前独立严格检查键和类型，高优先级的正确值不能掩盖低层错误。各层已按字段目录完成类型转换，合并完成后 decodeStrict 仍以 mapstructure 关闭 WeaklyTypedInput、开启 ErrorUnused 解码到最终 Config，作为键名与类型的最后一道防线；mapstructure 错误只保留字段名（“invalid type”），不回显值。最终 normalize、读取 secret、业务校验全部完成才返回 Config；错误以 ErrInvalid 汇总。Config 的 koanf 标签派生目录、普通环境变量与来源报告，新增字段先改结构体，再补默认值与业务校验。

普通键 a.b\_c 映射为 SITEHUB\_A\_\_B\_C：双下划线分层，单下划线保留。未知配置变量会报错；SITEHUB\_SERVER、SITEHUB\_TOKEN 等合法客户端变量不进入服务配置树。

| 配置组 | 关键字段与后果 |
|---|---|
| 顶层与 log | listen、data\_dir、public\_url、log.level/format；data\_dir 要求绝对路径 |
| hosting | base\_domain、site\_domains、immutable\_prefixes；base\_domain 无安全默认值 |
| limits / retention | upload\_bytes、extracted\_bytes、files、releases；解包预算包括新增目录成本 |
| meilisearch | url、api\_key\_file；URL 为空禁用聚合搜索 |
| search.embedder | source、url、model、dimensions、api\_key\_file、document\_template、max\_bytes |
| auth / themes / agent | admin\_token\_file；default/presets；full\_text\_max\_bytes |

配置域名在启动时同步；API 不能删除 config 来源的域名。Config.SiteURL 提供基础站点地址，规范域名选择由 domains 服务负责。不要从入站 Host 推导公开链接。

## secret 与来源报告

三类固定服务 secret 分别为 SITEHUB\_MEILISEARCH\_\_API\_KEY、SITEHUB\_AUTH\_\_ADMIN\_TOKEN、SITEHUB\_SEARCH\_\_EMBEDDER\_\_API\_KEY，也可由对应 api\_key\_file/admin\_token\_file 指向文件；git.credentials..token 与 git.credentials..token\_file 走同一机制（readSecrets 委托 readGitSecrets）。直接值与文件来源互斥，明文不能写入 TOML 或普通合并树；secret 结构体字段带 koanf:“-”，不参与配置目录与严格解码。

readSecrets 按固定顺序处理三组 secret，并把结果写入 SecretEntry{Key, Configured, Source, WeakFileMode}：环境值与对应 \*\_file 同时给出即报错；只给环境值直接写入目标字段并记 Source=env；只给文件则读取后记为 `<路径键来源>_file`（例如 env\_file）。值本身不进入合并树与来源报告。

secret 文件上限 maxSecretFileBytes=64 KiB，只 TrimRight 掉末尾 CR/LF，空文件拒绝；权限对 group/other 开放只标 WeakFileMode 告警而不拒绝（Kubernetes 0644、swarm 0444 是合法挂载默认），由启动日志提示收紧到 0600。来源报告只输出配置与否和来源类别；普通配置报告包含最终值与来源。读取错误可能标明配置文件路径，但不应泄漏凭据正文。

管理客户端独立按环境 &lt; 显式 flag 加载 server/token；显式 –token-file 覆盖环境认证来源，否则 SITEHUB\_TOKEN 与 SITEHUB\_TOKEN\_FILE 互斥。URL 不允许凭据、query、fragment；token 不进入 JSON。Agent 命令的 public\_url 回退例外见[CLI/MCP](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)。

## 发布配置如何变成清单

sitehub.yaml 顶层为 site、title、description、tags、sections、nav；每个 section 可用 path、type、title、description、spec、llms、search、from、routing、publish、search\_exclude、components、renderer、astro\_config、index\_files、directory\_pages。from 是相对配置目录的本地目录映射，编码 manifest 时被删除（json:“-”），服务端不接收本地路径。

publishcfg.Load 严格读取不超过 1 MiB 的单文档 YAML：拒绝未知键、重复字段、anchor/alias 与错误节点类型，要求 1–64 个分区；错误用 ValidationError 携带字段与 YAML 行号，未知键名经有界转义（截断到 100 rune 并 QuoteToASCII），从不回显 YAML 字段值。Load 返回 Plan{Site, Directory, Manifest, Mappings, Nav}；每个 Mapping{From, Prefix, Type, Title, Routing, Publish, SearchExclude, Renderer, AstroConfig, IndexFiles, DirectoryPages} 把配置目录相对 From 的内容映射到产物相对 Prefix（根分区 Prefix 为空）。from 只接受配置目录内的相对目录路径（filepath.IsLocal、无反斜杠与 NUL），Load 本身不复制产物；打包阶段 publishpack 经 Plan.OpenDirectory 重新打开配置目录并用 os.SameFile 核对身份，防止 Load 之后目录被替换导致路径逃逸。

生成清单先用共享的 api/schemas/sitehub.schema.json 校验：sections 1–64；$defs 中 path\_patterns 约束最多 64 个 1–1024 字符模式，repository\_publish 支持 mode auto|allowlist 加 include/exclude/prototype\_paths，repository\_components 支持 backtop.enabled 与 table\[{match,columns}]（仅 markdown 分区）。分区 type 限 starlight/storybook/openapi/html/markdown，llms 限 generated|artifact（缺省 generated），components 与 renderer/astro\_config/index\_files/directory\_pages 的 if/then 交叉约束也在 schema 中声明。

服务端 release 从 api.ManifestSchema() 编译内嵌 schema（urn:sitehub:manifest），清单字节上限 manifestBytes=1 MiB；读取时补充 schema 之外的服务端检查——path 唯一性、path/spec 的 2048 UTF-8 字节限额（新写入生效）与 repopolicy 跨字段仓库策略复核。spec 指向站内资源，上传校验不检查引用存在性；openapi 分区在内容处理阶段经 authorizeSectionSpec 授权后由适配器读取，缺失引用使该次发布处理失败。

归档未携带 sitehub.json 时，ReadManifest 回退为单个 html 根分区（分区与站点标题取调用者传入的登记标题；生产上传路径传空字符串）。release.Manifest 的 Title/Description/Tags 是 *string/*\[]string 指针，保留“缺省”与“显式值”的差别；Section 是 manifest.Section 的类型别名，与打包、提取、托管共享同一分区声明。激活时 mergeMetadata 只用非 nil 字段覆盖登记元数据，nil 字段保留登记值；显式声明的字段从此成为“产物管理”，控制台 UpdateSiteMetadata 修改它们会得到 FieldManagedByArtifactError。不要在解码阶段把缺省字段自动补为空值。

```


flowchart TD

    Y["sitehub.yaml"] --> L["publishcfg.Load 严格校验"]

    L --> P["Plan 携带 Mappings 与 Manifest 字节"]

    P --> O["publishpack.OpenPlan 经 OpenDirectory 核对目录身份"]

    O --> A["可复现 tar.gz 附加 sitehub.json"]

    A --> U["服务端解包与上传准备"]

    U --> Q{"sitehub.json 存在"}

    Q -->|"缺失"| F["回退单一 html 根分区"]

    Q -->|"存在"| R["ReadManifest 按 schema 与 repopolicy 校验"]

    R --> M{"激活时的元数据合并"}

    M -->|"清单显式提供"| OV["覆盖登记 title 与 tags"]

    M -->|"清单缺省"| KP["保留站点登记值"]
```

图：仓库 sitehub.yaml 经 publishcfg 生成无本地路径清单，打包上传后由 release 服务端校验并在激活时合并元数据。

清单与归档的落盘位置和目录布局见[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)。

## 改动入口与验证

新增服务键看 config.go/load.go/report.go 及 config 测试；新增发布字段看 publishcfg/config.go、manifest schema、release/manifest.go 及 CLI 打包。公开契约变化后 `pnpm gen`。

重点测试：`internal/config/` 的严格加载、secret、来源与客户端测试；`internal/publishcfg/` 的配置验证测试；`cmd/sitehub/publish_config_test.go`、`pack_config_test.go`；`internal/release/` 清单与元数据测试。

关联：[发布](https://mudssky.github.io/sitehub/wiki/workflows/releases/)、[内容](https://mudssky.github.io/sitehub/wiki/concepts/content/)、[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)、[CLI/MCP](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)、[快速开始](https://mudssky.github.io/sitehub/wiki/quickstart/)。


## Backlinks

- [运行时组装与 HTTP 边界](/sitehub/wiki/architecture/runtime/)
- [SQLite 状态与文件代次](/sitehub/wiki/architecture/storage/)
- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [前端扩展与质量门禁](/sitehub/wiki/development/frontend-quality/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [运维](/sitehub/wiki/operations/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
