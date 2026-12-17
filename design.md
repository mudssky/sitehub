---
version: alpha
name: sitehub
description: 自托管开发文档平台的门户界面：按地址排列的站点索引与书后索引式搜索——中性灰底、单一面板里的行、细线分隔、蓝色只做主操作与焦点，标识符用等宽。
colors:
  primary: "{colors.ui-primary}"
  ui-canvas: "#F4F5F7"
  ui-surface: "#FFFFFF"
  ui-fg: "#1F2328"
  ui-fg-2: "#59636E"
  ui-fg-3: "#818B98"
  ui-line: "#D1D9E0"
  ui-line-2: "#E6EAEF"
  ui-primary: "#1F6FEB"
  ui-on-primary: "#FFFFFF"
  ui-success: "#1A7F37"
  ui-warning: "#9A6700"
  ui-danger: "#CF222E"
typography:
  ui-text-caption:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 12px
    lineHeight: 1.5
  ui-text-meta:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 13px
    lineHeight: 1.5
  ui-text-body:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 14px
    lineHeight: 1.6
  ui-text-item:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 15px
    lineHeight: 1.5
  ui-text-title:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 18px
    lineHeight: 1.4
  ui-text-page:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 22px
    lineHeight: 1.3
  ui-text-metric:
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif"
    fontSize: 30px
    lineHeight: 1.1
  ui-font-mono:
    fontFamily: "ui-monospace, \"SF Mono\", \"Cascadia Code\", \"JetBrains Mono\", Consolas, monospace"
    fontSize: 13px
    lineHeight: 1.5
rounded:
  ui-radius-sm: 4px
  ui-radius-control: 6px
  ui-radius-panel: 8px
components:
  button-primary:
    backgroundColor: "{colors.ui-primary}"
    textColor: "{colors.ui-on-primary}"
    typography: "{typography.ui-text-body}"
    rounded: "{rounded.ui-radius-control}"
    height: 32px
  button:
    backgroundColor: "{colors.ui-surface}"
    textColor: "{colors.ui-fg}"
    typography: "{typography.ui-text-body}"
    rounded: "{rounded.ui-radius-control}"
    height: 32px
  searchbox-large:
    backgroundColor: "{colors.ui-surface}"
    textColor: "{colors.ui-fg}"
    typography: "{typography.ui-text-item}"
    rounded: "{rounded.ui-radius-control}"
    height: 56px
  panel:
    backgroundColor: "{colors.ui-surface}"
    textColor: "{colors.ui-fg}"
    rounded: "{rounded.ui-radius-panel}"
  tag:
    backgroundColor: "{colors.ui-canvas}"
    textColor: "{colors.ui-fg-2}"
    typography: "{typography.ui-text-caption}"
    rounded: "{rounded.ui-radius-sm}"
  callout-danger:
    backgroundColor: "{colors.ui-surface}"
    textColor: "{colors.ui-fg}"
    typography: "{typography.ui-text-body}"
    rounded: "{rounded.ui-radius-control}"
  code-identifier:
    textColor: "{colors.ui-fg}"
    typography: "{typography.ui-font-mono}"
  row-divider:
    backgroundColor: "{colors.ui-line-2}"
    height: 1px
  control-border:
    backgroundColor: "{colors.ui-line}"
    height: 1px
  status-indexed:
    backgroundColor: "{colors.ui-success}"
    size: 8px
  status-indexing:
    backgroundColor: "{colors.ui-warning}"
    size: 8px
  status-failed:
    backgroundColor: "{colors.ui-danger}"
    size: 8px
  status-failed-text:
    backgroundColor: "{colors.ui-surface}"
    textColor: "{colors.ui-danger}"
    typography: "{typography.ui-text-meta}"
  search-mark:
    backgroundColor: "{colors.ui-warning}"
  timeline-dot:
    backgroundColor: "{colors.ui-fg-3}"
    size: 8px
---

## Overview

sitehub 是自托管的开发文档平台：托管各项目的文档站，提供跨站聚合搜索与给 Agent 的读取入口。门户的视觉方向一句话：
**门户读起来像一份按地址排列的站点索引，搜索读起来像书后的索引。** 不做营销页，不做卡片墙。

- **唯一的辨识点**：站点目录左列是**右对齐的站点名**，所有名字结束在同一条竖线上，竖线右边的列头是站点基础域名，从左往右读就是站点地址。
  子域名是 sitehub 的身份，所以把它做成版式本身。其他地方一律安静。
- **大面积只有 canvas / surface 与 fg**：primary 只用于主按钮、当前位置和焦点；success / warning / danger 只做状态点和提示。
- **搜索是核心交互**：首页首屏就是搜索框（标签里写可搜范围，例如「在 6 个站点、267 篇文档里搜索」）；任意页 `/` 或 `Ctrl+K`（⌘K）聚焦；结果页实时更新，键盘可以走完全程。
- **等宽字体只给真实的标识符**：站点名、地址、revision、路径、代码。不用于小标签。

工程约定：

