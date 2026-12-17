<!-- source: sitehub release  -->

# 内容适配器

这一章回答：同一次发布中的 HTML、组件清单、接口规范和 Markdown，怎样变成可以读取与检索的内容？承接[发布流水线](https://mudssky.github.io/design/pipeline/)，本章打开 content 处理器内部；分区字段与 Document 字段定义仍以[站点与分区模型](https://mudssky.github.io/design/model/)为入口。

## 五个适配器，不是五套流水线

| type | 实际输入与正文来源 | Document 粒度 | 生成的 Markdown（相对 `pages/`） | 人读地址 |
|---|---|---|---|---|
| `html` | 分区内 `.html`，选择 DOM 正文 | 每页 page，加 h2/h3 heading | 原文件名加 `.md` | 原 HTML 页面；有源 id 才附标题片段 |
| `starlight` | 构建后的 HTML，优先 Starlight 正文选择器 | 同 HTML | 同 HTML | 原 Starlight 页面及锚点 |
| `markdown` | `.md` 源目录，解析 AST 与链接 | 每页 page，加全部级别标题 heading | canonical 目录下的 `index.html.md` | sitehub 生成的目录式 HTML 地址 |
| `storybook` | 分区内 `manifests/components.json`，v0 组件清单 | 每组件一个 component | 分区下 `components/<id>.md` | `?path=/docs/<id>--docs` |
| `openapi` | `spec` 指定的单个 YAML/JSON 规范 | 每 operation 一个 operation | 分区下 `operations/<id>.md` | 分区页面的 Scalar operation 锚点 |

heading 只增加搜索文档，不另外生成 Markdown 页面。内部 `MarkdownURL` 绑定实际生成文件；对外短地址及三层 llms 目录见[Agent 入口](https://mudssky.github.io/design/agent/)，不要把人读 URL 和 Markdown URL 混用。

查看 Mermaid 源码

```mermaid
flowchart TB
  Manifest[分区清单] --> Files[分配产物文件]
  Files --> Dispatch[按 type 分派]
  Dispatch --> HTML[html]
  Dispatch --> Starlight[starlight]
  Dispatch --> Markdown[markdown]
  Dispatch --> Storybook[storybook]
  Dispatch --> OpenAPI[openapi]
  HTML --> Result[统一 Result]
  Starlight --> Result
  Markdown --> Result
  Storybook --> Result
  OpenAPI --> Result
  Result --> Generate[生成完整候选]
```

文件归属规则见[分区路径](https://mudssky.github.io/design/model/)；OpenAPI 仅额外获准读取显式 `spec` 指向的产物内文件，不因此获得任意文件或网络读取能力。`search: false` 不跳过适配器：页面照常生成，但 Documents 被丢弃。

## 输入、三类输出与预算

统一签名是 `Extract(ctx, model.Input) (model.Result, error)`。输入携带本轮 site、ReleaseID、稳定 SiteURL、站点标题、Section 和已分配 Files；正文经 `Input.Read`，图片头经 `Input.ReadHeader` 读取，两者都校验文件授权并响应取消。适配器不写盘、不修改数据库状态，安装与晋升仍属于发布链。

| 输出 | 用途 |
|---|---|
| `Documents` | 搜索输入；粒度由适配器决定 |
| `Pages` | 完整 Agent Markdown，Path 相对 `pages/` |
| `MarkdownSections` | 仅 Markdown 适配器提供：导航、正文安全片段、TOC、链接、反链与诊断，供生成外壳使用 |

单文本文件最多 **8 MiB**，一轮产物正文读取合计 **64 MiB**；图片仅读取最多 **512 字节**头部，不以整张图片替代嗅探。Result 中 Documents 与 Pages 各最多 **100000 条**，输出累计最多 **128 MiB**，按实际 JSONL 编码、Markdown 与页面模型计费；最终生成器还对完整生成内容执行预算检查。预算不是允许解析器无限展开的许可证。

格式、必需文件、身份冲突、解析或输出超限等 `InputError` 是**内容错误**，不是可以靠自动重试修好的输入。普通 I/O 故障和取消不能笼统改写成内容错误；错误分类与失败后的公开版本规则只在[流水线失败矩阵](https://mudssky.github.io/design/pipeline/)展开。

## HTML 与 Starlight：找正文，再保留结构

HTML 按 `main → article → body → 整棵树` 选正文，去除 nav、header、footer、aside、script、style、noscript、`aria-hidden="true"` 与 Starlight 锚点装饰。相对 href/src 基于原页面 URL 绝对化，再转为含 GFM 表格的 Markdown。标题优先正文 h1，其次去掉明确站点标题后缀的 HTML title，最后用分区标题。

每页保留完整 page 正文，再为 h2/h3 建 heading：范围到下一个同级或更高级标题，层级保留最近 h2。源 id 重复是内容错误；没有 id 时生成仅用于逻辑身份的锚点，**不虚构原页面中不存在的片段 URL**。

Starlight 复用同一个 HTML `ExtractPage`，不是另一个解析引擎：优先 `main` 内 `.sl-markdown-content`，标题优先 `h1#_top`，排除 `404.html`、`pagefind/` 和 `_astro/`。选择器缺失时告警并回到通用 HTML 规则，不直接拒绝发布。

## Storybook：读组件清单，不执行页面

适配器读取 `manifests/components.json`，要求 `v: 0` 且 components 为对象。它不读 `index.json` 来提取正文，不执行 iframe 或 stories 源码。组件 key 必须等于安全 ID，名称不能为空，ID 冲突不能覆盖；story ID 也要合法。

每个组件生成一页，包含 description（缺省取 reactDocgen description）、Import、Props 表及 Stories 名称、描述和 snippet。Props 类型取 `tsType.raw` 或 name，默认值来自 `defaultValue.value`；Stories 链向各自 `?path=/story/…`。这些内容汇为一条 component Document，而不是为 Props 或每个 story 再建 heading。

## OpenAPI：一个 operation，一页正文

规范只支持单文件 OpenAPI 3.0.x/3.1.x，要求 info、paths 以及每个 operation 的 responses。解析前拒绝 YAML alias、重复字段与非本地引用；加载器也关闭外部引用，因此不会替你下载远程 schema。

按 path、method 稳定遍历：有 operationId 用它，否则用小写 method 与规范化路径生成 ID；非法 ID、碰撞和锚点碰撞都报错。第一个 tag 用于层级分组，缺省为 default；人读锚点按 Scalar 的 tag 与 METHOD/path 构造，**不是 operationId**。每页渲染描述、参数、请求体与响应摘要，不把整个规范压成一条搜索记录。

## Markdown：唯一由 sitehub 生成页面的分区

其他四种适配器面向生产者页面或结构化产物提取正文；Markdown 分区直接接收源 `.md` 与资源，人读 HTML 在内容处理阶段由 md-shell 模板生成，**不是请求到来时再渲染**。

查看 Mermaid 源码

```mermaid
flowchart TB
  Source[Markdown 源目录] --> Parse[解析页面与标题]
  Parse --> Index[建立全分区索引]
  Index --> Rewrite[解析链接与反链]
  Rewrite --> Pages[改写 Markdown]
  Rewrite --> Documents[搜索 Documents]
  Rewrite --> Model[导航与安全正文模型]
  Model --> Shell[生成外壳 HTML]
```

第一遍加载全部页面，读取 front matter 与标题，建立 canonical 地址和标题锚点；`a/b.md` 对应目录式页面，`index.md` 对应所在目录。重复标题锚点加序号，公开地址冲突则失败。第二遍在完整页面索引上解析相对链接与 `[[wiki 链接]]`，改写到 canonical 页面并登记正向链接、反链，之后才输出所有页面。

每个真实 Markdown 页面都有一条 page，h1–h6 都可产生 heading，heading 正文到下一个**任意级别**标题前截止。搜索正文包含代码块与 Mermaid 源码，不包含 raw HTML。无首页的目录只用于导航和目录外壳，不产生虚构的 Page 或 Document。

断链原因是 `missing`、`ambiguous`、`heading`、`outside_section`、`unsafe`、`external_image`。断链在 HTML 中成为带 reason 的安全文本标记，在改写 Markdown 中成为安全纯文本；它们**只告警，不阻止成功**，但非法输入或超预算仍是内容错误。raw HTML 不作为可执行正文输出。外部图片不抓取；CSP 的 `img-src 'self' data:` 也不允许加载它们。

外壳 CSP 默认拒绝资源，仅允许门户版本化 md-shell 脚本与受限样式、字体路径，同源连接，并禁止嵌入与任意表单目的地；允许内联样式不等于允许内联脚本。Markdown 页面、改写正文和资源绑定成功来源，不混入正在激活但尚未成功的字节；首次成功处理前没有可托管的生成页面。路由细节见[托管](https://mudssky.github.io/design/hosting/)。

\*\*两种 Mermaid 不要混淆：\*\*Markdown 分区后端只输出转义源码到 `pre.md-mermaid`，浏览器外壳用本地打包的 pele（`pele.js` 按需加载，固定关闭图内链接与图片）同步渲染；语法/不支持/超限错误分类说明并保留源码，加载失败保留源码。本开发讲解页的图则由构建期 pele 生成静态 SVG，并保留可展开源码。两者都用 pele，但 md-shell 是浏览器运行时渲染、dev-docs 是构建期静态 SVG；后端不做 Go 计算图布局。

## 新增一种适配器

1. 从真实构建产物裁剪脱敏样本，记录版本、结构和原链接规则，人工确定 golden 预期。
2. 在 `internal/content/adapter/<type>` 实现统一 Extract，只依赖纯 model 与有界工具，通过 Input 的授权读取响应取消。
3. 填齐 Document 身份、层级、正文和两类 URL，最后 `SetHashes`；heading 不额外生成页面。
4. 注册分派；新增 type/kind 时同步 schema、API 枚举、清单与生成元数据校验，不另建队列或成功指针。
5. 核对 Agent 目录筛选、分组和地址，保持共享 Reader 的读取合同。
6. 覆盖正常、缺省、缺必需文件、错误结构、路径碰撞、取消和放大预算，再执行目标回归与统一 QA。

这是扩展合同，不表示本次新增了第六种适配器。下一章[索引构建](https://mudssky.github.io/design/indexing/)从这里的 Documents 接着往下走。

## 常见误解

- **Starlight 是独立解析器？** 不是，它复用 HTML 提取器并加专用选择规则。
- **Storybook 提取依靠 index.json 或运行浏览器？** 不是，正文来自组件 manifest。
- **每个 heading 都有独立 Markdown 页？** 没有，它复用所属页面的 MarkdownURL。
- **所有类型都只托管原 HTML？** Markdown 是明确例外，sitehub 生成其外壳。
- **断链告警等于忽略安全检查？** 不是，不安全目标降为安全文本；格式与预算失败仍阻止候选成功。

## 依据

以下为当前实现的仓库相对路径与行号；地址投影与失败策略不在本页重复定义。

- `internal/content/processor.go:55–158`：完整提取、分派、spec 授权及 search:false。
- `internal/content/model/extraction.go:32–110,131–196`：Input、三类输出、内容错误和输出预算；`internal/content/read.go:17`：总读取预算。
- `internal/content/generate.go:24–84,283–321`：候选、Version、外壳与生成文件预算。
- `internal/content/adapter/html/extract.go:25–113,191–231,317–403`：正文、标题、heading 与清理；`internal/content/adapter/starlight/extract.go:14–43`：复用、排除与回落。
- `internal/content/adapter/storybook/extract.go:59–174`：组件清单、粒度和渲染。
- `internal/content/adapter/openapi/extract.go:25–117,177–229`：单文件校验、operation 和锚点。
- `internal/renderer/gotemplate/markdown/extract.go:171–186`、`load.go:46–181`、`rewrite.go:57–80,201–254`：两遍加载与改写（后两个文件同属该 adapter 目录）。
- `internal/renderer/gotemplate/markdown/output.go:13–129`、`search.go:26–106`、`render.go:49–83`：输出、标题范围、安全标记和 Mermaid 源码。
- `internal/content/markdown_select.go:42–108`、`internal/hosting/shell.go:5–14`：成功来源与 CSP；`packages/go-template-ui/src/shell/mermaid.ts`：浏览器渲染（pele 同步 render）。
- `.trellis/spec/backend/content-guidelines.md:198–209,251–280`：扩展步骤及目录、诊断合同。
- `internal/content/adapter/openapi/render.go:15–53`、`internal/renderer/gotemplate/markdown/navigation.go:25–80`、`internal/renderer/gotemplate_generation.go:12–47`：结构化页面、目录导航及生成期外壳；`internal/content/markdown_generation.go:59–69`：六类断链原因。
