# markdown 分区外壳：视觉稿

sitehub `markdown` 分区（例如 `/wiki/`，OpenWiki 生成的代码 wiki）的人读 HTML 页面原型。静态 HTML + CSS + 经典脚本，无构建步骤、无外部请求（字体用系统字体栈，关系图库 force-graph 放在本地 `assets/vendor/`）。
评审通过后再实现；设计决定、数据缺口与待评审问题见 [design-notes.md](design-notes.md)。

## 打开方式

直接用浏览器打开 `index.html`（`file://` 可用），或在本目录运行 `python3 -m http.server` 后访问。
右上角「外观」可以切换 ui-kit / 值班台与浅色 / 深色（与门户原型共用设置）。窄屏效果用浏览器开发者工具调到 390px 宽。

原型用 `index.html?p=<页面地址>` 在一个文件里切换页面，实现时每页是独立地址（`/wiki/<路径>/`）。指向站外的链接（其它分区、门户搜索、Markdown 地址）都写成 `*.docs.example.internal`，点开不可用。

## 评审路线（约 5 分钟）

| # | 打开 | 看什么 |
|---|---|---|
| 1 | `index.html?p=/wiki/modules/content-pipeline/` | 普通页面：顶栏（站点身份、分区切换、站内搜索、外观）、左侧目录树（`modules` 已展开，当前页高亮）、右侧本页目录（滚动时高亮当前节）、页面头（类型、被引用数、断链数、「在图谱中查看」、Markdown）。正文：Mermaid 图（「查看源码」可展开）、宽表格（容器内横向滚动并有提示）、Go 代码块（复制）、Mermaid 渲染失败的样子、任务列表、`[[双链]]` |
| 2 | 同页「要改 X 去哪里」 | 两处断链：虚线下划线 + 图标，点开看原因（Esc 关闭）；页尾「未能解析」点一下跳回正文 |
| 3 | 同页页尾 | 「页面关系」：链接到 / 被引用两个列表；本页关系图（本页在中心，悬停高亮、点击进入、可拖动）；上一页 / 下一页 |
| 4 | `index.html?p=/wiki/modules/` | 没有 index 的目录页：只列子页面（标题、地址、摘要） |
| 5 | `index.html` | 分区根：样本首页是 `home.md`，按现合同根目录也是目录页（待评审第 7 项），能看到子目录行 |
| 6 | 任意页点「在图谱中查看」 | 关系图并定位到该页：悬停节点看相邻关系与提示，点击节点进入页面；图例按类型隐藏 / 显示，顶部查找，缩放与适应窗口；侧栏选中页面的摘要与相邻页、全部页面列表；右上角链接到 OpenWiki 原样导出 |
| 7 | 外观切到深色、值班台 | 正文、Mermaid 替身图、关系图颜色都跟着变 |
| 8 | 390px 宽 | 顶栏两行，「目录」按钮打开抽屉（Esc 关闭、焦点不出抽屉），本页目录折叠在正文上方，宽表格与 Mermaid 在容器内滚动，局部图默认收起，关系图可平移缩放 |

然后读 [design-notes.md](design-notes.md)「待负责人评审的问题」（10 项）。

## 文件

| 文件 | 内容 |
|---|---|
| `index.html` | 页面外壳：普通页面、无 index 的目录页、找不到页面，用 `?p=` 选择 |
| `graph.html` | 分区关系图，`?focus=<页面地址>` 定位 |
| `assets/theme.css` | 主题预设（从 `docs/prototypes/search-v2/` 原样复制，模拟服务端 `/themes.css`） |
| `assets/shell.css` | 外壳样式（只读 `--ui-*` 与派生变量；唯一的例外是关系图类型色 `--cat-1..3`） |
| `assets/shell.js` | 顶栏、外观菜单、目录树与抽屉、正文增强、本页目录、断链说明、页面关系与局部图、目录页 |
| `assets/graph.js` | 关系图封装：把数据交给 force-graph，配色从主题读取，统一悬停 / 点击 / 筛选 |
| `assets/graph-page.js` | 关系图页：图例筛选、查找、缩放、侧栏 |
| `assets/mermaid-mock.js` | Mermaid 渲染的替身（手绘 SVG），实现时换成本地打包的 mermaid |
| `assets/vendor/force-graph/` | force-graph 1.52.0（MIT）压缩包与许可证 |
| `assets/data.js` | 预渲染的页面数据（生成，勿手改） |
| `content/modules/*.md` | 补充的两页样本：`[[双链]]`、Mermaid（成功与失败）、宽表格、任务列表、断链，组成一个没有 index 的目录 |
| `tools/gen-data.cjs` | 从 `../sample-wiki/` 与 `content/` 生成 `assets/data.js`（无依赖，`node tools/gen-data.cjs`）；模拟后端输出，不是实现参考 |
| `design-notes.md` | 设计决定、数据缺口、待评审问题、评审清单 |
| `thumbnails/` | 文档站「已评审原型」页的缩略图（`scripts/capture-prototype-thumbnails.mjs` 生成） |

## 截图

评审截图只保存在任务目录 `.trellis/tasks/archive/2026-10/10-19-markdown-html-shell/research/prototype/screenshots/`（不随站点发布）：`<页面或状态>-<desktop|mobile>.png`，桌面 1280px、手机 390px，默认 ui-kit 浅色，整页（标注「视口」的除外）：

| 名称 | 内容 |
|---|---|
| `page-module` | 普通页面（内容处理模块）：双链、Mermaid 成功与失败、宽表格、代码块、任务列表、断链、页面关系与局部图 |
| `page-architecture` | 长页面（发布流水线）：多张表格、11 个反链、局部图 |
| `page-broken-popover` | 断链说明弹层展开（视口） |
| `directory-modules` | 无 index 的目录页 |
| `directory-root` | 分区根（同为目录页，含子目录行） |
| `graph-full` | 关系图全图（视口） |
| `graph-focus` | 关系图定位到「发布流水线」：相邻高亮、侧栏摘要（视口） |
| `page-module-dark`、`graph-focus-dark` | 深色 |
| `page-duty-desk` | 值班台预设（CLI 页） |
| `drawer-open-mobile` | 手机目录抽屉（视口） |
| `mermaid-source-open-desktop` | Mermaid「查看源码」展开（视口） |

## 校验（交付时已跑）

- `node --check` 通过：`assets/*.js`、`tools/gen-data.cjs`。
- 无头 Chromium 逐页检查（上表全部截图场景，桌面与手机）：没有控制台错误或警告、没有页面异常、没有任何非 `file://` 请求、页面没有横向滚动。
- 本地链接与资源：两个 HTML 引用的样式、脚本、库文件都存在。
- 不含内网主机名、地址、个人路径或密钥；示例地址只用 `*.docs.example.internal`。