- **设计档位：标准档**（project-standards「设计档位」）。理由：门户运行时可切换主题预设与深浅色，颜色、字体、字号阶梯、圆角、控件高度都是 token（ui-kit 主题契约的 `--ui-*`）；
  间距、阴影、字重、z-index 不是 token（ui-kit 契约没有），用法在「Layout」「Elevation & Depth」里约定。组件开始给第二个产品复用时再考虑升到完整档，并先在 ui-kit 补契约。
- **唯一来源**：`@ui-kit/tokens` 的 `defaultTokens`（默认预设 `ui-kit`）。本文件 front matter 由脚本从它生成并由测试核对；部署预设（如 `duty-desk`）是另一份 `ThemeTokens`，
  由服务端渲染进 `/themes.css`，只换取值不换名字。**本文件只描述默认预设**，其他预设见「Colors」末尾。
- **token 名**：front matter 的 token 名就是 CSS 变量名去掉 `--`，例如 `ui-fg-2` → `var(--ui-fg-2)`，`ui-text-meta` → `var(--ui-text-meta)`，`ui-radius-panel` → `var(--ui-radius-panel)`；`primary` 是 lint 要求的别名，指向 `ui-primary`。
- **组件库**：`@sitehub/ui`（`packages/ui`），样式沿用评审过的原型类名（BEM），只读 `--ui-*` 与少量派生变量。组件的「什么时候用」写在各组件的 JSDoc 里，在 Storybook 组件目录查看。
- **给 agent 的读取顺序**：front matter 里的 `{colors.x}` 引用先解析成实际值；间距刻度、断点、控件高度在「Layout」正文里，不在 token 中，不要用默认值替代；禁止项以「Do's and Don'ts」为准。

## Colors

12 个契约色，深浅两套。页面不引入任何新颜色值；需要浅一级的底色时，用 `color-mix()` 从契约色派生。

| token | 用途 |
|---|---|
| `ui-canvas` | 页面底色；标签底色 |
| `ui-surface` | 面板、输入框、弹出层 |
| `ui-fg` | 正文、标题、标识符 |
| `ui-fg-2` | 次要文字：说明、计数、状态文字、元信息 |
| `ui-fg-3` | **只用于非文字细节**：时间线空心点、分隔箭头。不做文字色（对比度不足） |
| `ui-line` | 面板描边、控件描边 |
| `ui-line-2` | 面板内行与行之间的细线 |
| `ui-primary` | 主按钮底色、当前导航下划线、焦点环、选中的分段 |
| `ui-on-primary` | primary 底上的文字 |
| `ui-success` | 「已索引」实心点 |
| `ui-warning` | **只做标记**：搜索高亮的荧光笔底（实际用 `--marker`，即 30% 混入底色，front matter 的 `search-mark` 只表示来源色）、「索引中」空心环。不做正文文字色 |
| `ui-danger` | 「索引失败」菱形与失败文字、错误提示的左边框与图标 |

派生色（定义在组件库 `base.css`，项目私有）：

| 变量 | 算法 | 用途 |
|---|---|---|
| `--hover` | `ui-fg` 少量混入 `ui-surface` | 行与按钮的悬停底 |
| `--selected` | `ui-primary` 少量混入 `ui-surface` | 键盘选中的结果行 |
| `--marker` | `ui-warning` 30% 混入底色 | `<mark>` 荧光笔底 |
| `--link` | `ui-primary` 向 `ui-fg` 偏 15% | 链接文字：默认预设浅色的 primary 在 canvas 上只有 4.2:1，偏移后各组合不低于 5:1 |

深色（默认预设）：canvas `#0D1117`、surface `#151B23`、fg `#F0F6FC`、fg2 `#9198A1`、fg3 `#656C76`、line `#3D444D`、line2 `#2A313C`、
primary `#4493F8`、onPrimary `#0D1117`、success `#3FB950`、warning `#D29922`、danger `#F85149`。深色只换颜色，其他 token 不变。

其他预设：部署配置可以增加预设（例如 `duty-desk`「值班台」：灰绿纸面、石板墨，**primary 是墨色**），由服务端校验并渲染。规则不变：
链接一律带下划线（primary 可能是非彩色，不能只靠颜色区分链接）；warning 只做标记。

## Typography

只用契约的 7 档字号与各自的行高（`--ui-text-<档>` 与 `--ui-text-<档>--line-height`）。

| 档 | 用途 |
|---|---|
| `caption` 12 | 标签、徽标、键帽、列头 |
| `meta` 13 | 元信息、计数、面包屑、状态文字、代码片段 |
| `body` 14 | 正文、按钮、表格 |
| `item` 15 | 列表项标题（站点标题、搜索结果标题）、大搜索框输入 |
| `title` 18 | 区块标题 |
| `page` 22 | 页面标题 |
| `metric` 30 | 保留，门户当前不用 |

