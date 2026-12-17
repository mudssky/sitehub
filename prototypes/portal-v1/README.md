# sitehub 门户视觉稿

可交互的静态原型：HTML + CSS + 原生 JS，无 CDN、无外网字体。评审通过后作为 `web-portal` 子任务（React 19 + ui-kit）的实现依据。
本目录只是原型，不进产品代码。

打开方式：直接用浏览器打开 `index.html`（file:// 可用），或在本目录运行 `python3 -m http.server` 后访问。

## 设计方向

**门户读起来像一份按地址排列的站点索引，搜索读起来像书后的索引。** 不做营销页、不做卡片墙。

- 辨识点只放一处：站点目录的左列是**右对齐的站点名**，所有名字结束在同一条竖线上，竖线右边的列头写着 `.docs.example.internal`，
  从左往右读就是站点地址。子域名是 sitehub 的身份（每个站点一个子域名），所以把它做成版式本身。
- 其余一律安静：大面积只有 canvas / surface 与 fg；primary 只用于主按钮、当前位置与焦点；success / warning / danger 只做状态点和提示。
- 搜索是核心交互：首页首屏就是搜索框（显示可搜范围：站点数与文档数），任意页 `/` 或 `Ctrl+K`（⌘K）聚焦；结果页实时更新、键盘可走完。
- 等宽字体只用于真实的标识符（站点名、地址、revision、路径、代码），不用于小标签。

### 对照「模板化默认」的自查

| 常见默认 | 本稿的处理 |
|---|---|
| 圆角卡片网格 + 同款灰阴影 | 一个面板里的行，行间细线；圆角按层级：面板 8、控件 6、小件 4；只有弹出的外观菜单有阴影 |
| 全大写眉标、`A · B · C` 元信息、按钮后缀箭头 | 不用。元信息分列或分行；区块标题是普通句式 |
| 大数字 + 小标签的英雄区 | 首屏是搜索框，数字只出现在搜索框的标签里（「在 6 个站点、267 篇文档里搜索」） |
| 等宽字体做小标签 | 等宽只给标识符 |
| 每个区块淡入上滑 | 没有入场动效；只有回应操作的状态变化（复制后变「已复制」、切换主题即时生效） |
| 编号标记 01/02/03 | 只有发布历史是真实的时间序列，用竖线串起；其余不编号 |

### Token 使用

- 颜色：只用契约的 12 个名字。派生色用 `color-mix()` 从契约色算出（悬停底、选中底、荧光笔底、链接色），不引入新颜色值。
  - 搜索高亮 `<mark>` = warning 30% 混入底色，像荧光笔；值班台里 amber 本来就「只做标记」，两套预设语义一致。
  - 链接色 = primary 向 fg 偏 15%：ui-kit 浅色的 primary 在 canvas 上只有 4.2:1，偏移后各组合 ≥ 5:1。链接一律带下划线（值班台的 primary 是墨色，靠下划线区分）。
- 颜色约束（评审定稿）：**warning 只做标记**，不做正文文字色（与 ui-kit 契约文档一致）。原型里 warning 只出现在两处：荧光笔底（`--marker`）与「索引中」的空心环；
  状态文字一律用 fg2，失败用 danger。
- 字号：只用契约的 7 档 `--ui-text-<step>` 与 `--ui-text-<step>--line-height`（ui-kit：caption 12 / meta 13 / body 14 / item 15 / title 18 / page 22 / metric 30；值班台 meta 12.5）。门户没有用到 metric。
  唯一例外：手机搜索框字号写成 `max(16px, var(--ui-text-item))`，因为 iOS 会在聚焦小于 16px 的输入框时放大页面。
