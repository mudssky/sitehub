<!-- source: sitehub release  -->

# 内容适配与公开读取

内容流水线把一次发布分区成统一内容模型，生成候选目录，由搜索建立候选代次索引，最后由 `internal/contentreader` 的 Reader 在成功快照上公开读取。提取与生成位于 `internal/content`（`processor.go`、`sections.go`、`generate.go` 及适配器），公开选择与读取位于 `internal/contentreader`（`reader.go`、`select.go`、`markdown_select.go`、`directory_reading.go`）；两者通过 `internal/content/model` 的纯数据合同连接。

```


flowchart TD

    J["release Job"] --> M["ReadProcessingManifest 读取持久清单"]

    M --> AF["artifactfs 列出文件并执行条目预算"]

    AF --> AS["AssignFiles 最长规范目录前缀独占分配"]

    AS --> AD["extractInput 分派 Starlight 管线或五类适配器"]

    AD --> RS["model.Result 有界聚合与输出预算"]

    RS --> BM["buildManifest 校验文档与页面身份"]

    BM --> WG["writeGenerated 写 partial 临时目录"]

    WG --> IC["InstallContentWithMetadata 候选安装"]

    IC --> SI["search 读取候选 IndexInput 建索引"]

    SI --> FN["发布完成事务晋升公开成功指针"]
```

图 1：内容处理链从 Job 持久清单到候选安装与搜索读取；内容 Processor 自身不推进公开成功指针。

