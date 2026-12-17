# SiteHub

[English](README.md) | **简体中文**

多分区文档门户与纯静态站点导出器：一份 `sitehub.yaml`，既可零后端直出 GitHub Pages（自带跨分区 Pagefind 搜索与静态三层 `llms.txt`），也可在团队内自托管为多项目聚合门户与 MCP 文档入口。

- **在线文档与实机 Demo（由 `sitehub export` 导出发布）**：<https://mudssky.github.io/sitehub/>
- **纯静态跨分区搜索体验**：<https://mudssky.github.io/sitehub/_sitehub/search/>
- **AI Agent 入口（`llms.txt`）**：<https://mudssky.github.io/sitehub/llms.txt>

[![观看 SiteHub 产品演示视频（01:28 · 中文）](assets/pv-zh-poster.png)](https://mudssky.github.io/sitehub/video/?lang=zh)

[在线观看（中文版）](https://mudssky.github.io/sitehub/video/?lang=zh) · [在线观看（English）](https://mudssky.github.io/sitehub/video/?lang=en) · [下载 MP4（720p，4.7 MB）](https://github.com/mudssky/sitehub/releases/download/v0.4.0/sitehub-pv-zh-720p.mp4)

> 本仓库为 SiteHub **公开分发仓**，提供预编译二进制、一键安装脚本、自托管配置示例、GitHub Actions 封装、OpenAPI 契约与 Issue 反馈入口。核心源码当前保持私有维护，预编译二进制可免费用于个人与商业项目（详见 [LICENSE](LICENSE)）。

## 核心能力

- **一份 `sitehub.yaml` 组装多分区**：把 Starlight 讲解站、原始 Markdown 文件夹、Storybook 组件目录、OpenAPI（Scalar）文档与纯 HTML 拼成同一个版本化站点；通过 `search: false` 精确排除不参与检索的分区。
- **零后端纯静态导出（`sitehub export`）**：一条命令导出至 GitHub Pages / Cloudflare Pages，自动重写 `--base-path` 子路径、生成 `.nojekyll` 与 `404.html`、输出静态三层 `llms.txt` + 单页 `.md`，并把全部可搜索分区统一编进分片 **Pagefind 客户端搜索索引**（`/_sitehub/search/` + 任意页 `Alt+K` 搜索浮层）。
- **多项目自托管门户（`sitehub serve`）**：单二进制 Go 服务 + 可选 Meilisearch，提供多站点托管、跨站聚合搜索、作用域发布令牌、版本差异比对与原子回滚，以及 `sitehub setup` 一键接入 Claude Code / Codex / Cursor 的只读 MCP 工具。

## 安装 CLI

### 一键安装（Linux / macOS，amd64 / arm64）

```sh
curl -fsSL https://raw.githubusercontent.com/mudssky/sitehub/main/install.sh | sh
```

指定版本或安装目录：

```sh
curl -fsSL https://raw.githubusercontent.com/mudssky/sitehub/main/install.sh \
  | SITEHUB_VERSION=v0.4.0 SITEHUB_INSTALL_DIR="$HOME/.local/bin" sh
```

### 手动下载

从 [GitHub Releases](https://github.com/mudssky/sitehub/releases) 下载对应平台的 `sitehub_<version>_<os>_<arch>.tar.gz` 与 `SHA256SUMS`，校验摘要后将 `sitehub` 放入 `PATH`。

## 快速上手

### 1. 零后端导出纯静态站到 GitHub Pages

准备 `sitehub.yaml`（参考 [examples/sitehub.yaml](examples/sitehub.yaml)）后执行：

```sh
sitehub export \
  --file sitehub.yaml \
  --out _site \
  --base-path /my-repo \
  --site-url https://your-user.github.io/my-repo/
```

说明：

- 默认 `--search-engine auto` 调用内置锁定的 Pagefind 运行时生成 `/_sitehub/search/pagefind/` 跨分区索引（需 Node.js >= 24），无可用 Node 时自动回退至 `/_sitehub/search/index.json`。
- 可显式指定 `--search-engine json`（纯 Go 零 Node 依赖）或 `--no-search`。

### 2. GitHub Actions 集成

#### 自动导出并发布 GitHub Pages

```yaml
- uses: mudssky/sitehub/actions/export@main
  with:
    version: v0.4.0
    file: sitehub.yaml
    out: _site
    base-path: /${{ github.event.repository.name }}
    site-url: https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}/
```

#### 发布到自托管 SiteHub 实例

```yaml
- uses: mudssky/sitehub/actions/publish@main
  with:
    version: v0.4.0
    server: ${{ vars.SITEHUB_SERVER }}
    token: ${{ secrets.SITEHUB_TOKEN }}
    file: sitehub.yaml
```

### 3. 自托管服务端部署

部署配置示例见 [examples/compose.example.yaml](https://github.com/mudssky/sitehub/blob/main/examples/compose.example.yaml)、[examples/sitehub.example.toml](https://github.com/mudssky/sitehub/blob/main/examples/sitehub.example.toml) 与 HTTP 契约 [api/openapi.yaml](https://github.com/mudssky/sitehub/blob/main/api/openapi.yaml)。

## 问题与建议

欢迎在 [GitHub Issues](https://github.com/mudssky/sitehub/issues) 提交缺陷报告、使用咨询与功能建议。