- 字体、圆角、控件高度：只读 `--ui-font-text|mono`、`--ui-radius-sm|control|panel`、`--ui-control-base|touch`。与控件相关的尺寸写成它们的 `calc()`
  （例如复制按钮 `control-base - 4px`、大搜索框 `control-touch + 12px`、顶栏 `control-base + 24px`），徽标与键帽高度由 caption 字号与行高推出。
  所以切换到值班台时，控件从 32 变到 36、meta 从 13 变到 12.5、字体换成值班台的中文栈，整套外观跟着变。只有圆点、箭头、图标这类装饰图形的尺寸写死。
- 字体栈只引用系统字体，不打包任何字体文件：ui-kit 预设取 `defaultTokens.fonts`；值班台取 lifeops `FONTS.text` 去掉 Barlow 后的系统中文栈
  （`"HarmonyOS Sans SC", "MiSans", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif`）。
  Barlow 在 lifeops 里是打包的 @fontsource 字体，本原型不打包，拉丁字符回落到上面的中文字体自带的拉丁字形；值班台没有等宽栈，mono 沿用 ui-kit 的系统等宽栈。

## 页面清单

| 文件 | 路由 | 内容 | 可以试的状态 |
|---|---|---|---|
| `index.html` | `/` | 搜索框；站点目录（地址列、标题、标签、分区、当前版本、索引状态）；标签筛选、按标签分组；分区图例（图标对应内容来源）；侧栏 Agent 入口与最近发布 | `?tag=自托管`、`?view=tags`；`mcphub-docs` 是索引失败的站点，`sitehub-api` 是索引中 |
| `search.html` | `/search?q=` | 搜索框；左侧筛选（站点、内容来源、结果类型，计数随其他筛选联动）；按站点分组 / 混排；结果项：类型图标或 HTTP 方法、高亮标题、层级面包屑、高亮片段、Markdown 链接 | `?q=主题`（四种 kind 都有）、`?q=button&view=mixed&kind=component`、空查询、无结果 |
| `site.html` | `/sites/:site` | 标题、地址、描述、标签、打开站点 / 在本站搜索；版本概况；分区表；发布历史（revision、dirty、当前、回滚目标、索引状态与错误）；Agent 入口（llms.txt、MCP 调用片段） | `?site=lifeops-dev`（默认，三个分区）、`ui-kit`、`sitehub-api`、`ops-handbook`（无 sitehub.json）、`mcphub-docs`（索引失败）；未知站点跳 404 |
| `agents.html` | `/agents` | MCP 地址；Claude Code / Codex / Cursor 配置（标签页，可复制）；工具表（list_sites、site_overview、section_overview、search_docs、read_page）；AGENTS.md 建议片段；llms.txt 三层结构表、总目录预览（只列站点）、lifeops-dev 往下一层的示例（站点目录、`/storybook/llms.txt`、`/api-docs/llms.txt`） | 示例与客户端都用左右键切换标签页 |
| `404.html` | 未知站点（`<site>.<base>` 上返回） | 被划掉的请求地址；两种原因；去门户 / 搜索；名字相近的站点 | `?host=xdl` |

共享资源：`assets/theme.css`（预设 CSS，模拟服务端 `/themes.css`）、`assets/app.css`、`assets/app.js`、`assets/data.js`（示例数据，字段贴近 design.md 第 5–7 节）。

## 组件清单（供 web-portal 拆分）

类型名沿用 design.md：`SiteSummary`（站点登记 + sections + 当前 release）、`Release`、`SearchHit`（`/api/v1/search` 的命中项）。
「ui-kit」列表示应优先从 `@ui-kit/react` 取，ui-kit 没有时先在 sitehub 内实现，出现第二个使用方再提升。

### 外壳与通用