相关：[渲染协议与 llms 生成](https://mudssky.github.io/sitehub/wiki/concepts/content/rendering.md)、[搜索代次与语义查询](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[SQLite 状态与文件代次](https://mudssky.github.io/sitehub/wiki/architecture/storage/)、[发布、激活与恢复](https://mudssky.github.io/sitehub/wiki/workflows/releases/)、[CLI 与 MCP 接入边界](https://mudssky.github.io/sitehub/wiki/integrations/cli-mcp/)。

## 从产物到统一内容

### 分区分配与适配器

`content.Processor.Process` 先用 `releases.ReadProcessingManifest(ctx, job)` 读取本 Job 对应的持久发布清单，不能用站点当前激活版本代替；`Extract` 是同一提取路径的只读入口，不写内容目录或队列状态。`extract` 重新校验 `job.Dir` 必须等于 `releases.Directory(site, releaseID)`，并校验 renderer 导航声明。

`AssignFiles` 按最长规范目录前缀把文件独占分配给分区：`/a/` 不覆盖 `/ab/`，未覆盖文件忽略，非法分区路径不参与分配，根分区接收未被更具体分区拥有的文件。分派入口 `extractInput` 先看 `repopolicy.EffectiveRenderer`：Markdown 分区缺省走 Starlight 管线，`go-template` 走 `extractSection`；后者按 `Section.Type` 分派 html、markdown、starlight、openapi、storybook 适配器，未知类型报固定错误。

适配器只依赖纯 `internal/content/model`（`Document`、`Page`、`MarkdownSectionResult`），避免反向依赖 content 形成循环。`model.Input` 只暴露本分区已分配文件的读取闭包，`Input.Read`/`ReadHeader` 拒绝未分配路径；OpenAPI 显式 spec 可以跨分区追加授权单个站内文件（`authorizeSectionSpec`），外部引用始终禁止。读取预算（单文件 `MaxInputBytes` 8MiB、任务正文 `MaxReadBytes` 64MiB）与输出总量预算（`Result.Append` 的 10 万条/128MiB）在聚合层再次执行，内部调用或未来新适配器不能绕过。

### artifactfs 与 boundedparser 的受限读取

`internal/content/artifactfs` 是发布与公开读取共用的有界只读产物层。`OpenRoot` 拒绝非目录根、根链接以及打开期间被替换的目录（lstat 与 `root.Stat(".")` 必须 SameFile）；`Files` 不读正文、逐层用独立 `os.Root` 固定目录身份、按词典序返回全部普通文件，条目与深度预算外即失败，链接和特殊文件直接报错。`Read`/`ReadHeader` 逐层 lstat、子 Root、打开后再 SameFile 校验，Unix 上最终 open 为 `NONBLOCK|NOFOLLOW`；单文件解析预算 8MiB，整个提取任务的正文预算 64MiB 在成功读取后按实际字节扣减，`ReadHeader` 只读 512B 类型嗅探头且不占正文预算。

`internal/content/boundedparser` 包装 goldmark：`Parse` 以与默认完全相同的 parser/priority 构造，但在每个块/行内/段落转换器与 Reader 的分配入口计步（步数预算 `max(200000, 2×输入字节数)`），超限用私有 panic 值立即中止并恢复为 `ErrBudget`，其它 panic 继续上抛；`ParseMarkdown` 仅追加表格与任务列表扩展，并在调用上游插件前对表格补格和转义竖线扫描预付成本。链接图、链接投影和纯文本提取都复用这一预算边界，而不是各写一套解析器。

### Starlight 管线与链接图

`extractStarlight` 有两条输入路径：分区声明了 `renderer_artifact` 时 `loadPublishedRenderer` 读取发布包内 `.sitehub-renderer/` 前缀下的预构建结果（校验协议版本，并把逻辑 PageURL 重建到当前可信站点根）；否则 `buildRawStarlight` 把保留过滤后的源码复制进临时工作目录，交给 `renderermodel.Builder`（受管理 Node 进程或测试替身）。两条路径都汇入 `ExtractRendered`：从框架最终 HTML 提取 Agent/搜索正文，逐页校验规范路径归属本分区且唯一，synthetic 目录页可读但不伪造源文档或搜索条目；框架静态输出复制到散列前缀 `starlight/<hash>/public/`，并写 `starlight-route`（页面 HTML 与 Markdown 的同代映射）与 `starlight-asset`（源别名到输出路径）的不透明 JSON 元数据。

`linkRenderedPages` 只消费已清理正文导出的 Markdown 链接，且目标必须解析到真实渲染页；边数上限 100000，反链追加到存储页正文（`ReadingBytes` 不含反链，保证范围读取不把生成文本计入原正文）。无效与外站链接保留正文，只是不成为图边。公开关系图 JSON 由 `markdown_graph.go` 从完整反链构造（不用截断诊断，无首页目录不算页面节点），`WriteMarkdownGraph` 按可选站点前缀投影地址。

### 结构化适配器与 text 投影

OpenAPI、storybook 等结构化适配器通过共享的 `internal/content/text` 包投影：`text.Writer` 从结构字段同步生成 Markdown 页面与纯文本搜索正文（单页 8MiB 预算，超限静默停写并在 `Error()` 报预算错误），`text.Escape` 把用户文本降为单行字面量，`text.Source` 安全写发布注释；描述字段用 `PlainDescription` 在预算内经 goldmark/HTML AST 提取，props 类型、默认值等不作为 Markdown 渲染。

## 候选生成与安装

`generate` 先校验 `job.ContentDir` 必须是本代次候选目录，然后 `buildManifest` 做第二层验证：文档 `MarkdownURL` 必须映射到已生成页面且身份（站点、代次、分区、canonical）一致，Markdown 图与页面路径、分区挂载路由逐一检查冲突；成功统计记录实际引擎并剥离发布专用构建字段。随后 `buildDirectoryGeneration` 生成目录清单与 llms 文本，`writeGenerated` 把页面、`documents.jsonl`、llms、外壳、Markdown 模型与 1MiB 上限的 `manifest.json` 写入 `Job.ContentDir + ".partial.<uuid>"` 临时目录（全部 O\_EXCL 新建，输出名经 `validateGeneratedNames` 校验冲突），最后关闭 Root 并调用 `releases.InstallContentWithMetadata` 按 Job.Generation 原子安装候选。

安装只登记候选与候选元数据，不修改公开目录、成功元数据或成功指针；晋升由发布完成事务（`Finish`）在核对最新 generation 后执行，见[存储](https://mudssky.github.io/sitehub/wiki/architecture/storage/)。搜索 Processor 在内容之后运行，`content.OpenCandidateIndexInput` 读取本 Job 已安装候选，绝不回落上一成功正文；`IndexInput.Documents` 按 128MiB 总量与单行预算遍历 JSONL，逐条校验稳定 ID、正文哈希与同源 URL，并核对总数与各分区计数后才允许写完整标记。manifest `Version` 每轮生成独立（随机 UUID），用于区分同版本重处理；`GeneratorVersion` 单独标识生成格式。

## 公开读取的选择器

### 快照绑定

`contentreader.Reader` 位于 `internal/contentreader`，被 HTTP 页面 API、MCP 和托管共用。`WithSite` 实现 `hosting.Provider`：`releases.WithSiteFiles` 在短站点锁内提供当前产物、可选 `.content` 生成层与成功代次产物三个 Root，`withSnapshot` 校验 Root 仍对应预期目录（`verifyPublicRoot`），把 `DecodeManifest` 解出的成功统计与各 Root 绑定为 `hosting.Snapshot`。回调只选择并预开文件，正文 Prepare 与传输在锁外进行，调用方关闭文件；无统计的历史目录不作为生成层，坏统计按原错误（`ContentError`）隔离生成文件，不影响普通当前产物托管。`WithPreview` 走 `WithPreviewFiles`，只读取 alias 在同一租约中绑定的版本，不使用正式站点成功指针。

`Open`/`OpenPage` 把规范站内地址映射为 Markdown 资源：目录地址追加 `index.html.md`，普通页面追加 `.md`，路径不再二次 URL 解码；`/.md` 是虚拟根短地址，绝不落到产物的隐藏 `.md` 文件。`ReadPage` 与托管 `.md` 地址逐字节相同（`readPublicText` 上限 128MiB）；HTTP `getPage` handler 直接 `OpenPage` + `hosting.ServeAsset`，MCP `read_page`/`site_overview`/`section_overview` 复用同一 Reader。

### Overlay 一次选择

```


flowchart TD

    N["agent 地址"] --> DR{"目录 llms 地址"}

    DR -->|命中| DF["目录清单或锁外全文重组"]

    DR -->|未命中| MO{"Markdown 分区地址"}

    MO -->|是| SA["selectMarkdownAsset 只读成功代次"]

    MO -->|否| OV["overlayAgentAsset"]

    OV --> PR{"producer llms=artifact 清单"}

    PR -->|命中| PA["当前产物直接读取"]

    PR -->|未命中| GA{"短 Markdown 地址"}

    GA -->|产物自带| AA["当前产物资源"]

    GA -->|产物缺失| GC["成功内容 pages 或生成清单"]

    GC -->|全部缺失| FB["当前产物回落"]

    OV -->|选择后缺失| EN["ErrOverlayNotFound"]
```

图 2：Overlay 的选择顺序；选择一旦完成即禁止外层按原名回落。

`Overlay` 在 Provider 回调内一次选择完毕，禁止 handler 再按原名打开文件旁路：`overlayAgentAsset` 把选择后的 `fs.ErrNotExist`（`ErrRepositoryNotFound` 除外）统一改写为 `hosting.ErrOverlayNotFound`；`ErrRepositoryNotFound` 进一步禁止用当前产物的 `404.html` 替代仓库分区的成功页面。非 Markdown、非清单地址直接 404。

生成内容的 producer、生成与回落顺序：

- `llms=artifact` 的 producer 清单按分区地址直接读当前产物；唯一非根 producer 分区可在同一选择器中提供根 llms alias。
- 仓库（repository 路由）的 llms 地址绑定成功代次：producer 清单读 `SuccessfulArtifactRoot`，生成清单读生成层；候选切换分区类型时不能借回落公开新文件。
- 普通短 Markdown 地址优先保留 producer 自带文件；生成页面从成功内容的 `pages/` 读取，并兼容旧目录首页别名（`<stem>/index.html.md`）。
- 生成清单地址经 `generatedListAddress` 确认（`/_root/` 被占用时根清单挂 `/_root/root/llms.txt`）。

生成内容可来自不同于 current 的最后成功发布：`generatedVersion` 由成功内容 version、成功 release、当前 release 与处理状态拼接（预览再加 alias 与过期时间），作为 ETag 输入；`ContentVersion` 为空的旧目录不伪造基于 release UUID 的版本。`fallbackNotice` 在正文首个换行后注入 HTML 注释，注明处理中/失败并使用某 release 的最后成功代次。

### Markdown 与目录阅读

Markdown 分区通过 `markdown_select.go` 的专用逻辑处理，不能套用 HTML 的地址假设：`selectMarkdownAsset` 只用成功统计与 `SuccessfulArtifactRoot`，普通短地址先保留 producer 自带 Markdown，缺失时只读真实成功生成的页面（README 目录别名需同代晋升标记确认），绝不混入 current 字节或回落原始源 Markdown；go-template 页面读同代外壳 HTML（散列文件名），仓库路由额外支持 `_sitehub/files/` 预览外壳与已发布资源流式读取（不套生成文本预算）。Starlight 分区先查 `starlight-route`/`starlight-asset` 元数据，再在同代 `public/` 前缀下找页面、资源与框架 404 页。

目录阅读独立成层：`directoryReading` 只处理真实生成目录（非分区根、非 artifact 模式）的 `llms.txt`/`llms-full.txt`。`llms.txt` 直接服务 descriptor 对应清单；`llms-full.txt` 需要全文标记，并在锁外 `Prepare` 用 descriptor + 共享正文包按每页偏移重组（偏移越界即失败），限额取 `agent.full_text_max_bytes`，结果按内容 version+目录+限额键缓存在 64 条/8MiB 的进程内缓存，缓存键为空（旧目录）不缓存。

### llms 与 design 投影

根分区清单地址按 `/_root/` 是否被占用选择 `/_root/llms.txt` 或 `/_root/root/llms.txt`；站点入口 `llms.txt` 是有界目录，公开读取时按可信规范域名（`DefaultOrigin` → `PublicOrigin`）投影链接并重算 8KiB 预算，超限只省略完整分区行并追加固定提示，producer 清单不套用生成预算也不被改写。`configureMarkdownList` 把产物中已保留的 Markdown 短地址纳入清单适配；`configureDesignList` 对比生成清单与产物的 `design.md` 存在性，把差异适配进 llms 正文并把设计状态并入缓存身份；仓库根的 `design.md` 按普通文档处理，不能经设计入口绕过搜索排除。

## 托管传输约束

`hosting.Handler.ServeSite` 只接受 GET/HEAD，复用 `http.ServeContent` 提供 Range、HEAD 与条件请求；ETag 由 `Asset.Version` 与实际资源名共同散列，`Version` 为空则不发 ETag。Overlay 选择出的资源带 `NoCache`，Markdown 外壳 HTML 套用仅放宽门户 `md-shell/` 与主题资源的 CSP；路径托管把 `MountPrefix` 与转换规则并入缓存身份，`mountBody` 在读取租约外重写 html/css 引用，失败回退原文件。`selectAsset` 先走 Overlay，`Asset.RedirectPath`/目录斜杠归一化产生 301；Overlay 未命中才回落产物 `404.html`。路径、隐藏文件（首段点号除 `.well-known`）、符号链接与受限根由 hosting/content 的安全打开逻辑处理，不在 HTTP handler 新增直接拼接路径的旁路；名字类错误（ENOTDIR、ENAMETOOLONG、路径逃逸）归一为 404，不刷 ERROR 日志。

预览入口强制 `no-store`，快照层把 release、alias 与过期时间并入版本身份，生成链接投影到预览 URL，绝不混入正式站点的成功正文或地址。

## bundled 只读投影

内置文档以固定站点名 `sitehub-dev`（`hosting.BundledDocsSite`）随镜像交付：`OpenBundledDocs` 读取可执行文件旁 `bundled-docs/` 的 `version.json` 与 `sitehub.json` 并计算整目录摘要，目录缺失时保留普通二进制行为，读取失败阻止启动。`BundledDocs.WithSnapshot` 在短回调内提供只读文件能力；`Reader.WithSite` 仅在站点未登记或无激活版本、且站点为 `sitehub-dev` 时回落到 bundled 快照，可见性沿用站点快照，非公开一律 404。`BundledMetadataFor` 只为无正式发布的公开站点投影内置元数据（标题等取站点登记值），管理员也不绕过私有限制。

构建期 `content.ExtractBundledArtifact` 复用真实处理器的分区归属与适配器（注入已完成的 Markdown 渲染，避免构建期再启动 Node）；`OpenBundledIndexInput` 校验版本匹配、`documents.jsonl` 的 SHA-256、文档数上限并重新解码 manifest 后才返回 `IndexInput`，文档 URL 用占位地址 `BundledOrigin` 建立并在读取时投影到当前门户地址；`BuildBundledManifest` 复用发布生成的验证但去除发布身份与随机构建时间。搜索把该 nonce 作为 bundled 代次 version，在与其他站点同一 ReadTx 的成功选择中参与查询，未晋升镜像不影响正式来源。

## 扩展入口与测试

新增分区类型应联动：`api/schemas/sitehub.schema.json`（清单 schema）、`internal/publishcfg`（配置校验与组装）、适配器与 `internal/content/model`、`extractSection` 分派、生成（`generate.go`、目录/外壳/图输出）与读取选择器（`select.go`、`markdown_select.go`）；涉及公开枚举时还需同步 `api/openapi.yaml` 并运行 `pnpm gen` 重新生成代码。调整 llms 形状或预算时同步 `internal/llms` 与读取侧投影。

样例提取用适配器的 golden 测试；跨层行为看：

- 提取与生成：`internal/content/sections_test.go`、`processor_test.go`、`generate_test.go`、`index_input_test.go`、`llms_test.go`、`starlight_pipeline_test.go`、`starlight_links_test.go`、`markdown_graph_test.go`、`shell_generation_test.go`、`markdown_generation_test.go`、`pr49_manifest_budget_test.go`；
- 受限读取：`internal/content/artifactfs/files_test.go`、`read_test.go`、`pr49_header_test.go`、`internal/content/boundedparser/parse_test.go`、`markdown_test.go`；
- 公开读取：`internal/contentreader/reader_test.go`、`reader_security_test.go`、`root_layering_test.go`、`agent_addresses_test.go`、`markdown_review_test.go`、`shell_select_test.go`、`repository_routes_test.go`、`preview_test.go`、`directory_reading_test.go`、`project_links_test.go`；
- 托管：`internal/hosting/static_test.go`、`static_security_test.go`、`portable_mime_test.go`、`mount_body_test.go`、`shell_test.go`。

关联：[快速开始](https://mudssky.github.io/sitehub/wiki/quickstart/)、[搜索](https://mudssky.github.io/sitehub/wiki/concepts/search/)、[渲染协议与 llms 生成](https://mudssky.github.io/sitehub/wiki/concepts/content/rendering.md)、[发布、激活与恢复](https://mudssky.github.io/sitehub/wiki/workflows/releases/)。


## Backlinks

- [SQLite 状态与文件代次](/sitehub/wiki/architecture/storage/)
- [概念](/sitehub/wiki/concepts/)
- [搜索代次与语义查询](/sitehub/wiki/concepts/search/)
- [CLI 与 MCP 接入边界](/sitehub/wiki/integrations/cli-mcp/)
- [配置加载与发布清单](/sitehub/wiki/operations/configuration/)
- [代码导航与改动入口](/sitehub/wiki/quickstart/)
- [发布、激活与恢复](/sitehub/wiki/workflows/releases/)
