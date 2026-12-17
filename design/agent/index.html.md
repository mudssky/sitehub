<!-- source: sitehub release  -->

# 内容生成与 Agent 入口

这一章回答：Agent 拿到门户或站点地址后该从哪里读？页面 Markdown 地址如何确定，处理中读到的又是哪一版内容？版本发布的完整规则见[整链成功晋升](https://mudssky.github.io/design/pipeline/#promotion)，这里聚焦读取契约。 承接[聚合搜索](https://mudssky.github.io/design/search/)，找到结果后还要读正文；正文如何产生见[内容适配器](https://mudssky.github.io/design/adapters/)。

## 三层目录，而不是一个巨大的全文

| 层次 | 地址（各自 Host） | 内容 | 对应 MCP 工具 |
|---|---|---|---|
| 门户 | `/llms.txt` | 站点标题、一句描述、站点与 llms 地址、MCP 用法，不列页面 | `list_sites` 提供结构化站点摘要 |
| 站点 | `/llms.txt` | 简介、可选设计入口和分区清单链接，单分区也不展开页面；生成正文最多 8 KiB | `site_overview` |
| 分区 | 根为 `/_root/llms.txt`，非根如 `/storybook/llms.txt` | 页面层级、组件用途或按 tag 分组的 operation | `section_overview` |
| 页面 | 清单给出的 `.md` 地址 | 完整页面、组件或 operation Markdown | `read_page` |

查看 Mermaid 源码

```mermaid
flowchart TB
  Portal[门户 llms.txt] --> Site[站点 llms.txt]
  Site --> Section[分区 llms.txt]
  Section --> Page[页面 Markdown]
```

根生成分区清单位于 `/_root/llms.txt`；若站点声明了 `/_root/` 分区（忽略大小写），根清单改用 `/_root/root/llms.txt`，以免占用该分区地址。MCP `section_overview` 的 `section: "/"` 读取这个独立根分区清单，不等于 `site_overview` 的站点目录。跟随实际返回的清单链接，不硬编码后备地址。

HTML/Starlight 清单按目录列页面，不重复列每个 heading；Storybook 列组件用途；OpenAPI 按 tag 列 operation，并保持 H1 后第一内容行为原始规范链接。

`llms-full.txt` 只在分区层拼接实际页面 Markdown，默认上限 2 MiB，超过就不生成、清单也不链接。根分区的 full 位于 `/llms-full.txt`；唯一非根分区不会因此获得一个根 full 别名。

## 地址规则与碰撞

下述普通 Markdown 资产优先与 `design.md` 原样资产规则适用于 HTML、Starlight、Storybook、OpenAPI 分区。Markdown 分区的源页面返回成功生成的改写正文，并参与页面与标题索引，不属于这些原样资产例外；其地址与外壳见[内容适配器](https://mudssky.github.io/design/adapters/)。

| 内容 | 原站地址示例 | 对外 Markdown 地址 |
|---|---|---|
| 根目录页 | `/` | `/index.html.md` |
| 目录页 | `/guide/` | `/guide.md` |
| 旧目录页地址 | `/guide/` | `/guide/index.html.md` 继续可读 |
| 组件 | `/storybook/?path=/docs/button--docs` | `/storybook/components/button.md` |
| 接口 | Scalar operation 锚点 | `/api-docs/operations/<id>.md` |
| heading | 页面内的 `#anchor` | 所属页面的 Markdown，不另生成一页 |

根页 canonical 地址已经固定为 `/index.html.md`；`/.md` 只是兼容虚拟入口，仍可读取，但新清单和搜索结果不再生成它。虚拟入口 miss 直接 404，绝不读取磁盘隐藏文件 `.md`。

地址不能只靠拼接猜测：若产物存在普通 `/guide.md`，它优先原样返回，生成目录页则继续用 `/guide/index.html.md`，清单与搜索会给出该旧地址。嵌套路径同样适用。以目录或搜索返回的地址为准，可以避免普通 Markdown 与生成 alias 混淆。

## design.md 与 producer 文件

产物根的普通 `design.md` 原样提供，不提取进搜索，也不注入来源提示。sitehub 生成的根 llms 会列出“设计”入口；如果同时存在 `/design/` 页面，它保留 `/design/index.html.md`，不和设计资产混淆。

`llms: artifact` 让生产者负责目录与 full：文件字节原样返回，不注入设计入口、不补来源提示、不投影主域名。唯一非根 artifact 分区的站点根 llms 可以 alias 到其 canonical 文件，但文件缺失不会偷偷换成其他根文件。

## 三入口同源

查看 Mermaid 源码

```mermaid
flowchart TB
  Markdown[站点 Markdown] --> Reader[content.Reader]
  API[页面 REST API] --> Reader
  MCP[MCP read_page] --> Reader
  Reader --> Success[已晋升成功正文]
```

Reader 选择已晋升的成功版本，并按站点 visibility 与读取身份过滤；成功晋升不意味着把 private 站点改为 public。同一 UUID 的 reindex 也有新的 Version，不能只看 release ID 判断内容是否已更新。

| 时序 | HTML | 生成页面 / overview |
|---|---|---|
| A 成功 | A | A |
| B 激活，pending/running | B | A，并提示来源 UUID / Version |
| B 处理 failed | B | 仍为 A，并提示来源 |
| B 成功 | B | B，旧来源提示消失 |

回退时，当前产物新增/移除 design.md 或普通 `.md` 碰撞文件，generated 清单会按当前资源状态适配链接，但正文仍来自旧成功版本。producer 文件不参与这种改写。主域名投影也只作用于生成 llms/full 的同 origin 链接，不改页面 Markdown 原字节。

Markdown MIME 为 `text/markdown; charset=utf-8`，llms 为 `text/plain; charset=utf-8`；Agent 资源固定 `no-cache`，生成资源 ETag 包含成功 Version 以及影响来源提示的状态。

## MCP 的传输边界

MCP 位于门户 Host `/mcp`，使用 Streamable HTTP、无状态 JSON 响应，没有写工具。`auth.anonymous_read` 允许时可匿名调用，关闭时需要门户读取身份；私有内容仍须本站读取权限。四个内容工具始终注册，启用搜索时追加 `search_docs` 和 `related_docs`，共六个工具，均复用现有内容或搜索服务。`list_sites` 的 tag 可为单值或非空数组，多值 OR；搜索的结构化筛选、短语等语法见[搜索章节](https://mudssky.github.io/design/search/)。

Host allowlist 与跨来源保护始终生效：允许匿名读取不等于允许任意 Host 或不可信浏览器跨来源调用。工具参数错误返回安全 IsError，和 JSON-RPC 传输错误分开。

## 常见误解

- **误解：所有 llms 都由 sitehub 生成。** → 实际 artifact 模式保留生产者文件原字节。
- **误解：根页应新生成 `/.md` 链接。** → 实际 canonical 是 `/index.html.md`，`/.md` 仅兼容旧链接。
- **误解：短地址总指向生成正文。** → 普通资产优先有分区边界，不能套用于 Markdown 源页；以目录与搜索返回的地址为准。
- **误解：MCP 重新生成一份正文。** → 实际与站点 Markdown、页面 API 共用 Reader。
- **误解：所有 design.md 都自动进入搜索。** → 普通原样设计资产只有目录入口，不代表正文索引；Markdown 分区源页遵循前述生成与索引规则。

## 依据

- `.trellis/spec/backend/content-guidelines.md`：三层目录、artifact、Reader、回退与地址。
- `.trellis/spec/backend/agent-guidelines.md`：工具合同、根页 canonical 与传输保护。
- `.trellis/spec/backend/hosting-guidelines.md`：虚拟根入口、碰撞优先级与缓存。
- `internal/content/model/markdown.go`、`internal/content/agent_addresses_test.go`：根 `/index.html.md` 与目录短地址。
- `internal/agent/render/overview.go`、`internal/content/root_layering_test.go`：站点目录、8 KiB 上限与根分区命名空间。