| 组件 | 职责 | props 草案 | 来源 |
|---|---|---|---|
| `AppShell` | 跳到正文链接、顶栏、`<main>`、页脚 | `current: 'sites' \| 'search' \| 'agents' \| null; showHeaderSearch: boolean; children` | sitehub |
| `TopBar` | 品牌 + 基础域名、主导航（`aria-current`）、可选顶栏搜索、外观菜单；≤720px 导航换到第二行 | `current; showSearch: boolean; baseDomain: string` | sitehub |
| `ThemeMenu` | 外观弹出层：预设单选、明暗分段（浅色 / 深色 / 跟随系统）；Esc 关闭并还焦点，点外部关闭 | `presets: {name, label, note}[]; defaultPreset: string; value: {preset: string; mode: 'light' \| 'dark' \| 'system'}; onChange(value)` | sitehub（逻辑见下方 `useThemePreference`） |
| `useThemePreference` | 读写 localStorage（`sitehub:preset`、`sitehub:mode`），写 `<html data-theme-preset data-theme>`，跟随系统时监听 `prefers-color-scheme` | 返回 `[value, setValue]` | sitehub |
| `SearchBox` | 搜索输入：图标、`/` 提示键帽、受控值；`lg` 用于首页与搜索页 | `size: 'sm' \| 'lg'; value; onChange; onSubmit; label: string; placeholder?; inputRef?` | sitehub |
| `useSearchShortcut` | 全局 `/`（不在输入框内时）与 `Ctrl/⌘+K` 聚焦当前可见的搜索框，没有则跳 `/search` | `(inputRef) => void` | sitehub |
| `SegmentedControl` | 互斥选项，radiogroup 语义，左右键移动 | `label: string; options: {value, label}[]; value; onChange` | ui-kit（若已有） |
| `CopyField` | 一行地址 + 复制按钮，长地址换行 | `value: string; label: string`（按钮的无障碍名） | sitehub |
| `CopyButton` | 复制，成功后图标变对勾、文字「已复制」，并在 live region 读出 | `value: string; label: string` | ui-kit |
| `CodeSnippet` | 标题行（文件名或说明）+ 代码 + 复制 | `title: ReactNode; code: string; wrap?: boolean; copyable?: boolean` | sitehub |
| `Callout` | 错误提示：图标 + 粗体结论 + 说明；`role="note"` | `tone: 'danger'; title?: string; children` | sitehub |
| `Tag` / `TagList` | 站点标签 | `tags: string[]` | sitehub |
| `IndexStatus` | 状态点 + 文本：已索引（实心绿）、索引中（空心琥珀环）、索引失败（红色菱形 + 红字）。形状不同，不只靠颜色区分 | `status: 'indexed' \| 'indexing' \| 'failed'` | sitehub |
| `RevisionLabel` | 短 revision（等宽）+ 可选 `dirty` 标记（荧光笔底） | `revision: string; dirty: boolean` | sitehub |
| `RelativeTime` | 相对时间，`title` 为绝对时间 | `iso: string` | sitehub |
| `SectionTypeIcon` / `KindIcon` | starlight 书、storybook 方格、openapi 花括号、html 窗口；page 文档、heading `#`、component 方格、operation 花括号 | `type` / `kind` | sitehub |
| `MethodBadge` | HTTP 方法，左边框按读 / 写 / 删除着色 | `method: string` | sitehub |
| `Breadcrumbs` | 层级面包屑，箭头分隔（CSS 画），可带高亮 | `items: {label: ReactNode; href?: string}[]; label: string` | sitehub |

### 门户 `/`

| 组件 | 职责 | props 草案 |
|---|---|---|
| `PortalFinder` | 首屏搜索：标签写可搜范围（站点数、文档数），下方「试试」示例查询 | `siteCount: number; docCount: number; examples: string[]` |
| `SiteDirectory` | 目录头（标题、数量、标签筛选、排列方式）+ 列表或按标签分组；筛选与排列写入 URL | `sites: SiteSummary[]; baseDomain: string; tag?: string; view: 'list' \| 'tags'; onTagChange; onViewChange` |
| `SiteRow` | 一行站点：右对齐站点名列、标题 + 标签、描述、分区、当前版本与索引状态；索引失败时带 `IndexErrorCallout` | `site: SiteSummary` |
| `SectionChip` | 分区链接（类型图标、名称、路径），直接打开站点的该分区 | `siteName: string; section: {path, type, title}` |
| `IndexErrorCallout` | 「最新版本索引失败。站点照常访问，搜索结果暂用上一版本 xxx」+ 错误原文与处理办法 | `error: string; fallbackRevision?: string` |
| `AgentQuickAccess` | 侧栏：MCP 与 llms.txt 地址、跳转 `/agents` | `publicUrl: string` |
| `ReleaseFeed` | 跨站点最近发布（时间序列） | `items: {site: SiteSummary; release: Release}[]; limit?: number` |

