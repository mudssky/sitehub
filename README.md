# SiteHub

**English** | [简体中文](README.zh-CN.md)

Multi-section documentation portal & static site exporter with aggregated cross-section search, three-tier `llms.txt`, and MCP access for AI agents.

- **Online Documentation & Live Demo (exported by `sitehub export`)**: <https://mudssky.github.io/sitehub/>
- **Cross-section Static Search Demo**: <https://mudssky.github.io/sitehub/_sitehub/search/>
- **Agent Index (`llms.txt`)**: <https://mudssky.github.io/sitehub/llms.txt>

[![Watch SiteHub Product Demo (01:34 · English)](assets/pv-en-poster.png)](https://mudssky.github.io/sitehub/video/?lang=en)

[Watch Online (English)](https://mudssky.github.io/sitehub/video/?lang=en) · [Watch Online (中文)](https://mudssky.github.io/sitehub/video/?lang=zh) · [Download MP4 (720p, 4.9 MB)](https://github.com/mudssky/sitehub/releases/download/v0.4.0/sitehub-pv-en-720p.mp4)

> This repository is the **public distribution repository** for SiteHub prebuilt binaries, installation scripts, deployment examples, GitHub Actions wrappers, OpenAPI contract, and issue tracking. The core implementation is currently maintained privately; prebuilt binaries are free to use (see [LICENSE](LICENSE)).

## Key Capabilities

- **Multi-Section Assembly (`sitehub.yaml`)**: Combine Starlight docs, raw Markdown repositories, Storybook component catalogs, OpenAPI (Scalar) references, and plain HTML into a single versioned site.
- **Zero-Backend Static Export (`sitehub export`)**: Export any `sitehub.yaml` site directly to GitHub Pages / Cloudflare Pages with `--base-path` rewriting, `.nojekyll`, `404.html`, static `llms.txt` + per-page `.md`, and unified **Pagefind cross-section client-side search** (`/_sitehub/search/` + floating `Alt+K` widget).
- **Self-Hosted Multi-Site Portal (`sitehub serve`)**: Single Go binary + optional Meilisearch for multi-site static hosting, atomic release activation/rollback, scoped publish tokens, cross-site aggregated search, and read-only MCP endpoints.

## Install CLI

### Quick Install (Linux / macOS, amd64 / arm64)

```sh
curl -fsSL https://raw.githubusercontent.com/mudssky/sitehub/main/install.sh | sh
```

Pin a specific version or install directory:

```sh
curl -fsSL https://raw.githubusercontent.com/mudssky/sitehub/main/install.sh \
  | SITEHUB_VERSION=v0.4.0 SITEHUB_INSTALL_DIR="$HOME/.local/bin" sh
```

### Manual Download

Download the matching `sitehub_<version>_<os>_<arch>.tar.gz` and `SHA256SUMS` from [GitHub Releases](https://github.com/mudssky/sitehub/releases), verify the checksum, and place `sitehub` on your `PATH`.

## Quick Start

### 1. Export a Static Site to GitHub Pages (No Server Required)

Create a `sitehub.yaml` (see [examples/sitehub.yaml](examples/sitehub.yaml)) and run:

```sh
sitehub export \
  --file sitehub.yaml \
  --out _site \
  --base-path /my-repo \
  --site-url https://your-user.github.io/my-repo/
```

Notes:

- Default `--search-engine auto` builds a unified cross-section Pagefind index (`/_sitehub/search/pagefind/`) using the pinned Starlight/Pagefind runtime (requires Node.js >= 24) and automatically falls back to `/_sitehub/search/index.json` when Node is unavailable.
- Use `--search-engine json` for pure-Go zero-Node static search, or `--no-search` to disable search artifacts.

### 2. GitHub Actions

#### Export to GitHub Pages

```yaml
- uses: mudssky/sitehub/actions/export@main
  with:
    version: v0.4.0
    file: sitehub.yaml
    out: _site
    base-path: /${{ github.event.repository.name }}
    site-url: https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}/
```

#### Publish to a Self-Hosted SiteHub Instance

```yaml
- uses: mudssky/sitehub/actions/publish@main
  with:
    version: v0.4.0
    server: ${{ vars.SITEHUB_SERVER }}
    token: ${{ secrets.SITEHUB_TOKEN }}
    file: sitehub.yaml
```

### 3. Self-Hosted Server

See [examples/compose.example.yaml](https://github.com/mudssky/sitehub/blob/main/examples/compose.example.yaml), [examples/sitehub.example.toml](https://github.com/mudssky/sitehub/blob/main/examples/sitehub.example.toml), and the HTTP contract in [api/openapi.yaml](https://github.com/mudssky/sitehub/blob/main/api/openapi.yaml).

## Feedback & Issues

Bug reports, CLI usage questions, and feature suggestions are welcome in [GitHub Issues](https://github.com/mudssky/sitehub/issues).
