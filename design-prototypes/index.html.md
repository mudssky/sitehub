<!-- source: sitehub release  -->

# 已评审原型

原型是负责人评审通过的设计依据：纯 HTML、CSS 与原生 JS 的静态快照，用示例数据演示布局和交互，不连接任何 sitehub 实例。产品的实际行为以门户和 [路线图](https://mudssky.github.io/roadmap/) 为准；原型里有、产品里还没有的部分，以路线图标注的状态为准。

## 门户 v1 已实现

站点目录、搜索、站点详情和 Agent 接入四个页面的初版设计，2026-10-13 定稿、10-14 补齐全部待定项。门户应用（`web/`）按它实现并已随服务上线。

设计方向：门户读起来像一份按地址排列的站点索引，搜索读起来像书后的索引。站点目录用行而不是卡片，右对齐的站点名与子域名列头连起来就是站点地址；首屏只有搜索框，没有营销区块。

- [![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/index-desktop.jpg)![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/index-mobile.jpg)手机站点目录搜索框、标签筛选与分组、分区图例、最近发布。](https://mudssky.github.io/prototypes/portal-v1/index.html)
- [![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/search-desktop.jpg)![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/search-mobile.jpg)手机搜索分面筛选、按站点分组或混排、高亮片段、键盘走完结果。](https://mudssky.github.io/prototypes/portal-v1/search.html?q=%E4%B8%BB%E9%A2%98)
- [![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/site-desktop.jpg)![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/site-mobile.jpg)手机站点详情版本概况、分区表、发布历史与索引状态、Agent 入口。](https://mudssky.github.io/prototypes/portal-v1/site.html?site=lifeops-dev)
- [![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/agents-desktop.jpg)![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/agents-mobile.jpg)手机Agent 接入MCP 地址、各客户端配置、工具表与 llms.txt 分层示例。](https://mudssky.github.io/prototypes/portal-v1/agents.html)
- [![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/404-desktop.jpg)![](https://mudssky.github.io/prototypes/portal-v1/thumbnails/404-mobile.jpg)手机未知站点 404被划掉的请求地址、两种原因与名字相近的站点。](https://mudssky.github.io/prototypes/portal-v1/404.html?host=xdl)

## 搜索 v2 已实现

在门户 v1 的基础上加入搜索改版的新组件，2026-10-17 评审通过。组件在 `@sitehub/ui`（可在 [组件目录](https://mudssky.github.io/storybook/) 查看），已接入门户的首页、搜索页与站点页；与原型的差异见 [路线图](https://mudssky.github.io/roadmap/)。

评审定下的几件事：

- 项目和站点是持久范围，显示在搜索框上方的范围条，写进 URL；常用组合存成「范围方案」一键切换。类型和种类是这次加的条件，显示成框内标签。
- 在搜索框词首输入 `/` 弹出命令菜单，不用记语法也能加条件；输入不匹配任何命令时 `/` 原样保留，接口路径照常可搜。
- 窄屏时匹配方式、按页面合并等结果选项收进「筛选」抽屉。
- 站点页的 Agent 区块只保留「复制给 Agent」一个主操作，其余入口收进「更多入口」。

<!--THE END-->

- [![](https://mudssky.github.io/prototypes/search-v2/thumbnails/index-desktop.jpg)![](https://mudssky.github.io/prototypes/search-v2/thumbnails/index-mobile.jpg)手机首页范围条点目录标签联动搜索范围，范围方案一键切换，回车把范围带到搜索页。](https://mudssky.github.io/prototypes/search-v2/index.html)
- [![](https://mudssky.github.io/prototypes/search-v2/thumbnails/search-desktop.jpg)![](https://mudssky.github.io/prototypes/search-v2/thumbnails/search-mobile.jpg)手机搜索页斜杠命令菜单、框内标签、语法帮助卡、匹配与合并选项、项目分面。](https://mudssky.github.io/prototypes/search-v2/search.html?q=%E4%B8%BB%E9%A2%98)
- [![](https://mudssky.github.io/prototypes/search-v2/thumbnails/site-desktop.jpg)![](https://mudssky.github.io/prototypes/search-v2/thumbnails/site-mobile.jpg)手机站点页 For Agents「复制给 Agent」主操作与可展开的提示词原文。](https://mudssky.github.io/prototypes/search-v2/site.html?site=lifeops-dev)

## markdown 分区外壳 v1 已评审，待实现

`markdown` 分区（如代码 wiki `/wiki/`）的人读页面，2026-10-19 评审通过。外壳风格跟随门户；正文 15px，支持 GFM 表格、任务列表与 Mermaid；断链对读者可见；页尾列出「链接到 / 被引用」并附本页关系图；分区关系图用 force-graph 渲染，地址为 `/wiki/?view=graph&focus=<页面>`。

- [![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/page-desktop.jpg)![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/page-mobile.jpg)手机wiki 页面目录树、本页目录、Mermaid、宽表格、断链标记，页尾的页面关系与本页关系图。](https://mudssky.github.io/prototypes/markdown-shell-v1/index.html?p=%2Fwiki%2Fmodules%2Fcontent-pipeline%2F)
- [![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/graph-desktop.jpg)![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/graph-mobile.jpg)手机分区关系图按类型着色的全部页面与链接，筛选、查找、悬停看相邻页，点击进入页面。](https://mudssky.github.io/prototypes/markdown-shell-v1/graph.html)
- [![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/directory-desktop.jpg)![](https://mudssky.github.io/prototypes/markdown-shell-v1/thumbnails/directory-mobile.jpg)手机目录页没有 index 的目录只列子页面的标题、地址与摘要。](https://mudssky.github.io/prototypes/markdown-shell-v1/index.html?p=%2Fwiki%2Fmodules%2F)

## 怎么用这些原型

评审新设计

新的视觉稿先放进对应任务的 `research/prototype/`，评审通过后复制到仓库的 `docs/prototypes/<版本>/`，随本站一起发布。每一版的 README 写有评审路线、设计决定和已知取舍。复制后在 `docs/prototypes/manifest.json` 登记页面，运行 `node scripts/capture-prototype-thumbnails.mjs <版本>` 生成缩略图并一起提交。

对照实现

实现时以原型的布局、交互与评审结论为准，视觉规则以 [设计规范](https://mudssky.github.io/design-system/) 为准；两者冲突时按设计规范，并在任务里记下差异。