### 搜索 `/search`

| 组件 | 职责 | props 草案 |
|---|---|---|
| `SearchPage` | URL ⇄ 状态（`q`、可重复的 `site` / `type` / `kind`、`view`）；输入防抖后请求；↓ 进入结果、↑↓ 移动、Esc 回搜索框 | 路由参数 |
| `SearchFilters` | 三组复选：站点、内容来源（section 类型）、结果类型（kind）；计数为「应用其他两组筛选后」的数量（析取分面）；清除筛选；≤860px 折叠到「筛选」按钮后 | `facets: {site: FacetCount[]; type: FacetCount[]; kind: FacetCount[]}; value: {site: Set; type: Set; kind: Set}; onChange; onClear; collapsed: boolean` |
| `ResultsBar` | 结果数与站点数（`role="status"`）、筛选开关（手机）、分组 / 混排 | `query; total; siteCount; view; onViewChange; activeFilterCount; filtersOpen; onToggleFilters` |
| `SearchHitGroup` | 按站点分组：站点标题、站点名、条数、只看这个站点；索引失败站点提示「结果来自上一版本」 | `site: SiteSummary; hits: SearchHit[]; staleFrom?: Release` |
| `SearchHit` | 类型图标或方法徽标、标题（接口为路径 + 摘要）、面包屑（混排时以站点开头）、片段、类型与 Markdown 链接（站点子域名上的 `<页面路径>.md`） | `hit: SearchHit; showSite: boolean` |
| `Highlight` | 把 API 返回的高亮渲染为 `<mark>`；不对接口返回的 HTML 用 `dangerouslySetInnerHTML`，建议 API 返回自定义分隔符（Meilisearch `highlightPreTag`）或区间，前端切分 | `text: string` 或 `segments: {text, hit: boolean}[]` |
| `SearchEmpty` / `NoResults` | 空查询给查法示例；无结果说明原因并给出操作（清除筛选、换词、去目录看索引失败的站点） | `query; hasFilters; onClearFilters` |

### 站点详情 `/sites/:site`

| 组件 | 职责 | props 草案 |
|---|---|---|
| `SiteHeader` | 标题、地址（站点名加粗）、描述、标签；打开站点（主按钮）、在本站搜索 | `site: SiteSummary; baseDomain` |
| `SiteFacts` | 四格概况：当前版本、发布时间、搜索索引、产物大小 | `release: Release; indexStatus; searchableDocs: number` |
| `SectionTable` | 路径、名称、内容来源、文档数；说明来自 sitehub.json 还是整站按 html 处理；手机堆叠 | `site: SiteSummary; hasManifest: boolean` |
| `ReleaseHistory` | 最新在上的时间线；当前版本实心点 + 「当前」；回滚目标标记；dirty；索引失败展开错误；底部给回滚 CLI | `releases: Release[]; currentId; rollbackTargetId?; siteName` |
| `SiteAgentPanel` | 站点 llms.txt；多分区时列出每个分区清单的地址，单分区时说明「站点目录直接给出清单」；页面 Markdown 地址示例（`<页面路径>.md`）；多分区给 `section_overview`、单分区给 `site_overview` 的调用片段；最新版本处理失败时提示清单可能缺失 | `site: SiteSummary; baseDomain` |

### Agent 接入 `/agents`、404

