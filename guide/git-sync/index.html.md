<!-- source: sitehub release  -->

# Git 同步

Git 来源适合仓库中已经存在可发布内容的 Markdown 与 HTML 分区。服务端检查分支新提交，按指定目录的 `sitehub.yaml` 组装并发布。需要构建的站点继续使用 [CI 发布](https://mudssky.github.io/guide/publish/)；sitehub 不执行仓库里的构建脚本、hooks、filters 或其它代码。

## 配置允许的来源

`git.allowed_hosts` 为空时同步停用。由服务端管理员先配置允许的精确主机，再重启服务：

```


[git]

sync_interval = "10m"

timeout = "2m"

allowed_hosts = ["git.example.internal"]

allow_http_hosts = []

max_bytes = 0

max_files = 0




[git.credentials.private]

hosts = ["git.example.internal"]

sites = ["docs"] # 可选，空列表允许任意站点

allow_http = false # 默认不在 HTTP 发送凭据

username = "git"

token_file = "/run/secrets/sitehub_git"
```

间隔最小 `1m`；`max_bytes = 0` 继承 `limits.upload_bytes`，`max_files = 0` 继承 `limits.files`。拉取响应总量和导出工作树 payload 分别受字节预算约束，文件与目录也计数。单次拉取有总时长限制。

裸主机只允许协议默认端口，包括显式写出的默认端口；要连接其它端口，名单必须写出该端口。HTTP 默认禁止，`allow_http_hosts` 必须是允许名单的精确子集。所有重定向都拒绝，不自动使用代理环境变量。

凭据可用 `SITEHUB_GIT__CREDENTIALS__PRIVATE__TOKEN_FILE` 引用文件，也支持对应的 `TOKEN` 环境值；两者不能同时设置。文件最多 64 KiB，只裁剪末尾 CR/LF。凭据名是 1–63 位小写字母、数字和下划线，以字母开头，禁止连续下划线。API 只接收凭据名，token 不进数据库、API、配置报告或日志。轮换凭据后重启服务。

## 准备来源目录

例如仓库内 `docs/sitehub.yaml`：

```


site: docs

sections:

  - {path: /, type: markdown, from: content}

  - {path: /assets/, type: html, from: assets}
```

`from` 相对这个 YAML 的目录。目标站点由登记命令确定，YAML 不能使同步写入其它站点。只允许 `markdown` 与 `html`；越界、链接、特殊文件、超预算或不支持的分区会使本次同步失败，当前版本照常提供。

拉取是 go-git 的单分支浅请求，随后安全导出指定提交的普通文件。没有服务端构建、子模块检出或 LFS 下载；LFS 指针保留为普通文本。

## 登记、暂停和移除

这些命令需要本站 manage 或 admin：

终端窗口

```


sitehub site source set docs --git https://git.example.internal/docs.git --branch main --path docs --credential private

sitehub site source show docs

sitehub site show docs

sitehub site source pause docs

sitehub site source resume docs

sitehub site source remove docs
```

公开仓库省略 `--credential`；设置时可用 `--enabled=false` 保持暂停。控制台站点详情的「Git 同步」展示最近结果、成功提交、最近尝试、失败次数和下次时间；展开后可查看来源、暂停、恢复和移除。仓库地址和凭据名只在管理接口返回。

来源被移除后已有版本保留。站点删除在同一来源发布门闩内完成，来源随站点事务级联删除；删除失败保留来源。

## 新提交与回滚

首次成功同步后记录完整提交 SHA。以后分支 SHA 相同只更新 `unchanged` 状态，不重新上传或激活，所以手动回滚不会被同一提交撤销。下一次新提交会再次发布并激活。修改来源的仓库、分支或目录会清除旧的成功 SHA，重新同步该配置。

版本的 revision 为完整 SHA，说明是截断的提交标题，上传者为 `git-sync`。组装复用 CLI 的安全打包规则与原发布、摘要、激活、保留及内容处理流水线；同步状态表示拉取与发布结果，异步内容/索引状态仍在版本详情中查看。

## 失败和退避

临时失败记录固定安全摘要并指数退避，最长 6 小时。分支在拉取中移动不计失败，按 interval 重试。sitehub.yaml 非法等确定性错误记录 last\_failed\_sha，同 SHA 不重复完整下载；新提交或重新设置来源后再试。暂停保留历史，恢复立即安排一次检查。来源配置代次防止旧作业覆盖新状态；变更与最终发布串行协调。服务关闭时取消拉取、等待流式打包生产者、清理临时目录，再关闭数据库。

关停在已提交成功后保留独立 3 秒完成落库窗口，仍用来源 revision CAS 防止覆盖变更。对象存储改为临时 filesystem，缓存限制 8 MiB，结束或取消时关闭清理；只导出 path 子树（导出后该树成为发布根），外部链接/子模块不影响，内部子模块跳过，LFS 指针仍为普通文本。凭据必须绑定 hosts，可选 sites，默认不在 HTTP 发送；主机名单中的 DNS 解析到回环/链路本地/未指定地址会拒绝，显式 IP 为管理员例外。

版本提交与成功 SHA 状态按顺序记录。若进程在上传已提交、来源状态尚未完成时硬退出，重启可能再次拉取和上传；摘要判重只比较当时的当前版本，其间若发生回滚或激活，也可能再次发布并激活。本期未提供跨这两步的崩溃原子提交。

REST 使用 `GET/PUT/DELETE /api/v1/sites/{site}/source` 与 `POST /api/v1/sites/{site}/source:pause`、`:resume`。均需 manage，管理响应使用 `private, no-store`；Site.git\_sync 只对 manage/admin 返回，匿名/read/publish 不含该字段；site show 按相同权限附带状态。
