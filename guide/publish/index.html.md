<!-- source: sitehub release  -->

# 发布一个站点

sitehub 接收已经构建好的静态产物，不替项目执行构建。一次发布可以把讲解站、组件目录和 API 文档合成一个站点；它们共享 release，但保留各自的分区与内容适配方式。

## 1. 准备站点与发布身份

先由管理员登记站点，并给 CI 签发 `site:demo:publish` 范围的 token。发布者不需要管理员权限；域名管理使用独立的 `site:demo:manage` 范围，不能替代发布权限。

以下示例假定站点 `demo` 已登记，发布凭据已安全保存到本机的 `secrets/demo-token`。这是文件路径占位，不是仓库提供的凭据；不要提交该文件，也不要把 token 明文放进命令参数或日志。

终端窗口

```


export SITEHUB_SERVER=https://docs.example.internal

sitehub version

sitehub site show demo
```

CLI 安装方式见 [CLI 指南](https://mudssky.github.io/guide/cli/)。服务端地址必须是门户地址，而不是某个托管站点的子域名。

## 2. 构建并声明分区

在项目中完成各分区自己的构建，再在项目根目录写 `sitehub.yaml`：

```


site: demo

title: Demo 开发文档

description: 项目的讲解、组件和接口参考

tags: [demo]

sections:

  - path: /

    type: starlight

    from: dist

  - path: /storybook/

    type: storybook

    from: storybook-static

  - path: /api-docs/

    type: openapi

    from: api-docs-dist

    spec: /api-docs/openapi.yaml
```

| 字段 | 使用约定 |
|---|---|
| `site` | 已登记的站点名；`--site` 可以覆盖 |
| `title`、`description`、`tags` | 激活时覆盖站点登记元数据，应以本文件为准 |
| `sections[].path` | 以 `/` 开头、结尾且唯一；根分区可与独立前缀共存，非根分区不能嵌套 |
| `type` | 当前支持 `starlight`、`storybook`、`openapi`、`html` |
| `from` | 相对配置目录的构建目录，必须位于配置目录内；内部链接不跟随 |
| `spec` | OpenAPI 分区所需的站内规范路径；规范文件也要包含在发布产物中 |
| `llms` | 默认 `generated`；`artifact` 表示保留 producer 自带的清单 |

配置最多 1 MiB、分区 1–64 项；未知字段、重复键、多文档、锚点和别名都不接受。所有标量必须是字符串：例如年份标题要写成 `title: "2026"`，不要使用数字或布尔值。

CLI 会流式组装目录，生成不含本机 `from` 路径的 `sitehub.json`；不要把发布 YAML 与产物清单混为一谈。全局 `--config` 指服务端 TOML，发布 YAML 使用 `--file`。

## 3. 上传并理解结果

终端窗口

```


sitehub --token-file secrets/demo-token publish --file sitehub.yaml

# 适合脚本：保留 outcome、最终 release 与上传警告。

sitehub --token-file secrets/demo-token publish --json-upload-result

# 单个目录也可以直接发布；此时必须指定站点。

sitehub --token-file secrets/demo-token publish ./dist --site demo
```

默认等待处理，最长 5 分钟；可用 `--wait-timeout 10m` 调整，或用 `--no-wait` 只等上传完成。`--json` 输出最终观察到的单个 Release，`--json-upload-result` 则输出包含 `outcome`、`release` 和可选 `warnings` 的对象。

- `created` 表示创建了 release；`unchanged` 表示产物摘要相同、复用了现有版本，不是只比较 revision。
- `status` 描述 release 的保留状态，`index_status` 描述处理状态；上传成功不等于内容已经可检索。
- 内容处理失败退出 1；暂时故障或等待超时会警告并退出 0。因此自动化要结合最终状态判断，不能把退出 0 一概解释为整链完成。
- 处理失败时静态产物仍可能已被激活，生成 Markdown 与搜索则保留上一成功来源。详细边界见 [发布流水线](https://mudssky.github.io/design/pipeline/#promotion)。

相同 revision 的重建应逐字节可复现。若出现 `non_reproducible_build`，检查构建时间戳、随机内容等，并用 release diff 定位文件差异。

## 增量传输

目录与YAML默认按当前版本逐文件SHA-256比较，预览以同名alias为基准，只传变化文件、清单和删除列表。服务端硬链接或复制未变文件，组装完整树后沿原摘要与提交链路。无sitehub.json的纯目录、显式tar.gz和`--no-incremental`走整包；旧服务 404/405、缺快照 409 正常回退；读清单的 5xx、网络超时、响应超限或格式错误也回退并提示，401/403 保持失败。差异上传只对 409 base\_unavailable 重试，复用文件实算摘要不符也返回该错误。数据目录必须位于大小写敏感的文件系统。

增量不保留空目录，普通文件摘要与整包一致。版本文件永不原地修改，保留清理不破坏其它版本共享inode；备份展开为独立文件。human显示上传与复用数，JSON仍按原Release/UploadReleaseResult合同，后者增加transfer。

## 4. 预发、差异与回滚

终端窗口

```


sitehub --token-file secrets/demo-token publish --no-activate --json

sitehub release list demo

# RELEASE_ID 使用上一步实际返回的 id。

sitehub --token-file secrets/demo-token release activate demo "$RELEASE_ID"

sitehub --token-file secrets/demo-token release diff demo

sitehub --token-file secrets/demo-token release rollback demo
```

`--no-activate` 上传预发版本，不切换公开站点。rollback 从激活历史栈弹出上一个可用版本，不是任取创建时间最新的旧 release；栈空时返回 `rollback_unavailable`。diff 与写操作都需要本站发布权限或 admin。

## CI 与产物边界

仓库内 `actions/publish` 复用同一 CLI，不接收构建目录输入；用 `file` 指定 `sitehub.yaml`，各分区的 `from` 由该文件声明。发布输入为 `server`、`token`、`file`、`working-directory`、`wait-timeout`，另有可选的 `go-cache-prefix` 控制缓存命名。只在可信发布 job 中提供服务地址和站点级 token。action 的 `release-status` 是 `release.status`，不是 `index_status`。不要从不可信 PR 执行带发布凭据的 job。

打包会排除 `.git`，但其他点文件仍可能上传、计入摘要和文件数，而托管默认拒绝点段路径（根 `.well-known` 有专门例外）。**不要把忽略规则当作发布白名单**：构建目录必须只包含可公开的内容，尤其不能包含 `.env` 或凭据。

## 依据

- `README.md`：安装、发布、CI 发布与差异流程。
- `.trellis/spec/backend/cli-guidelines.md`：发布配置、等待、JSON、退出码和 action 合同。
- `.trellis/spec/backend/release-guidelines.md`、`hosting-guidelines.md`：激活、回滚、成功来源与点文件策略。
- `cmd/sitehub/publish.go`、`internal/publishcfg/config.go`、`internal/release/service.go`、`actions/publish/action.yml`：实现来源。