| 组件 | 职责 | props 草案 |
|---|---|---|
| `ClientConfigTabs` | 客户端标签页（WAI-ARIA tabs，左右键切换），每个面板若干 `CodeSnippet` | `mcpUrl: string; clients: {id, label, snippets: {title, code, intro}[]}[]` |
| `McpToolTable` | 工具、参数、返回；与三层 llms.txt 对应 | `tools: {name, params, returns}[]` |
| `LlmsLayers` | 三层结构表（总目录、站点目录、分区清单）加页面 Markdown 规则；总目录地址可复制；总目录当前内容预览（只列站点） | `publicUrl; baseDomain; preview: string` |
| `LlmsExample` | 往下一层的示例：标签页切换某站点的站点目录与各分区清单，每份可复制地址 | `site: SiteSummary; files: {label, path, text}[]` |
| `SiteNotFound` | 被划掉的请求地址、原因、去门户 / 搜索、名字相近的站点；链接要写门户绝对地址（页面在站点子域名上返回） | `requestedHost: string; suggestions: SiteSummary[]; portalUrl: string` |

## 主题机制（与 design.md 第 10 节一致）

1. **预设 = 一份 ui-kit `ThemeTokens`**。服务端 `internal/theme` 校验后渲染成 `/themes.css`，结构与 `assets/theme.css` 相同：
   ```css
   :root, :root[data-theme-preset="ui-kit"] { color-scheme: light; --ui-canvas: …; …; --ui-radius-panel: 8px; --ui-text-body: 14px; … }
   :root[data-theme="dark"], :root[data-theme-preset="ui-kit"][data-theme="dark"] { color-scheme: dark; --ui-canvas: …; … }
   :root[data-theme-preset="duty-desk"] { … }
   :root[data-theme-preset="duty-desk"][data-theme="dark"] { … }
   ```
   默认预设额外挂在无属性的 `:root` 与 `:root[data-theme="dark"]` 上，脚本失效时也有完整取值。深色块只写颜色，非颜色变量（字体、圆角、控件高度、字号）在浅色块里写一次。
   非颜色变量是 ui-kit 契约扩展（2026-10-13 定稿，ui-kit 侧另行实现），命名规则与颜色一致：
   `--ui-font-text`、`--ui-font-mono`、`--ui-radius-sm|control|panel`、`--ui-control-base|touch`、`--ui-text-<step>`、`--ui-text-<step>--line-height`，
   step 为 ui-kit `TYPE_STEPS`（caption、meta、body、item、title、page、metric）。
2. **首帧不闪**：`internal/web` 返回 index.html 时，在 `<html>` 上写 `data-default-preset="<配置的默认>"`，并在 `<head>` 里、样式表之前内联一段脚本（见各页 head，约 10 行）：
   读 `localStorage` 的 `sitehub:preset`（必须在服务端写入的预设名单里，否则用默认）和 `sitehub:mode`（`light` / `dark`，否则按 `prefers-color-scheme`），
   在首次绘制前设置 `data-theme-preset` 与 `data-theme`。脚本被禁用时落到默认预设浅色。
3. **切换**：外观菜单只改 `<html>` 上两个属性并写 localStorage；组件树不重新渲染。选择「跟随系统」时删除 `sitehub:mode`，并监听系统明暗变化。
4. **组件只读 `--ui-*`**：页面样式里没有写死的颜色、字体、圆角、字号与控件高度；需要浅一级的底色时用 `color-mix()` 从契约色派生，
   与控件相关的尺寸用 `--ui-control-*` 的 `calc()`。
