<!-- source: sitehub release  -->

# CLI

`sitehub` 是一个二进制：既可启动服务，也可作为远端客户端。查询与发布无需本地启动 sitehub、Meilisearch 或容器；客户端通过门户地址访问远端实例。

## 安装与客户端设置

从目标实例的「Agent 接入」下载当前平台的 CLI，校验后放入 `PATH`。也可从可信 Gitea Release 下载，或在源码检出根目录执行 `go install ./cmd/sitehub`。源码安装需要满足 `go.mod` 的 Go 版本，二进制写入 `GOBIN` 或缺省的 `GOPATH/bin`。

保存默认连接并验证，以下以 Codex 为例：

终端窗口

```


sitehub version

sitehub setup --server https://docs.example.internal --client codex --mode skill --save-default

sitehub sites --all
```

之后的新终端可以直接查询默认实例。已有宿主支持 HTTP MCP 时，也可按 [MCP 指南](https://mudssky.github.io/guide/mcp/) 添加配置。

| 设置 | 优先级与用途 |
|---|---|
| `--server` | 高于 `SITEHUB_SERVER` 和用户级默认实例；使用门户 HTTP(S) 地址 |
| `--token-file` | 显式传入时优先于 token 环境变量 |
| `SITEHUB_TOKEN` / `SITEHUB_TOKEN_FILE` | 二选一，同时设置会报配置错误 |
| `--json` | 输出单个 JSON 值；诊断写 stderr |
| `--config` | 服务端 TOML，不是发布 YAML，也不是普通管理客户端的地址回落 |

公开只读允许无 token；发布和管理命令按权限要求读取凭据。不要把 token 明文放进 argv。发布配置使用 `--file sitehub.yaml`。

## 命令入口表

| 命令 | 用途 | 认证 |
|---|---|---|
| `sites`、`search`、`related`、`read`、`overview` | 公开目录、检索、相关文档、Markdown 与清单 | 公开读取 |
| `search-stats` | 查看公开索引的总量、站点及分区计数 | 门户读取策略 |
| `admin status` | 查询远端版本、就绪检查、处理队列和索引状态 | admin |
| `admin config` | 查询远端加载的脱敏配置及来源 | admin |
| `mcp`、`setup` | stdio 桥接与宿主配置 | 公开 MCP，不把凭据写入宿主配置 |
| `site list`、`site show` | 公开站点登记信息 | 公开读取 |
| `site create` | 登记站点 | admin |
| `site update demo --visibility private` | 即时设置可见性；show 显示结果 | 本站 manage / admin |
| `site source set/show/remove/pause/resume` | 管理无需构建的Git来源；需要manage/admin，凭据只传名称，详见[Git同步](https://mudssky.github.io/guide/git-sync/) |  |
| `publish` | 发布目录、归档或 YAML 多分区；缺省增量，`--no-incremental`整包 | 本站 publish / admin |
| `release list` | 查看版本 | 公开读取 |
| `release activate`、`release reindex`、`release rollback` | 激活、重处理和历史栈回滚 | 本站 publish / admin |
| `release diff` | 比较版本文件快照 | 本站 publish / admin |
| `site domain list/add/remove/primary` | 管理额外域名与主域名 | 本站 manage / admin |
| `token create/list/revoke` | 签发、查看、吊销 token | admin |
| `preview`、`dev` | 本地预览；preview 可选完整 sitehub，dev 监听并自动刷新 | 无，不读取服务端设置 |
| `preview list/delete` | 管理远端命名预览通道 | 本站 publish / admin |
| `serve` | 启动服务 | 使用服务端配置 |
| `healthcheck` | 检查探针，默认 `/readyz` | 无客户端 token 要求 |
| `config show`、`config check` | 展示有效配置与离线校验 | 本机服务端配置 |
| `version` | 版本信息 | 无 |

用 `sitehub <命令> --help` 查看当前二进制的精确参数。命令表是导航，不将管理写操作包装成无认证的查询。

## 远端实例诊断

已保存默认实例后，可以省略 `--server`。

终端窗口

```


sitehub --token-file secrets/admin-token admin status

sitehub --token-file secrets/admin-token admin config --json

sitehub search-stats --json
```

`admin status` 能在搜索依赖降级时返回状态，此时搜索统计可能省略。`search-stats` 在索引正常且无文档时返回零，收到 `search_unavailable` 时退出 1 并保持 stdout 为空。检查本机服务配置用 `config show`。

## 本地预览与开发

原理、与线上的差异和各模式分工见 [本地预览与 dev 模式](https://mudssky.github.io/design/local-preview/)。

先构建各分区产物，让 `sitehub.yaml` 的 `from` 指向实际存在的目录：

终端窗口

```


# 在 sitehub 仓库中构建六个分区与 Markdown 外壳，再从源码启动

pnpm dev-site:build

pnpm go-template-ui:build

go run ./cmd/sitehub preview




# 已安装 CLI 时

sitehub preview --file sitehub.yaml --open

sitehub preview --section /storybook/

sitehub dev --section wiki --section /storybook/
```

缺省启用全部分区，`--section` 可重复，`wiki` 与 `/wiki/` 等价。未启用分区返回说明页。 站点使用 `http://<site>.localhost:4310/`；`http://localhost:4310/` 跳转到站点。 只绑定双栈回环地址。`--port` 选择起始端口，默认最多试 20 个连续端口，`--strict-port` 要求精确使用该端口。

`preview` 不监听；`dev` 监听 YAML 和已启用的 `from`，200ms 去抖后刷新页面。 静态分区只重建文件索引；Markdown 改动重抽所属分区，复用其它分区的结果，HTML 按请求渲染。 失败保留上一成功代次，终端和页面顶部提示错误，修复后自动恢复。 监听注册失败时会提示并退化为一秒轮询。sitehub 不运行框架构建命令，需要作者另开构建或 watch。 本仓库 `/wiki/` 来自 `dev-site-dist/wiki`，修改 `openwiki/` 后需重新构建。

快速模式无需站点登记、token、数据库或 Meilisearch，不写数据目录；按 Ctrl+C 退出并关闭所有监听器。 搜索入口显示未启用说明。Markdown 外壳、改写后的 `.md` 与关系图可读，llms 和非 Markdown 分区的 Markdown 读取页返回提示 404；来源目录里真实存在的同名文件照常返回。 编译 CLI 前须构建 `pnpm go-template-ui:build`；缺内嵌资源时会告警，需构建资源并重新编译 CLI。

要在另一台电脑（局域网或 tailnet）上看，显式开放监听地址：

终端窗口

```


# 端口模式：站点 http://mybox:4310/，门户 http://mybox:4311/（mybox 为本机短主机名）

sitehub dev --host 0.0.0.0

# 对方解析不了短主机名时，用 IP 或 MagicDNS 全名作为输出地址

sitehub preview --host 0.0.0.0 --public-host 100.64.0.10

# 内网 DNS 有通配记录 *.preview.example.internal 时，保持 <site>.<域名> 单端口形态

sitehub preview --host 0.0.0.0 --base-domain preview.example.internal
```

非回环监听没有鉴权，终端会给出警告。端口模式下站点端口接受任何 Host，可同时用 IP 和名字打开；但 Markdown 外壳的脚本与主题从 `--public-host` 的门户端口加载，打开页面的电脑须能解析这个名字（解析不了就改用 IP 作 `--public-host`）。站点与门户端口成对占用，任一被占时整体顺延。不开放端口时也可在另一台电脑执行 `ssh -L 4310:localhost:4310 <本机>` 后打开 `http://<site>.localhost:4310/`。

本地模式不读取服务端环境或 token；显式 `--config`、`--server`、`--token-file` 返回退出码 2。 `--json` 不改变人读启动输出。本地 flag 仅属于 `preview` 本身，`preview list/delete` 不接受这些 flag，继续按远端通道合同执行。

### 一次性完整 sitehub

终端窗口

```


pnpm --filter @sitehub/web build

pnpm go-template-ui:build

go run ./cmd/sitehub preview --mode sitehub --open

# 自己提供本机 Meili 时可加关键词搜索

sitehub preview --mode sitehub --search --meili-url http://127.0.0.1:7700
```

默认 `--mode site` 保持快速预览。完整模式同进程创建临时目录与 SQLite，内部登记并上传整站，内容与可选索引处理就绪后才输出访问地址和耗时。 站点仍为 `http://<site>.localhost:<port>/`，门户为 `http://localhost:<port>/`，MCP 为门户的 `/mcp`；llms、页面 Markdown、Markdown 外壳与线上共用生成链。 不需要 token，不读取用户 `SITEHUB_*` 环境、TOML 或 secret；搜索凭据只能显式用 `--meili-key-file` 提供。门户或外壳未嵌入时会告警，按提示构建并重新编译 CLI。

`--file`、`--port`、`--strict-port`、`--open` 继续可用。完整模式只绑定双栈回环，禁止 `--section`、`--host`、`--public-host`、`--base-domain`，这些组合退出 2；`dev --mode` 为未知 flag。 此模式只导入一次，产物变化后重启。`--search` 仅开启关键词；`--meili-url` 和 `--meili-key-file` 要求同时开启搜索，三个搜索 flag 都仅用于完整模式。 Meili 地址只接受 HTTP(S) 回环地址（localhost、127.0.0.0/8、::1），启动前两秒探活，失败退出 1 且不创建临时数据目录。 每次搜索用独立 `sitehub-local-<8 位 hex>` 索引，正常服务端仍用 `documents`，不启用 embedding。未开启搜索时显示服务端现有降级提示。

Ctrl+C、SIGTERM、导入失败走同一清理路径：停 HTTP 与 workers、删除临时 Meili 索引、关 SQLite、删除临时数据目录并释放端口。 删除索引失败只告警，按输出索引名手动清理。SIGKILL/断电可能留下系统临时目录中的 `sitehub-preview-*` 或 `sitehub-local-*` 索引；确认无会话使用后手动移除，不自动回收其他会话。

## 查询文档

查询命令按可读站点范围返回结果；公开内容默认无需 token，私有站点需在环境或 token 文件中提供本站 read / publish / manage 或 admin。下面按一次典型的查找顺序排列：

终端窗口

```


# 1. 看看有哪些站点；多个 --tag 取或

sitehub sites --tag lifeops --tag xdl




# 2. 在限定范围里搜索；flag 与 q 内的结构化语法等价，可以混用

sitehub search 'Button' --site ui-kit --type storybook --kind component

sitehub search 'tag:lifeops "release guide" -draft in:title' --match all --group page




# 3. 读完整页面：路径取搜索结果的 path，开头的 / 可省略

sitehub read sitehub-dev guide/search




# 4. 不确定该搜什么时，先读站点目录或某个分区的清单

sitehub overview sitehub-dev

sitehub overview sitehub-dev --section /storybook/




# 5. 找和某一页讲类似内容的其它页面

sitehub related sitehub-dev /guide/publish/ --limit 10




# 实例配置了 embedding 时，可以按意思检索；不可用会自动降级为关键词

sitehub search '怎么取消正在进行的发布' --mode hybrid --ratio 0.5 --site sitehub-dev --json
```

查询语法与 `--match`、`--group`、`--mode` 的含义见 [搜索](https://mudssky.github.io/guide/search/)。

**默认范围**：`sites` 与 `search` 会从当前目录向上找最近的 `sitehub.yaml`（遇到 `.git` 停止），没有显式指定 site/tag 时用其中的 site 作为范围，所以在项目目录里直接 `sitehub search 关键词` 就只搜本项目。`--site`、`--tag` 或 q 里的 `site:` / `tag:` 会跳过这个默认值；`--all` 只取消默认范围，不移除显式筛选。构建目录不需要存在。

**给脚本用**：加 `--json` 后 stdout 是单个 JSON 值，不混入进度文字。`search --json` 输出原始 SearchResults，`read --json` 输出 `{site,path,markdown}`，`overview --json` 输出 `{site,text}`（指定分区时附带 section）。例如取第一条命中的完整正文：

终端窗口

```


hit=$(sitehub search '备份' --site sitehub-dev --group page --json | jq -r '.hits[0].path')

sitehub read sitehub-dev "$hit"
```

`sitehub search` 缺省使用 hybrid、ratio 0.5；`--mode keyword` 明确使用关键词，`--ratio 0` 仍保留零权重。以 JSON 里的 `mode_used` 判断实际模式，`degraded_reason` 区分未配置、provider 故障、向量不完整、超时，以及 `semantic_rate_limited` / `semantic_cooling_down`。未配置 embedder 时缺省查询仍返回关键词结果并标明原因。宿主只支持 stdio MCP 时，用 `sitehub mcp` 桥接，配置流程见 [MCP 指南](https://mudssky.github.io/guide/mcp/)。

## 管理操作的常用参数

- `publish`：无位置参数时读 `sitehub.yaml`；位置参数与 `--file` 不能混用。默认等待 5 分钟，`--no-activate` 预发、`--no-wait` 不等处理。
- `publish --preview-branch`：独立 bool，与 `--preview <alias>` 互斥；分支 `feat/Foo_bar` 变为 `feat-foo-bar`。优先取来源目录的 Git 分支，归档用当前目录；分离 HEAD/非 Git 环境依次回落 `GITHUB_HEAD_REF`、`GITHUB_REF_NAME`，缺分支时退出 2。别名小写、非字母数字连续段折叠为 `-`、去首尾分隔符并按 DNS label 预算截断；规范化相同会覆盖同一预览通道，最终别名写 stderr，`--preview-ttl` 同样有效。
- `publish --open`：成功输出后打开服务端返回的预览或站点地址，`--no-wait` 也可用；浏览器失败只告警，不影响退出码或单值 JSON stdout。
- `release list`：`--limit` 默认 20，范围 1–100。
- `release diff`：可固定 from/to；`--limit` 默认 100、范围 1–1000，`--offset` 范围 0–1000000；有截断时用相同两端继续翻页。
- `site domain primary`：传已有绑定域名，或用 `--default` 恢复默认域名，不能混用。
- `token create`：`--name`、可重复 `--scope`、可选 RFC 3339 `--expires-at`；新 secret 只返回一次。名称会公开，不要用来放敏感信息。

## 输出与退出码

| 退出码 | 意义 |
|---|---|
| 0 | 成功；publish 还包括 unchanged、暂时故障警告与等待超时 |
| 1 | 运行期错误：网络/API、打包/读取/输出失败；publish 内容失败或用户取消等 |
| 2 | 参数或配置错误：缺 server、secret 冲突、无效 YAML、非法枚举或参数范围等 |

stdout 的 JSON 不混入进度，错误写 stderr 并带 `sitehub:` 前缀。`publish --json` 是单个最终观察到的 Release；需要保留上传 outcome 与 warnings 时使用 `--json-upload-result`，两者不可混为同一个输出契约。

自动化不要只看 publish 退出 0：仍要检查最终处理状态。发布结果与回滚示例见 [发布一个站点](https://mudssky.github.io/guide/publish/)。

## 依据

- `README.md`：CLI 安装、查询、配置与管理示例。
- `.trellis/spec/backend/cli-guidelines.md`、`error-handling.md`：命令、配置、输出与退出码。
- `cmd/sitehub/root.go`、`query_commands.go`、`query_scope.go`、`publish.go`、`release_diff.go`、`setup.go`：命令实现（均位于 `cmd/sitehub/`）。
- `.trellis/tasks/archive/2026-10/10-17-docs-search-scoping/`：已交付只读命令与后续文档分工。
