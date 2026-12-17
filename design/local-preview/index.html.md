<!-- source: sitehub release  -->

# 本地预览与 dev 模式

这一章回答：作者改完站点，怎样不登记站点、不签 token、不上传，就在本机看到 sitehub 托管后的样子？为什么快速模式能做到毫秒级启动，又和线上保持一致？命令用法见 [CLI · 本地预览](https://mudssky.github.io/guide/cli/)。 上一章[鉴权](https://mudssky.github.io/design/auth/)讨论正式服务的权限；这里转向作者本地、不经正式发布的预览流程。

## 按保真度分层

| 模式 | 命令 | 做了什么 | 搜索 | 用途 |
|---|---|---|---|---|
| 快速 · 整站 / 部分分区 | `sitehub preview`、`--section` | 直接读 `from` 目录托管，不起服务端 | 无 | 快速看整站或某一块 |
| dev | `sitehub dev` | 快速模式 + 监听变化、自动刷新 | 默认关闭 | 日常开发，追求最快 |
| 完整 | `sitehub preview --mode sitehub` | 本机起一次性完整 sitehub，导入一次 | 可选接本机 Meili | 发布前验证完整效果 |
| 远端 | `sitehub publish --preview <别名>` | 上传到真实 sitehub 的预览通道 | 不进聚合索引 | 分享与最终确认 |

越往下越接近线上，也越慢。远端预览不再另做 `preview` 封装：`publish --preview` 本来就一条命令完成打包、上传、等待处理并输出地址。

## 地址：`*.localhost` 与线上同构

线上是「门户域名 + 站点子域」两个 origin。本地沿用同一结构：

- 站点：`http://<site>.localhost:<port>/`
- 门户：`http://localhost:<port>/`（快速模式的 `/` 跳转到站点，完整模式提供门户首页）

`*.localhost` 按 RFC 6761 解析到回环地址，浏览器与 curl 都无需改 hosts。请求进来后用线上同一个 `hosting.Classify` 按 Host 分流；不认识的 Host 一律 404，缺省只监听 `127.0.0.1` 与 `::1`。

保留两个 origin 的原因是 Markdown 外壳的 CSP：外壳只允许从门户 `/md-shell/` 加载脚本、`connect-src 'self'`。本地门户 origin 提供 `/md-shell/*`、`/themes.css` 与字体，外壳 HTML 和 CSP 就能与线上逐字节相同，而不必为本地放宽安全策略。

## 局域网与 Tailnet 访问

快速 preview 与 dev 缺省只监听回环。完整 `--mode sitehub` 始终只允许回环，不接受本节的远程访问 flag。要让另一台电脑打开快速预览，需要解决两件事：监听非回环地址（`--host`），以及让对方用得上的名字仍能区分站点与门户两个 origin。

| 场景 | 参数 | 站点 | 门户 |
|---|---|---|---|
| 本机（缺省） | 无 | `http://<site>.localhost:<p>/` | `http://localhost:<p>/` |
| 主机名、IP、tailnet 名 | `--host 0.0.0.0 [--public-host N]` | `http://N:<p>/` | `http://N:<p+1>/` |
| 有通配 DNS | `--host 0.0.0.0 --base-domain D` | `http://<site>.D:<p>/` | `http://D:<p>/` |

为什么主机名场景用两个端口，而不是继续用子域名或把门户放进同一 origin 的子路径：

- Tailscale MagicDNS 与普通局域网主机名都没有通配子域，`<site>.mybox` 解析不出来。
- 外壳 CSP 只取门户 URL 的 origin，脚本必须位于门户 origin 根下的 `/md-shell/`、`/themes.css`、`/themes/`、`/search`。放进站点 origin 会与站点自己的同名路径冲突，还要改线上 CSP。
- origin 包含端口，两个端口就是两个 origin：线上托管与 CSP 代码一行不改，结构仍是「站点 origin + 门户 origin」。

端口模式下站点端口不校验 Host，所以同一个预览可以同时用 IP、短主机名和 tailnet 全名打开；外壳 HTML 里的门户地址固定为 `--public-host`（缺省本机短主机名），打开页面的电脑需要能解析它。非回环监听没有鉴权，终端会提示。

## 快速模式：不打包，直接读目录

```


sitehub.yaml ──► publishcfg.Load（与 publish 同一套校验）

                      │

                      ▼

            union 文件树（只建索引，不复制）

            ├─ 静态分区：按请求打开 from 里的原文件

            └─ markdown 分区：启动时抽取，按请求渲染外壳

                      │

                      ▼

            hosting.Handler（线上同一套静态托管）
```

1. **同一套打包规则**：点开头路径、符号链接、特殊文件、目录归属冲突的判断从 `publish` 的打包代码下沉到 `internal/publishcfg`，打包和本地托管共用。所以「本地能看到的文件」等于「发布后会进产物的文件」。
2. **union 文件树**：线上把各分区的 `from` 合并成一棵产物树。本地只遍历一次目录，记下每个路径来自哪个 `from`，实现成 `fs.FS` 交给线上同一个 `hosting.Handler`。尾斜杠、`index.html`、404、缓存头因此与线上一致。打开文件时逐层核对身份，拒绝扫描后被换成链接的路径。
3. **Markdown 分区**：静态分区原样托管即可；Markdown 分区需要服务端生成外壳（目录、TOC、反链、双链改写）。启动时用线上同一个适配器抽取该分区，请求到来时再用同一套 Go 模板渲染整页。仓库 fixture 的每个页面、目录页和 `not_found` 都有与线上生成结果逐字节对比的测试。
4. **代次**：文件索引与抽取结果合成一个「代次」，用原子指针切换。请求开始时引用当前代次，结束才释放；旧代次在最后一个请求结束后才关闭目录句柄。

快速模式刻意跳过与浏览无关的产物，因此和线上有以下差异：

| 能力 | 线上 | 快速模式 |
|---|---|---|
| 生成的 llms.txt、非 Markdown 分区的页面 `.md` | 有 | 提示 404（来源目录里真实存在的同名文件照常返回） |
| 搜索 | 有（启用 Meili 时） | 门户 `/search` 显示「未启用搜索」 |
| 门户首页、MCP | 有 | 无，`/` 直接跳转站点 |
| 静态文件 | 发布时冻结的产物 | 直接读 `from`，构建中途看到的就是磁盘当前内容 |

dev-site 六个分区实测：二进制启动约 80 ms，Wiki 分区抽取约 6–30 ms。

## dev：监听、去抖与刷新

- **监听**：用 fsnotify 递归监听已启用的 `from` 与 `sitehub.yaml`。新建目录会补监听；监听注册失败时提示并退化为一秒轮询。
- **去抖**：事件合并 200 ms 后统一重建。静态分区只重建文件索引；Markdown 改动只重抽所属分区，其它分区复用上一代的结果。改 `sitehub.yaml` 则整体重载。
- **失败不切换**：重建失败（如 YAML 写坏、front matter 非法）时保留上一成功代次继续服务，终端打印原因。由于静态文件是直接读取的，被作者覆盖或删除的静态源字节无法恢复；保留的是索引、配置与 Markdown 抽取结果。
- **刷新通道**：站点同源 `/_sitehub/dev/events` 是 SSE，事件为 `reload`、`error`、`ok`。页面里的刷新脚本收到 `reload` 就刷新，收到 `error` 时在页面顶部显示横幅。
- **脚本注入**：Markdown 外壳从门户 `/md-shell/dev/reload.js` 加载，符合外壳 CSP。静态 HTML 在 `</body>` 前插入站点同源的 `/_sitehub/dev/reload.js`：OpenWiki 导出的页面自带 `script-src 'self'` 的 meta CSP，会拒绝跨 origin 的门户脚本。脚本在 iframe 里不建立连接，避免 Storybook 的 manager 和预览 iframe 重复刷新。

sitehub 不运行各分区的构建命令。作者另开框架的构建或 watch，把产物写进 `from`，dev 负责发现变化并刷新浏览器。

## 完整模式

`sitehub preview --mode sitehub` 在同一个进程里起一次性的完整 sitehub：

- 数据目录放系统临时目录，使用 SQLite，迁移自动执行。
- 不经 HTTP、不需要 token，直接调用内部接口登记站点并上传，等内容处理完成再提示可访问。没有 Meili 时也等待全链 ready 与内容成功时间标记。
- 服务端组装与多监听器生命周期复用常规 serve，配置仅由内部注入环境加载，不读用户的 SITEHUB\_\*、TOML 或 secret。
- 整站只导入一次，改动后重启；不接受 `--section`，`dev --mode` 为未知 flag。
- `--search` 只连本机回环地址上的 Meili，只做关键词，每次运行使用独立的临时索引 `sitehub-local-*`，不碰线上的 `documents` 索引。
- 启动前探活 Meili；初始化 ready 后才导入，避免小站点抢在索引设置前进入搜索处理。key 只从显式 `--meili-key-file` 读取，不启用 embedder。
- 正常退出、就绪前取消与导入失败都先等 HTTP/workers 全停，再有界删除索引、关闭 SQLite、删除临时目录；索引删除失败只告警并提示手动删除。
- SIGKILL/断电可能留下 `sitehub-preview-*` 目录和临时索引，不自动回收其他会话。

设计细节与验收标准见任务 `10-23-local-temp-sitehub`。