5. **duty-desk 映射**（来源 lifeops `packages/ui/src/theme/tokens.ts`）：paper→canvas、panel→surface、ink→fg、ink2→fg2、ink3→fg3、rule→line、rule2→line2、
   **ink→primary**（值班台主按钮是墨色，评审接受）、onInk→onPrimary、go→success、amber→warning、alarm→danger；paper2 与 14 个领域色不在契约内，不映射。
   非颜色：`FONTS.text` 去掉 Barlow → font-text；`RADII` sm 4 / key→control 6 / panel 8；`CONTROL_HEIGHT` base 36 / touch 44；
   `TYPE_SCALE` 取与 `TYPE_STEPS` 同名的 7 档（meta 为 12.5），`label`（13）与 `metric-lg`（34）没有对应档位，不映射。

## 可访问性与键盘

- 跳到正文链接；每页一个 h1（门户与搜索页为视觉隐藏）；地标：banner、主导航、main、搜索 form、筛选 aside。
- 焦点环：2px primary 描边、2px 偏移；结果项获得焦点时整行加选中底。
- 快捷键：`/`、`Ctrl+K`（⌘K）聚焦搜索；搜索框 `↓` 进入结果，`↑` `↓` 移动，`Enter` 打开，`Esc` 回到搜索框。
- 分段控件为 radiogroup（左右键），标签页为 tabs（左右键），外观菜单 Esc 关闭并把焦点还给按钮。
- 状态不只靠颜色：已索引 / 索引中 / 失败三种点形状不同，并都有文字。
- 对比度（WCAG，4 种组合实测）：正文、次要文字、链接、按钮文字、状态文字均 ≥ 4.5:1（最低为值班台深色 danger 文字 4.6:1）。
  fg3 只用于非文字的细节（时间线空心点、分隔箭头）。warning 不做文字色（值班台浅色 amber 只有 2.4:1）。
- 手机（390px）：触控目标 44px（`--ui-control-touch`）；搜索框字号不低于 16px，避免 iOS 放大；筛选折叠；目录、分区表、发布历史改为堆叠；页面无横向滚动。
- `prefers-reduced-motion` 时关闭过渡。

## 截图

`screenshots/`，命名 `<页面>-<预设>-<明暗>-<desktop|mobile>.png`，桌面 1440、手机 390，整页截图：

- 门户、搜索（`?q=主题`）、站点详情（lifeops-dev）、Agent 接入 × ui-kit / duty-desk × light / dark × desktop / mobile，共 32 张。
- 补充：`404-*`（4 张）、`extra-theme-menu-open.png`（外观菜单展开、键盘操作中）、`extra-search-keyboard-focus.png`（结果间键盘移动的焦点）、
  `extra-search-mixed-filtered.png`（混排 + 只看组件）、`extra-agents-llms-example.png`（llms.txt 示例切到 `/api-docs/llms.txt`）。

## 设计取舍

- **行而不是卡片**（评审已认可，design.md 第 11 节已改为「站点目录（行式）」）：站点数量会随项目增长，行式目录更好扫读、更好比较版本与状态，地址列也只有在行里才成立。代价是单个站点不如卡片醒目。
- **索引失败在门户上直接展开错误**：失败少见且需要处理，放在行内比只放一个红点更容易被看到；搜索结果里同样提示「结果来自上一版本」，避免误以为内容是最新的。
- **搜索默认按站点分组**：主要问题是「哪个项目有」，分组更直接；混排按相关度，一键切换并写进 URL。
- **筛选计数用析取分面**：勾了某个站点后，其他站点的计数仍然可见，方便切换。
- **管理操作只给 CLI 提示**：MVP 没有网页管理（design.md），发布历史下只写 `sitehub release rollback <site>`，页面上没有回滚按钮。
- **示例数据里的时间以固定的「现在」计算**：截图稳定；正式实现用当前时间。

## 已定稿（负责人评审，2026-10-13）

1. **契约扩展**：ui-kit 补充非颜色的运行时变量（`--ui-font-text|mono`、`--ui-radius-sm|control|panel`、`--ui-control-base|touch`、
   `--ui-text-<step>` 与 `--ui-text-<step>--line-height`），由另一个任务在 ui-kit 实现。原型的 `theme.css` 两套预设已补齐，`app.css` 只读这些变量，切换预设时整套外观跟着变。