- 字体只引用系统字体栈，不打包字体文件；中文与拉丁共用 `ui-font-text`。等宽 `ui-font-mono` 只给标识符，字号随所在档位。
- 字重：常规 400，强调 600（标题、当前项、结论句）。存量里有 500 与 650，新代码不要再引入新的字重值。
- 唯一例外：手机上的搜索框字号写成 `max(16px, var(--ui-text-item))`，因为 iOS 在聚焦小于 16px 的输入框时会放大页面（代码里有 `design-literal-ok` 注释）。

## Layout

- 内容宽度：门户与搜索页最宽 1200px；站点页与 Agent 页的正文列 760–880px；长文本行宽 60–76ch。
- 间距刻度（不是 token，约定取值）：`2 4 6 8 10 12 16 20 24 32 40`（px）。行内元素用 4–8，面板内边距 12–16，区块之间 24–32。新代码只用这些值。
- 控件尺寸由控件高度推出：按钮与小搜索框 `--ui-control-base`；触控目标与大搜索框 `--ui-control-touch` 加上 12px；顶栏高度 `--ui-control-base` 加上 24px。切换预设时（例如值班台控件高度 36），整套尺寸跟着变。
- 断点：720px（手机：导航换到第二行、筛选折叠、表格堆叠、触控目标 44px），以及 960 / 1080px（侧栏收起）。页面不出现横向滚动。

## Elevation & Depth

- 层级靠**面板与细线**表达，不靠阴影：一个面板（surface + line 描边 + panel 圆角）里排行，行间用 line2 细线分隔。
- **只有弹出层有阴影**：外观菜单、设置菜单、斜杠命令菜单、补全列表、语法帮助卡，统一用 `0 8px 24px` 加上 `color-mix(ui-fg 14%)`。
- 焦点环：2px primary 描边，2px 偏移。键盘选中的结果行整行加 `--selected` 底色。
- z-index 只用两层：弹出层 10，「跳到正文」链接 20。

## Shapes

- 圆角按层级取：面板 `ui-radius-panel`（8），控件 `ui-radius-control`（6），标签、徽标、键帽这类小件 `ui-radius-sm`（4）。
- 状态点：已索引是实心圆，索引中是空心环，失败是菱形。**形状不同，并且都带文字**，不只靠颜色区分。
- 发布历史是真实的时间序列，用竖线把节点串起来；其他列表都不编号。

## Components

组件、props 与用法以组件目录（Storybook，sitehub-dev 的 `/storybook/`）为准。这里只写跨组件的选择规则：

| 场景 | 用 | 不用 |
|---|---|---|
| 提示与错误 | `Callout`（按 tone 区分） | 手写 `.callout` 结构 |
| 列表为空 / 加载中 / 请求失败 | `EmptyState` / `LoadingState` / `QueryError` | 散写的 `<p className="meta">` |
| 站内链接 | `UiLink`（以及接收 `href` 的组件） | 直接写 `<a>` 指向门户路由 |
| 一个可复制的值 / 一组 | `CopyField` / `CopyList` | 自己拼按钮和剪贴板逻辑 |
| 互斥选项 | `SegmentedControl` | 单选框组 |
| 并列面板切换 | `Tabs` | SegmentedControl 加手动显示隐藏 |
| 搜索范围（项目 / 站点） | `ScopeBar` 加 `QueryInput` 标签（同一份状态） | 另做一套筛选状态 |
| 版本号 | `RevisionLabel` | 手写 `revision \|\| id.slice(0, 8)` |
| 表单里的文本输入 | `TextField`（标签、说明、错误关联），外框用 `FormLayout` / `FormSection` / `FormActions` | 裸 `<input>` 加手写错误段落 |
| 破坏性操作前确认 | `ConfirmDialog`（删除站点加 `confirmText` 要求输入站点名） | `window.confirm`、自写弹层 |
| 操作结果的即时反馈 | `useToast().push()`（外壳放一次 `ToastProvider`）；需要持续展示的错误用 `Callout` | 页面各自写临时提示条 |

## Do's and Don'ts

- **Do** 先问「这是标识符吗」：是就用等宽，不是就用正文字体。
- **Do** 让状态同时有形状与文字；让链接带下划线。
- **Do** 派生色从契约色用 `color-mix()` 算；尺寸从 `--ui-control-*` 用 `calc()` 算。
- **Don't** 做圆角卡片网格加同款灰阴影；站点用行，不用卡片。
- **Don't** 用全大写眉标、`A · B · C` 元信息串、按钮后缀箭头、编号标记 01/02/03。
- **Don't** 做「大数字加小标签」的英雄区；数字只出现在搜索框标签这类真正需要的地方。
- **Don't** 加入场动效（淡入、上滑）；只保留回应操作的状态变化，例如复制后显示「已复制」、切换主题即时生效。`prefers-reduced-motion` 时关闭过渡。
- **Don't** 把 warning 或 fg3 用作文字颜色。

## 已知问题

- 值班台预设的 `typeScale.meta` 是 12.5px，与 caption 12px 只差 0.5px，不符合「字号取整数、相邻档至少差 1px」（project-standards）。调整部署预设的取值需要负责人决定。
