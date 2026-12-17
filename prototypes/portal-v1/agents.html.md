<!-- source: sitehub release  -->

# Agent 接入

sitehub 在每次发布时把站点内容整理成去掉页面外壳的 Markdown。Agent 可以通过 MCP 搜索和读取，也可以直接读 llms.txt。读取公开，不需要 token。

## MCP 地址

Streamable HTTP，只读。所有站点共用这一个地址，用工具参数限定站点或分区。

## 在客户端里添加

Claude Code Codex Cursor

命令行添加到当前用户：

终端

```
claude mcp add --transport http --scope user sitehub https://docs.example.internal/mcp
```

或者写进项目根目录，团队共用：

`.mcp.json`

```
{
  "mcpServers": {
    "sitehub": {
      "type": "http",
      "url": "https://docs.example.internal/mcp"
    }
  }
}
```

命令行添加：

终端

```
codex mcp add sitehub --url https://docs.example.internal/mcp
```

或者直接编辑配置：

`~/.codex/config.toml`

```
[mcp_servers.sitehub]
url = "https://docs.example.internal/mcp"
```

写进项目的 `.cursor/mcp.json`，或全局的 `~/.cursor/mcp.json`：

`.cursor/mcp.json`

```
{
  "mcpServers": {
    "sitehub": {
      "url": "https://docs.example.internal/mcp"
    }
  }
}
```

## 工具

工具与下面的三层 llms.txt 一一对应：先看目录，再看清单，最后读页面；不确定在哪时直接搜索。

| 工具 | 参数 | 返回 |
|---|---|---|
| `list_sites` | `tag?` | 全部站点及其分区（名称、类型、描述），对应总目录 |
| `site_overview` | `site` | 一个站点的分区目录，对应站点 llms.txt |
| `section_overview` | `site, section` | 一个分区的清单：页面、组件或接口，对应分区 llms.txt |
| `search_docs` | `query, site?, section?, type?, kind?, limit?` | 跨站搜索，返回层级与片段；`type`（starlight、storybook、openapi、html）可以跨站点只搜组件或只搜接口 |
| `read_page` | `site, path` | 一页的 Markdown 正文 |

## 写进 AGENTS.md

让 Agent 在动手前先查一遍，避免重复造组件和接口：

`AGENTS.md`

```
## 先查现成的
- 写新组件、新接口或新的设计规则前，先用 sitehub MCP 查一遍：
  组件用 search_docs 加 type=storybook，接口加 type=openapi；
  要挑组件时先用 section_overview 读该站点组件目录的清单。
- 找到后用 read_page 读完整说明，优先复用；确实不合适再新写，并在说明里写原因。
```

## llms.txt

不接 MCP 也能读。llms.txt 分三层，每层只做一件事，Agent 按需往下读，不会一次拿到整站内容。内容随发布生成，回滚时一起回到旧版本。

| 层 | 地址 | 内容 |
|---|---|---|
| 总目录 | `docs.example.internal/llms.txt` | 只列站点：标题、一句话描述、站点地址、站点 llms.txt；附 MCP 地址 |
| 站点目录 | `<site>.docs.example.internal/llms.txt` | 只列分区：标题、类型、描述、分区 llms.txt。站点只有一个分区时直接给出该分区的清单 |
| 分区清单 | `<site>.docs.example.internal/<分区路径>llms.txt` | 按类型生成：文档是页面列表，Storybook 是组件清单，OpenAPI 是规范地址加接口清单 |
| 页面 | `<site>.docs.example.internal/<页面路径>.md` | 去掉页面外壳的 Markdown；目录式地址加 `index.html.md` |

`docs.example.internal/llms.txt` 现在的内容

```

```

### 往下一层看：lifeops-dev

lifeops-dev 有三个分区，站点目录只列分区，每个分区的清单按类型生成。

分区还可以提供 `llms-full.txt`（该分区全部 Markdown 拼接），超过 2 MiB 时不生成。