2. **值班台的 primary 保持墨色**：主按钮、当前导航下划线、焦点环都是墨色；链接继续靠下划线区分。
3. **warning 只做标记**：不做正文文字色（与 ui-kit 契约文档一致）。原型已核对，warning 只用于荧光笔底与「索引中」空心环。
4. **站点目录采用行式**，不用卡片网格。

2026-10-14 追加（llms.txt 三层结构，见父任务 design.md 第 4、6 节）：

5. **三层 llms.txt**：总目录只列站点；站点目录只列分区（单分区时直接给出清单）；分区清单按类型生成（页面列表、组件清单、规范地址加接口清单）。
   MCP 工具相应改为 `list_sites(tag?)`、`site_overview(site)`、`section_overview(site, section)`、`search_docs(query, site?, section?, type?, kind?, limit?)`、`read_page(site, path)`。
6. **Markdown 地址规则**：页面 Markdown 在站点子域名下，`<页面路径>.md`（与 llms.txt 规范一致），同时保留 `GET /api/v1/sites/{site}/pages/{path}` 给 API 客户端。
   原型的搜索结果、站点详情与 llms.txt 示例都已改用这种地址。

2026-10-14 再追加（llms.txt 地址细则，见父任务 design.md 第 6 节）：

7. **根分区内联**：根分区 `/` 没有独立清单，页面列表内联在站点目录 `/llms.txt`，其他分区只给链接。
8. **组件与接口的 Markdown 路径**：组件用 Storybook 组件 id（`<分区路径>components/<id>.md`）；接口有 operationId 用它，否则 `<method>-<规范化 path>`。
9. **目录式页面**：`/design/theme/` → `/design/theme/index.html.md`（llms.txt 规范）。
10. **处理失败回落**：各层清单与页面 Markdown 回落到上一个处理成功的版本，站点目录开头注明来源版本。
11. **openapi 清单**：第一行是 H1 标题，规范地址放在标题后的第一行内容。

2026-10-14 再追加（标签与分区，见父任务 design.md 第 4 节）：

12. **标签与分区是两件事**：标签是站点级的自由文本，只表达项目或领域（`lifeops`、`自托管`），用于门户分组、筛选与 `list_sites(tag?)`，
    不写「前端」「后端」这类和分区重叠的词。分区的路径与名称由站点在 `sitehub.json` 自定；只有 `type`（starlight / storybook / openapi / html）
    是固定枚举，它决定提取器，界面上用固定图标表示，门户目录头给出图例，按钮的悬停提示与读屏文字写出内容来源。跨站点「只看 API / 只看组件」用 `type` 筛选，不靠标签。

2026-10-14 第四次追加（原「待负责人评审」5 项全部定稿）：

13. **按标签分组时站点可在多个组重复出现**：分组即按标签筛选，站点出现在它的每个标签下。
14. **预设可附带字体（可选）**：预设 JSON 可声明 woff2 文件，由 sitehub 随 `/themes.css` 一起提供（内网部署，不依赖外部字体服务）；
    内置 `ui-kit` 预设继续只用系统字体栈。
15. **发布历史显示上传 token 的名称**（例如「CI 发布」），admin token 显示 `admin`；公开接口不返回 token 前缀，前缀只出现在需要认证的 token 管理接口。
16. **客户端配置片段**（Claude Code、Codex、Cursor）在实现时按当时的官方文档再核对一次，作为 web-portal 的验收项。
17. **外观菜单在部署默认预设的名称后标「（默认）」**；位置在顶栏右侧，明暗默认跟随系统。

原型已按 15、17 更新（`data.js` 的 `by` 改为 token 名称，外观菜单标「（默认）」）。

搜索后端（2026-10-14）：定为 **Meilisearch**（父任务 design.md 15.1），不再单独做对比实验；中文检索质量作为 search 子任务的验收项。
