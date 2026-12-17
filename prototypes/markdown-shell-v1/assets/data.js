/* 由 tools/gen-data.cjs 生成，勿手改。字段说明见 design-notes.md「数据」。 */
window.WIKI_DATA = {
 "generatedFrom": "sample-wiki/ 与 prototype/content/（tools/gen-data.cjs 生成，勿手改）",
 "section": {
  "path": "/wiki/",
  "title": "代码 wiki",
  "type": "markdown",
  "graphExport": "/openwiki/"
 },
 "navigation": [
  {
   "title": "CLI",
   "url": "/wiki/guide-cli/"
  },
  {
   "title": "For Agents",
   "url": "/wiki/guide-agents/"
  },
  {
   "title": "MCP",
   "url": "/wiki/guide-mcp/"
  },
  {
   "title": "REST API 概览",
   "url": "/wiki/guide-rest/"
  },
  {
   "title": "modules",
   "url": "/wiki/modules/",
   "children": [
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    }
   ]
  },
  {
   "title": "sitehub 开发文档",
   "url": "/wiki/home/"
  },
  {
   "title": "sitehub 是什么",
   "url": "/wiki/design-overview/"
  },
  {
   "title": "内容生成与 Agent 入口",
   "url": "/wiki/design-agent/"
  },
  {
   "title": "发布一个站点",
   "url": "/wiki/guide-publish/"
  },
  {
   "title": "发布流水线",
   "url": "/wiki/design-pipeline/"
  },
  {
   "title": "托管与 Host 路由",
   "url": "/wiki/design-hosting/"
  },
  {
   "title": "搜索",
   "url": "/wiki/guide-search/"
  },
  {
   "title": "站点与分区模型",
   "url": "/wiki/design-model/"
  },
  {
   "title": "聚合搜索与索引代次",
   "url": "/wiki/design-search/"
  },
  {
   "title": "路线图",
   "url": "/wiki/roadmap/"
  },
  {
   "title": "部署形态与运维",
   "url": "/wiki/design-operations/"
  },
  {
   "title": "鉴权与 token scope",
   "url": "/wiki/design-auth/"
  }
 ],
 "pages": [
  {
   "source": "design-agent.md",
   "path": "/wiki/design-agent/",
   "title": "内容生成与 Agent 入口",
   "type": "architecture",
   "summary": "这一章回答：Agent 拿到门户或站点地址后该从哪里读？页面 Markdown 地址如何确定，处理中读到的又是哪一版内容？版本发布的完整规则见整链成功晋升，这里聚焦读取契约。",
   "body_html": "<h1 id=\"内容生成与-agent-入口\">内容生成与 Agent 入口</h1>\n<p>这一章回答：Agent 拿到门户或站点地址后该从哪里读？页面 Markdown 地址如何确定，处理中读到的又是哪一版内容？版本发布的完整规则见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>，这里聚焦读取契约。</p>\n<h2 id=\"三层目录而不是一个巨大的全文\">三层目录，而不是一个巨大的全文</h2>\n<table>\n<thead>\n<tr>\n<th>层次</th>\n<th>地址（各自 Host）</th>\n<th>内容</th>\n<th>对应 MCP 工具</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>门户</td>\n<td><code>/llms.txt</code></td>\n<td>站点标题、一句描述、站点与 llms 地址、MCP 用法，不列页面</td>\n<td><code>list_sites</code> 提供结构化站点摘要</td>\n</tr>\n<tr>\n<td>站点</td>\n<td><code>/llms.txt</code></td>\n<td>简介、可选设计入口和分区清单链接，单分区也不展开页面；生成正文最多 8 KiB</td>\n<td><code>site_overview</code></td>\n</tr>\n<tr>\n<td>分区</td>\n<td>根为 <code>/_root/llms.txt</code>，非根如 <code>/storybook/llms.txt</code></td>\n<td>页面层级、组件用途或按 tag 分组的 operation</td>\n<td><code>section_overview</code></td>\n</tr>\n<tr>\n<td>页面</td>\n<td>清单给出的 <code>.md</code> 地址</td>\n<td>完整页面、组件或 operation Markdown</td>\n<td><code>read_page</code></td>\n</tr>\n</tbody>\n</table>\n<!-- raw HTML omitted -->\n<p>根生成分区清单位于 <code>/_root/llms.txt</code>；若站点声明了 <code>/_root/</code> 分区（忽略大小写），根清单改用 <code>/_root/root/llms.txt</code>，以免占用该分区地址。MCP <code>section_overview</code> 的 <code>section: &quot;/&quot;</code> 读取这个独立根分区清单，不等于 <code>site_overview</code> 的站点目录。跟随实际返回的清单链接，不硬编码后备地址。</p>\n<p>HTML/Starlight 清单按目录列页面，不重复列每个 heading；Storybook 列组件用途；OpenAPI 按 tag 列 operation，并保持 H1 后第一内容行为原始规范链接。</p>\n<p><code>llms-full.txt</code> 只在分区层拼接实际页面 Markdown，默认上限 2 MiB，超过就不生成、清单也不链接。根分区的 full 位于 <code>/llms-full.txt</code>；唯一非根分区不会因此获得一个根 full 别名。</p>\n<h2 id=\"地址规则与碰撞\">地址规则与碰撞</h2>\n<table>\n<thead>\n<tr>\n<th>内容</th>\n<th>原站地址示例</th>\n<th>对外 Markdown 地址</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>根目录页</td>\n<td><code>/</code></td>\n<td><code>/index.html.md</code></td>\n</tr>\n<tr>\n<td>目录页</td>\n<td><code>/guide/</code></td>\n<td><code>/guide.md</code></td>\n</tr>\n<tr>\n<td>旧目录页地址</td>\n<td><code>/guide/</code></td>\n<td><code>/guide/index.html.md</code> 继续可读</td>\n</tr>\n<tr>\n<td>组件</td>\n<td><code>/storybook/?path=/docs/button--docs</code></td>\n<td><code>/storybook/components/button.md</code></td>\n</tr>\n<tr>\n<td>接口</td>\n<td>Scalar operation 锚点</td>\n<td><code>/api-docs/operations/&lt;id&gt;.md</code></td>\n</tr>\n<tr>\n<td>heading</td>\n<td>页面内的 <code>#anchor</code></td>\n<td>所属页面的 Markdown，不另生成一页</td>\n</tr>\n</tbody>\n</table>\n<p>根页 canonical 地址已经固定为 <code>/index.html.md</code>；<code>/.md</code> 只是兼容虚拟入口，仍可读取，但新清单和搜索结果不再生成它。虚拟入口 miss 直接 404，绝不读取磁盘隐藏文件 <code>.md</code>。</p>\n<p>地址不能只靠拼接猜测：若产物存在普通 <code>/guide.md</code>，它优先原样返回，生成目录页则继续用 <code>/guide/index.html.md</code>，清单与搜索会给出该旧地址。嵌套路径同样适用。以目录或搜索返回的地址为准，可以避免普通 Markdown 与生成 alias 混淆。</p>\n<h2 id=\"designmd-与-producer-文件\">design.md 与 producer 文件</h2>\n<p>产物根的普通 <code>design.md</code> 原样提供，不提取进搜索，也不注入来源提示。sitehub 生成的根 llms 会列出“设计”入口；如果同时存在 <code>/design/</code> 页面，它保留 <code>/design/index.html.md</code>，不和设计资产混淆。</p>\n<p><code>llms: artifact</code> 让生产者负责目录与 full：文件字节原样返回，不注入设计入口、不补来源提示、不投影主域名。唯一非根 artifact 分区的站点根 llms 可以 alias 到其 canonical 文件，但文件缺失不会偷偷换成其他根文件。</p>\n<h2 id=\"三入口同源\">三入口同源</h2>\n<!-- raw HTML omitted -->\n<p>Reader 只选择公开成功身份。同一 UUID 的 reindex 也有新的 Version，不能只看 release ID 判断内容是否已更新。</p>\n<table>\n<thead>\n<tr>\n<th>时序</th>\n<th>HTML</th>\n<th>生成页面 / overview</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>A 成功</td>\n<td>A</td>\n<td>A</td>\n</tr>\n<tr>\n<td>B 激活，pending/running</td>\n<td>B</td>\n<td>A，并提示来源 UUID / Version</td>\n</tr>\n<tr>\n<td>B 处理 failed</td>\n<td>B</td>\n<td>仍为 A，并提示来源</td>\n</tr>\n<tr>\n<td>B 成功</td>\n<td>B</td>\n<td>B，旧来源提示消失</td>\n</tr>\n</tbody>\n</table>\n<p>回退时，当前产物新增/移除 design.md 或普通 <code>.md</code> 碰撞文件，generated 清单会按当前资源状态适配链接，但正文仍来自旧成功版本。producer 文件不参与这种改写。主域名投影也只作用于生成 llms/full 的同 origin 链接，不改页面 Markdown 原字节。</p>\n<p>Markdown MIME 为 <code>text/markdown; charset=utf-8</code>，llms 为 <code>text/plain; charset=utf-8</code>；Agent 资源固定 <code>no-cache</code>，生成资源 ETag 包含成功 Version 以及影响来源提示的状态。</p>\n<h2 id=\"mcp-的传输边界\">MCP 的传输边界</h2>\n<p>MCP 位于门户 Host <code>/mcp</code>，使用 Streamable HTTP、无状态 JSON 响应，不需要 token，也没有写工具。四个内容工具始终可用；启用搜索时追加 <code>search_docs</code>，它与 REST 共用搜索服务。<code>list_sites</code> 的 tag 可为单值或非空数组，多值 OR；搜索已支持结构化筛选、短语等语法，见<a href=\"/wiki/design-search/\">搜索章节</a>。</p>\n<p>Host allowlist 与跨来源保护仍然存在：“无需 token”不等于允许任意 Host 或不可信浏览器跨来源调用。工具参数错误返回安全 IsError，和 JSON-RPC 传输错误分开。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：所有 llms 都由 sitehub 生成。</strong> → 实际 artifact 模式保留生产者文件原字节。</li>\n<li><strong>误解：根页应新生成 <code>/.md</code> 链接。</strong> → 实际 canonical 是 <code>/index.html.md</code>，<code>/.md</code> 仅兼容旧链接。</li>\n<li><strong>误解：短地址总指向生成正文。</strong> → 实际同名普通 Markdown 优先，目录页保留旧地址。</li>\n<li><strong>误解：MCP 重新生成一份正文。</strong> → 实际与站点 Markdown、页面 API 共用 Reader。</li>\n<li><strong>误解：design.md 会自动进入搜索。</strong> → 实际它是原样设计资产，目录入口不代表正文索引。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/content-guidelines.md</code>：三层目录、artifact、Reader、回退与地址。</li>\n<li><code>.trellis/spec/backend/agent-guidelines.md</code>：工具合同、根页 canonical 与传输保护。</li>\n<li><code>.trellis/spec/backend/hosting-guidelines.md</code>：虚拟根入口、碰撞优先级与缓存。</li>\n<li><code>internal/content/model/markdown.go</code>、<code>internal/content/agent_addresses_test.go</code>：根 <code>/index.html.md</code> 与目录短地址。</li>\n<li><code>internal/agent/render/overview.go</code>、<code>internal/content/root_layering_test.go</code>：站点目录、8 KiB 上限与根分区命名空间。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "内容生成与 Agent 入口",
     "anchor": "内容生成与-agent-入口"
    },
    {
     "level": 2,
     "title": "三层目录，而不是一个巨大的全文",
     "anchor": "三层目录而不是一个巨大的全文"
    },
    {
     "level": 2,
     "title": "地址规则与碰撞",
     "anchor": "地址规则与碰撞"
    },
    {
     "level": 2,
     "title": "design.md 与 producer 文件",
     "anchor": "designmd-与-producer-文件"
    },
    {
     "level": 2,
     "title": "三入口同源",
     "anchor": "三入口同源"
    },
    {
     "level": 2,
     "title": "MCP 的传输边界",
     "anchor": "mcp-的传输边界"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "站点与分区模型",
     "url": "/wiki/design-model/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-auth.md",
   "path": "/wiki/design-auth/",
   "title": "鉴权与 token scope",
   "type": "architecture",
   "summary": "这一章回答：谁能读、谁能写，CI 应拿哪种 token？sitehub 的 token 保护操作权限，不是站点访问控制；文档、搜索和只读 MCP 本身公开。",
   "body_html": "<h1 id=\"鉴权与-token-scope\">鉴权与 token scope</h1>\n<p>这一章回答：谁能读、谁能写，CI 应拿哪种 token？sitehub 的 token 保护操作权限，不是站点访问控制；文档、搜索和只读 MCP 本身公开。</p>\n<h2 id=\"操作--scope\">操作 × scope</h2>\n<p>下表的 publish/manage 均指目标站点的 scope：<code>site:demo:publish</code>、<code>site:demo:manage</code>。持有其他站点 scope 不满足本表权限。</p>\n<p>站点名写 <code>*</code> 得到全站 scope：<code>site:*:publish</code> 可以向所有站点（包括以后登记的）发布，<code>site:*:manage</code> 同理管理所有站点的域名。它适合多个仓库共用的 CI token，新站点登记后不必重签；但仍只覆盖同一动作，不含 admin 专属的站点登记与 token 管理。</p>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>匿名</th>\n<th>本站 publish</th>\n<th>本站 manage</th>\n<th>admin</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>原站、门户、llms、页面 API、只读 MCP</td>\n<td>可</td>\n<td>可</td>\n<td>可</td>\n<td>可</td>\n</tr>\n<tr>\n<td>站点与 release 列表/详情、搜索与统计</td>\n<td>可</td>\n<td>可</td>\n<td>可</td>\n<td>可</td>\n</tr>\n<tr>\n<td>上传、activate、rollback、reindex</td>\n<td>不可</td>\n<td>可</td>\n<td>不可</td>\n<td>可</td>\n</tr>\n<tr>\n<td>release diff（受保护读取）</td>\n<td>不可</td>\n<td>可</td>\n<td>不可</td>\n<td>可</td>\n</tr>\n<tr>\n<td>域名 list/add/remove/primary</td>\n<td>不可</td>\n<td>不可</td>\n<td>可</td>\n<td>可</td>\n</tr>\n<tr>\n<td>站点登记、token create/list/revoke</td>\n<td>不可</td>\n<td>不可</td>\n<td>不可</td>\n<td>可</td>\n</tr>\n</tbody>\n</table>\n<p>publish 与 manage <strong>互不包含</strong>，也都不能跨站。证书许可 allowed 是公开接口，但不是域名 list 管理操作。CI 发布应只拿目标站点 publish scope；确实需要域名管理时，单独授权 manage，而不是为了方便交出 admin。</p>\n<p>发布权限允许发起处理，但不会绕过<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>的版本与安全守卫。</p>\n<h2 id=\"凭据如何保存\">凭据如何保存</h2>\n<table>\n<thead>\n<tr>\n<th>凭据</th>\n<th>来源与保存</th>\n<th>对外可见性</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>admin token</td>\n<td>环境 secret 或 <code>*_FILE</code>，至少 32 字符；进程仅保留 SHA-256，不入数据库</td>\n<td>不在普通输出和日志中出现</td>\n</tr>\n<tr>\n<td>签发 token</td>\n<td><code>shp_</code> + 32 字节随机数的小写无填充 base32；数据库保存 SHA-256、前 8 字符前缀及管理字段</td>\n<td>明文仅创建响应一次返回</td>\n</tr>\n<tr>\n<td>token 名称</td>\n<td>创建时去首尾空白；禁止大小写不敏感的 admin/token 保留名称</td>\n<td>公开 release 的 uploaded_by 显示此名称</td>\n</tr>\n</tbody>\n</table>\n<p>签发 token 可以携带已授予 scope，但不是按前缀推导权限。前缀供 token list 等受保护管理接口识别，公开 release 不返回前缀、哈希或 secret。旧无名称身份回落为 <code>token</code>，admin 身份显示 <code>admin</code>。不要把私密信息放进 token 名称。</p>\n<p>认证使用单个 <code>Authorization: Bearer ...</code> 头；空值、重复头或混杂分隔被拒绝。未配置 admin 时，受保护操作统一 401，并不会因此开放管理接口。</p>\n<h2 id=\"错误含义\">错误含义</h2>\n<table>\n<thead>\n<tr>\n<th>状况</th>\n<th>HTTP</th>\n<th>应对方向</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>缺失、无效、过期或吊销凭据</td>\n<td>401 <code>unauthenticated</code></td>\n<td>检查凭据来源与有效期，不把 secret 写进日志</td>\n</tr>\n<tr>\n<td>凭据有效但 scope 不足或跨站</td>\n<td>403 <code>forbidden</code></td>\n<td>检查目标站点和授权，不重复发送同一请求期待放行</td>\n</tr>\n<tr>\n<td>非法 scope 或保留名称</td>\n<td>400 <code>validation_failed</code></td>\n<td>修正管理请求；CLI 本地无效输入退出 2</td>\n</tr>\n<tr>\n<td>吊销未知 token</td>\n<td>404 <code>not_found</code></td>\n<td>使用管理列表中的正确 ID</td>\n</tr>\n</tbody>\n</table>\n<p>有效凭据的 last_used_at 更新按一分钟节流；无效、过期和吊销凭据先走只读验证，避免每次随机请求都抢写事务。更新失败仍按内部错误处理，不静默放行。</p>\n<h2 id=\"轮换顺序\">轮换顺序</h2>\n<p>先签发新 token，更新 CI 使用的 secret，再吊销旧 token。明文只返回一次，应在创建时交给合适的 secret 管理系统；不能指望稍后从 token list 找回。命令接受显式 scope，例如 <code>--scope site:demo:publish</code>，不是旧设计稿中的 <code>--site demo</code>。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：publish token 自然能管理域名。</strong> → 实际需要独立 manage scope。</li>\n<li><strong>误解：持有任意站点 token 就能跨站发布。</strong> → 实际 scope 绑定站点，跨站返回 403；只有显式签发的 <code>site:*:publish</code> 覆盖所有站点。</li>\n<li><strong>误解：token 名称和 secret 一样私密。</strong> → 实际名称会出现在公开发布记录。</li>\n<li><strong>误解：token list 可以重新显示明文。</strong> → 实际明文仅创建时返回一次，数据库没有可恢复明文。</li>\n<li><strong>误解：关闭 admin 配置等于关闭鉴权。</strong> → 实际受保护操作统一拒绝。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/auth-guidelines.md</code>：scope、凭据格式、存储、公开身份和错误。</li>\n<li><code>.trellis/spec/backend/config-guidelines.md</code>：secret 来源与 admin 最小长度。</li>\n<li><code>.trellis/spec/backend/release-guidelines.md</code>：公开 uploaded_by 的序列化边界。</li>\n<li><code>api/openapi.yaml</code>：安全方案、受保护读写与 token scope 枚举。</li>\n<li><code>README.md</code>：token 签发与轮换用法。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "鉴权与 token scope",
     "anchor": "鉴权与-token-scope"
    },
    {
     "level": 2,
     "title": "操作 × scope",
     "anchor": "操作--scope"
    },
    {
     "level": 2,
     "title": "凭据如何保存",
     "anchor": "凭据如何保存"
    },
    {
     "level": 2,
     "title": "错误含义",
     "anchor": "错误含义"
    },
    {
     "level": 2,
     "title": "轮换顺序",
     "anchor": "轮换顺序"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "sitehub 是什么",
     "url": "/wiki/design-overview/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-hosting.md",
   "path": "/wiki/design-hosting/",
   "title": "托管与 Host 路由",
   "type": "architecture",
   "summary": "这一章回答：同一个进程如何按 Host 区分门户与站点？为什么选择主域名不需要重建内容？这里讨论路由与文件服务；生成内容的版本切换见整链成功晋升。",
   "body_html": "<h1 id=\"托管与-host-路由\">托管与 Host 路由</h1>\n<p>这一章回答：同一个进程如何按 Host 区分门户与站点？为什么选择主域名不需要重建内容？这里讨论路由与文件服务；生成内容的版本切换见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>。</p>\n<h2 id=\"host-分流决策树\">Host 分流决策树</h2>\n<table>\n<thead>\n<tr>\n<th>判断顺序</th>\n<th>命中</th>\n<th>未命中</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>请求是否为 <code>/healthz</code>、<code>/readyz</code>、<code>/version</code>？</td>\n<td>任意 Host 都可访问探针</td>\n<td>继续 Host 分类</td>\n</tr>\n<tr>\n<td>规范化 Host 是否等于 <code>public_url</code> 主机？</td>\n<td>门户、REST API、MCP</td>\n<td>查额外域名快照</td>\n</tr>\n<tr>\n<td>是否为已绑定额外域名？</td>\n<td>对应站点文件服务</td>\n<td>查默认子域规则</td>\n</tr>\n<tr>\n<td>是否为合法站点标签 + <code>hosting.base_domain</code>？</td>\n<td>进入该站点托管；无站点或无 active 则 404</td>\n<td>未知 Host，404</td>\n</tr>\n</tbody>\n</table>\n<p>入站 Host 忽略大小写、端口和单个尾点。额外域名登记则更严格：只接受 ASCII DNS hostname，不含端口、尾点、通配符或 IP。门户不能配置成一个合法站点的默认子域，避免把该站点遮住。</p>\n<h2 id=\"单域名与双域名\">单域名与双域名</h2>\n<table>\n<thead>\n<tr>\n<th>配置</th>\n<th>单域名示例</th>\n<th>双域名示例</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>public_url</code></td>\n<td><code>https://docs.example.com</code></td>\n<td><code>https://portal.example.com</code></td>\n</tr>\n<tr>\n<td><code>hosting.base_domain</code></td>\n<td><code>docs.example.com</code></td>\n<td><code>sites.example.com</code></td>\n</tr>\n<tr>\n<td>门户 / API / MCP</td>\n<td><code>docs.example.com</code></td>\n<td><code>portal.example.com</code></td>\n</tr>\n<tr>\n<td>demo 默认站点</td>\n<td><code>demo.docs.example.com</code></td>\n<td><code>demo.sites.example.com</code></td>\n</tr>\n<tr>\n<td>裸 base_domain</td>\n<td>同时是门户</td>\n<td><code>sites.example.com</code> 返回未知 404</td>\n</tr>\n</tbody>\n</table>\n<p>未显式设置 public_url 时默认是 <code>https://&lt;base_domain&gt;</code>；并不是任何部署都把 base_domain 当门户。部署方负责 DNS、证书与反代，并保留原 Host，sitehub 不自动完成这些工作。</p>\n<h2 id=\"额外域名的归属\">额外域名的归属</h2>\n<p>绑定可来自 TOML 的 <code>[hosting.site_domains]</code> 或 API/CLI。配置来源启动时单事务同步、通过 API 只读；API 来源即时生效。每站两来源合计最多 20 个，全局唯一，不能占门户或默认命名空间。删除 config 来源返回 409 <code>configured_domain_read_only</code>，应改配置再启动同步。</p>\n<p>主域名必须从本站已绑定域名里选择，包含配置来源；空字符串恢复默认，删除当前主域绑定也会在同事务回落。其他别名仍直接提供同一内容，<strong>不会</strong>重定向到主域名。</p>\n<table>\n<thead>\n<tr>\n<th>层次</th>\n<th>地址来源</th>\n<th>是否随 primary 改变</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>提取、JSONL、持久索引校验</td>\n<td>稳定的 <code>Config.SiteURL</code></td>\n<td>不变，不重建</td>\n</tr>\n<tr>\n<td>门户、MCP 站点摘要、搜索结果</td>\n<td>公开域名 resolver</td>\n<td>读取时变为主域名</td>\n</tr>\n<tr>\n<td>sitehub 生成 llms/full 的同 origin 链接</td>\n<td>共享读取投影</td>\n<td>只替换 origin，保留路径、查询、锚点</td>\n</tr>\n<tr>\n<td>producer llms、普通产物、页面 Markdown</td>\n<td>原始字节</td>\n<td>不改写</td>\n</tr>\n</tbody>\n</table>\n<p>主域名只替换 hostname，协议与端口沿用 public_url。投影发生在验证成功之后，不放宽持久索引对原 origin 的验证，也不是全文字符串替换。</p>\n<h2 id=\"按需证书许可不是域名管理\">按需证书许可不是域名管理</h2>\n<p>门户公开 <code>GET /api/v1/hosting/allowed?domain=...</code> 可供反代的按需证书策略调用，但它不申请证书、不校验所有权。</p>\n<table>\n<thead>\n<tr>\n<th>domain 情况</th>\n<th>响应</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>精确命中已绑定域名</td>\n<td>空 200</td>\n</tr>\n<tr>\n<td>合法默认子域且站点已登记，即使尚无 release</td>\n<td>空 200</td>\n</tr>\n<tr>\n<td>未登记、门户自身、非法、缺失或重复参数</td>\n<td>空 404</td>\n</tr>\n<tr>\n<td>每实例 100 次/秒、突发 200 的令牌桶超限</td>\n<td>空 429，<code>Retry-After: 1</code></td>\n</tr>\n<tr>\n<td>站点查询故障</td>\n<td>安全 500，不伪装成许可或不存在</td>\n</tr>\n</tbody>\n</table>\n<p>所有结果 <code>no-store</code>；不信任转发头来建立额外许可或独立额度。绑定删除成功后许可立即消失，默认站点存在性读取新鲜数据库信息。</p>\n<h2 id=\"文件服务的边界\">文件服务的边界</h2>\n<p>GET/HEAD 公开。目录只有存在 index.html 才提供，不列目录；缺尾斜线目录 301 补斜线，普通文件多尾斜线 301 去除，均保留 query。任意点开头路径段返回 404，根 <code>.well-known</code> 是限定例外，其内部其他点段仍被拒绝。CLI 可能上传点文件，但上传成功不代表可访问。</p>\n<p>默认 <code>no-cache</code>，产物 ETag 来自摘要与实际路径；不设置 Last-Modified，避免回滚后依赖时间戳。配置的 immutable 前缀可给普通成功资源一年缓存，但 Agent 资源仍 no-cache。404 优先使用站点 404.html，保持 404/no-cache，不因条件请求变成 304；无站点、无 active 或无错误页时使用门户风格错误页。</p>\n<p>下载只在短读锁内预开文件，传输不持站点锁或 SQLite 事务。v1 下载开始后，即使发布 v2 并清理 v1，已预开的 v1 文件仍可完整读取。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：base_domain 永远是门户。</strong> → 实际门户由 public_url 主机决定，双域名时裸 base_domain 返回 404。</li>\n<li><strong>误解：设置主域名会跳转所有别名。</strong> → 实际各别名继续提供正文，主域名影响公开地址投影。</li>\n<li><strong>误解：绑定域名就完成 DNS/TLS。</strong> → 实际这些仍由部署方负责。</li>\n<li><strong>误解：所有 Markdown 都会换成主域名链接。</strong> → 实际 producer、普通资产和页面 Markdown 保持原字节。</li>\n<li><strong>误解：点文件既然上传了就能下载。</strong> → 实际托管路径规则独立，普通点段不可访问。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/hosting-guidelines.md</code>：分流、文件、缓存、allowed 与主域名投影。</li>\n<li><code>.trellis/spec/backend/domains-guidelines.md</code>：绑定来源、限制、事务与归属。</li>\n<li><code>.trellis/spec/backend/config-guidelines.md</code>：public_url 与 base_domain 的关系。</li>\n<li><code>.trellis/spec/backend/content-guidelines.md</code>、<code>search-guidelines.md</code>：只读链接投影边界。</li>\n<li><code>deploy/sitehub.example.toml</code>、<code>README.md</code>：部署与反代说明。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "托管与 Host 路由",
     "anchor": "托管与-host-路由"
    },
    {
     "level": 2,
     "title": "Host 分流决策树",
     "anchor": "host-分流决策树"
    },
    {
     "level": 2,
     "title": "单域名与双域名",
     "anchor": "单域名与双域名"
    },
    {
     "level": 2,
     "title": "额外域名的归属",
     "anchor": "额外域名的归属"
    },
    {
     "level": 2,
     "title": "按需证书许可不是域名管理",
     "anchor": "按需证书许可不是域名管理"
    },
    {
     "level": 2,
     "title": "文件服务的边界",
     "anchor": "文件服务的边界"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-model.md",
   "path": "/wiki/design-model/",
   "title": "站点与分区模型",
   "type": "architecture",
   "summary": "这一章回答：站点、release 和 section 分别代表什么？仓库里的 sitehub.yaml 如何变成服务端使用的 sitehub.json，四种 type 又决定什么？",
   "body_html": "<h1 id=\"站点与分区模型\">站点与分区模型</h1>\n<p>这一章回答：站点、release 和 section 分别代表什么？仓库里的 <code>sitehub.yaml</code> 如何变成服务端使用的 <code>sitehub.json</code>，四种 type 又决定什么？</p>\n<h2 id=\"三个层次\">三个层次</h2>\n<table>\n<thead>\n<tr>\n<th>概念</th>\n<th>生命周期</th>\n<th>负责的事情</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>站点 site</td>\n<td>admin 先登记，随后可多次发布</td>\n<td>名称、标题、描述、标签、域名和版本指针</td>\n</tr>\n<tr>\n<td>release</td>\n<td>一次不同于当前激活产物的上传创建</td>\n<td>不可变产物、清单、摘要、文件快照和处理状态</td>\n</tr>\n<tr>\n<td>section</td>\n<td>声明在某个 release 的清单中</td>\n<td>URL 前缀、适配器类型和 llms 生成策略</td>\n</tr>\n</tbody>\n</table>\n<p>站点名是默认子域名的标签：小写字母、数字和连字符，首尾不能是连字符，最长 63 字符；连续 <code>--</code> 和 <code>www</code>、<code>api</code>、<code>mcp</code>、<code>admin</code>、<code>static</code> 等保留名不可用。上传不会自动建站，未登记站点返回 404。</p>\n<h2 id=\"配置到适配器\">配置到适配器</h2>\n<!-- raw HTML omitted -->\n<p><code>sitehub.yaml</code> 包含 <code>site</code>、<code>title</code>、<code>description</code>、<code>tags</code> 和 <code>sections</code>。每个 section 的 <code>from</code> 指向本地构建输出，CLI 将其复制到 <code>path</code> 对应的产物位置，并生成不含 <code>from</code> 的 <code>sitehub.json</code>。发布配置用 <code>--file</code>，服务端 TOML 用 <code>--config</code>。YAML 标量必须是字符串，数字标题应写成 <code>title: &quot;2026&quot;</code>。</p>\n<p>直接上传目录或 tar.gz 可以自带 <code>sitehub.json</code>。没有清单时服务端以单个 <code>html</code> 根分区处理，标题取站点登记值。清单遵循 JSON Schema，拒绝未知字段；sections 为 1–64 项，描述最长 2000 字符，tags 最多 20 项、每项最多 50 字符。</p>\n<h2 id=\"路径不是分类标签\">路径不是分类标签</h2>\n<p>section 的 <code>path</code> 必须以 <code>/</code> 开头和结尾，<code>/</code> 可以兜底。文件按最长完整前缀分配：<code>/a/</code> 不匹配 <code>/ab/</code>，根分区不会再处理已分给 <code>/storybook/</code> 的文件，未被任何分区覆盖的文件不提取。CLI 允许根分区加独立前缀，但拒绝 <code>/a/</code> 与 <code>/a/b/</code> 这类非根嵌套分区。</p>\n<table>\n<thead>\n<tr>\n<th>type</th>\n<th>输入与正文选择</th>\n<th>生成文档 kind</th>\n<th>原站链接</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>html</code></td>\n<td>HTML 的 <code>main</code>、<code>article</code>、<code>body</code>，去掉外壳并转换 GFM</td>\n<td>page、heading</td>\n<td>原 HTML 页面及锚点</td>\n</tr>\n<tr>\n<td><code>starlight</code></td>\n<td><code>main</code> 内的 <code>sl-markdown-content</code>，标题优先 <code>h1#_top</code>；缺选择器告警后按 HTML</td>\n<td>page、heading</td>\n<td>原讲解页及锚点</td>\n</tr>\n<tr>\n<td><code>storybook</code></td>\n<td>组件清单 JSON；props 来自 reactDocgen</td>\n<td>component</td>\n<td><code>?path=/docs/&lt;id&gt;--docs</code></td>\n</tr>\n<tr>\n<td><code>openapi</code></td>\n<td><code>spec</code> 指向的站内规范，每个 operation 一页</td>\n<td>operation</td>\n<td>Scalar 的 tag/method/path 锚点</td>\n</tr>\n</tbody>\n</table>\n<p>OpenAPI 支持 3.0/3.1，拒绝外部 <code>$ref</code>；适配器不会联网下载依赖。<code>type</code> 表达产物形态，不是前后端业务分类。项目归属可以用站点 tags 表达。</p>\n<h2 id=\"document-与页面不是一一对应\">Document 与页面不是一一对应</h2>\n<table>\n<thead>\n<tr>\n<th>字段或输出</th>\n<th>用途</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>id</code></td>\n<td>由 site、section、path、anchor 生成的稳定逻辑身份，不含 release</td>\n</tr>\n<tr>\n<td><code>kind</code> / <code>section_type</code></td>\n<td>搜索与读取中的内容类型</td>\n</tr>\n<tr>\n<td><code>url</code> / <code>markdown_url</code></td>\n<td>原站页面地址 / Agent Markdown 地址</td>\n</tr>\n<tr>\n<td><code>title</code> / <code>hierarchy</code> / <code>content</code></td>\n<td>搜索标题、层级和正文</td>\n</tr>\n<tr>\n<td><code>release_id</code> / <code>content_hash</code></td>\n<td>输入版本归属 / 标题、层级与正文的内容摘要</td>\n</tr>\n<tr>\n<td>page 输出</td>\n<td>page、component、operation 各一份 Markdown；heading 只进搜索并指回所属页面</td>\n</tr>\n</tbody>\n</table>\n<p><code>llms: generated</code> 是默认值，由 sitehub 生成分区目录；<code>llms: artifact</code> 则使用生产者自带文件，原字节返回，不注入设计入口。具体地址和读取边界见<a href=\"/wiki/design-agent/\">Agent 入口</a>。</p>\n<p>激活时，清单中提供的 title、description、tags 会合并到站点登记；未提供的字段保留原值。因此登记标题不是永久覆盖发布配置的来源。静态版本与公开生成内容的关联见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：服务端直接读取仓库 YAML。</strong> → 实际 CLI 读取 YAML，服务端验证产物 JSON，并持久化每个 release 的清单。</li>\n<li><strong>误解：type 可以写成 frontend/backend。</strong> → 实际 type 选择四种适配器之一，业务归属使用 tags。</li>\n<li><strong>误解：Storybook 提取靠抓取 HTML。</strong> → 实际依赖组件清单 JSON，静态壳页面不能代替清单。</li>\n<li><strong>误解：创建站点时指定的标题永远优先。</strong> → 实际激活会合并发布清单中的元数据。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>api/schemas/sitehub.schema.json</code>：清单字段、枚举与限额。</li>\n<li><code>internal/publishcfg/config.go</code>：YAML 解析、from 组装与分区校验。</li>\n<li><code>.trellis/spec/backend/content-guidelines.md</code>：模型、最长前缀分配及四适配器。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>：发布配置和服务端配置的区别。</li>\n<li><code>internal/release/metadata.go</code> 的 <code>mergeMetadata</code>：激活元数据合并。</li>\n<li><code>internal/hosting/hosting.go</code>：站点名规则。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "站点与分区模型",
     "anchor": "站点与分区模型"
    },
    {
     "level": 2,
     "title": "三个层次",
     "anchor": "三个层次"
    },
    {
     "level": 2,
     "title": "配置到适配器",
     "anchor": "配置到适配器"
    },
    {
     "level": 2,
     "title": "路径不是分类标签",
     "anchor": "路径不是分类标签"
    },
    {
     "level": 2,
     "title": "Document 与页面不是一一对应",
     "anchor": "document-与页面不是一一对应"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [],
   "links": [
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-operations.md",
   "path": "/wiki/design-operations/",
   "title": "部署形态与运维",
   "type": "architecture",
   "summary": "这一章回答：跑起 sitehub 需要哪些进程和持久化目录？配置从哪里来，故障如何判断，已交付的备份恢复又覆盖到哪里？本章区分命令与一致性合同、部署负责人的运行态切换，以及测试…",
   "body_html": "<h1 id=\"部署形态与运维\">部署形态与运维</h1>\n<p>这一章回答：跑起 sitehub 需要哪些进程和持久化目录？配置从哪里来，故障如何判断，已交付的备份恢复又覆盖到哪里？本章区分命令与一致性合同、部署负责人的运行态切换，以及测试实例上已做过的恢复演练能证明什么。</p>\n<h2 id=\"单实例拓扑\">单实例拓扑</h2>\n<!-- raw HTML omitted -->\n<p>一个二进制通过 <code>serve</code> 提供门户、发布 API、托管、MCP 和探针。示例镜像使用 distroless static、UID 65532，可使用只读根文件系统，健康检查执行 <code>sitehub healthcheck</code>。Meilisearch 是独立的可选搜索依赖，不配置也可运行，只缺搜索及 <code>search_docs</code>。</p>\n<p>SQLite 和本地目录组成单实例数据模型，不是多个副本直接共享同一目录的设计。部署更新还要注意迁移只进不退，不能把旧二进制回退等同于数据库可以安全降级。</p>\n<h2 id=\"data_dir-中有什么\">data_dir 中有什么</h2>\n<table>\n<thead>\n<tr>\n<th>路径或数据</th>\n<th>用途</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>sitehub.db</code></td>\n<td>SQLite 数据库，使用 WAL；站点、release、清单、处理请求、身份和快照</td>\n</tr>\n<tr>\n<td><code>sites/&lt;site&gt;/releases/&lt;id&gt;/</code></td>\n<td>不可变的原始产物</td>\n</tr>\n<tr>\n<td><code>&lt;id&gt;.content/</code></td>\n<td>公开成功生成物</td>\n</tr>\n<tr>\n<td><code>&lt;id&gt;.content.candidate.&lt;generation&gt;/</code></td>\n<td>本轮候选，不是公开正文</td>\n</tr>\n<tr>\n<td><code>&lt;id&gt;.content.backup</code></td>\n<td>晋升中断恢复使用的内部目录，不是用户备份产物</td>\n</tr>\n<tr>\n<td><code>.partial</code> 与 <code>tmp/uploads/</code></td>\n<td>解包与上传临时数据</td>\n</tr>\n</tbody>\n</table>\n<p>启动接请求前执行 Recover：核对数据库提交身份与生成目录，清理临时包、候选和孤儿，将中断 running 重置 pending。不能证明备份目录安全或清理失败时拒绝启动，避免带不确定身份继续提供服务。这个内部恢复机制与用户级灾难恢复不是同一件事；协议细节见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>。</p>\n<h2 id=\"配置来源优先级\">配置来源优先级</h2>\n<table>\n<thead>\n<tr>\n<th>从低到高</th>\n<th>来源</th>\n<th>约束</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>1</td>\n<td>内置默认值</td>\n<td>只作缺省，不吞掉显式配置错误</td>\n</tr>\n<tr>\n<td>2</td>\n<td>TOML 文件</td>\n<td><code>--config</code> 优先于 <code>SITEHUB_CONFIG</code>；都没有则不自动找文件</td>\n</tr>\n<tr>\n<td>3</td>\n<td><code>SITEHUB_*</code> 环境变量</td>\n<td>双下划线表示层级，空字符串视为未设置</td>\n</tr>\n<tr>\n<td>4</td>\n<td>用户显式 flag</td>\n<td>flag 默认值不作为覆盖来源</td>\n</tr>\n</tbody>\n</table>\n<p>例如 <code>hosting.base_domain</code> 对应 <code>SITEHUB_HOSTING__BASE_DOMAIN</code>；单下划线保留在键名里。每层先严格验证再合并，未知键、未知环境变量或类型错误以配置错误退出 2，高优先级不能遮住低层错误。</p>\n<p>secret 值不能直接写 TOML，只能通过环境变量或配置 <code>*_file</code> 路径读取；直接值与文件同时设置报错。<code>sitehub config show [--format json]</code> 展示每个键的最终值与来源，secret 只显示配置状态和来源。<code>config check</code> 离线校验配置并读取 secret 文件，不连接数据库或 Meili。</p>\n<table>\n<thead>\n<tr>\n<th>常见缺省</th>\n<th>值</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>listen / data_dir</td>\n<td><code>:8080</code> / <code>/var/lib/sitehub</code></td>\n</tr>\n<tr>\n<td>上传压缩体 / 解包预算</td>\n<td>512 MiB / 2 GiB（目录成本也计入后者）</td>\n</tr>\n<tr>\n<td>文件与目录数量预算</td>\n<td>50000</td>\n</tr>\n<tr>\n<td>每站版本保留</td>\n<td>10，另有 current/content/running 保护</td>\n</tr>\n<tr>\n<td>分区 full 上限</td>\n<td>2 MiB</td>\n</tr>\n<tr>\n<td><code>meilisearch.url</code></td>\n<td>空，表示搜索禁用；示例文件可显式配置</td>\n</tr>\n</tbody>\n</table>\n<p>主题预设是 ui-kit ThemeTokens JSON，启动时加载校验，非法主题作为配置错误退出；不是向运行进程注入未经校验的 CSS。</p>\n<h2 id=\"探针与降级\">探针与降级</h2>\n<p><code>/healthz</code> 只判断进程是否能处理请求，不检查下游，避免 Meili 短暂故障引起反复重启。<code>/readyz</code> 检查 database、data_dir 和 search；<code>/version</code> 返回构建信息，三者均可在任意 Host 访问。</p>\n<table>\n<thead>\n<tr>\n<th>database</th>\n<th>data_dir</th>\n<th>search</th>\n<th>整体 status</th>\n<th>HTTP</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>ok</td>\n<td>ok</td>\n<td>ok</td>\n<td>ok</td>\n<td>200</td>\n</tr>\n<tr>\n<td>ok</td>\n<td>ok</td>\n<td>disabled</td>\n<td>ok</td>\n<td>200</td>\n</tr>\n<tr>\n<td>ok</td>\n<td>ok</td>\n<td>failed</td>\n<td>degraded</td>\n<td>200</td>\n</tr>\n<tr>\n<td>failed</td>\n<td>任意</td>\n<td>任意</td>\n<td>unavailable</td>\n<td>503</td>\n</tr>\n<tr>\n<td>任意</td>\n<td>failed</td>\n<td>任意</td>\n<td>unavailable</td>\n<td>503</td>\n</tr>\n</tbody>\n</table>\n<p><code>failed</code> 是检查项状态，<code>degraded</code> 是整体状态，不要把它们互换。关键依赖失败应停止向实例转发流量；search 降级仍可托管和接收发布。Meili 故障不阻止 HTTP 启动，搜索接口会明确返回不可用而不是伪造空结果。</p>\n<p>CLI 的 <code>sitehub healthcheck</code> 默认访问 <code>/readyz</code>，可以通过 <code>--addr</code> 和 <code>--path /readyz|/healthz</code> 指定目标。诊断时先区分存活、关键就绪与搜索降级，再看相应安全日志，不应只见 degraded 就重启。</p>\n<h2 id=\"在线备份与离线恢复\">在线备份与离线恢复</h2>\n<p><code>sitehub backup --out &lt;file.tar.gz&gt;</code> 已交付，通过门户 <code>GET /api/v1/admin/backup</code> 下载在线一致归档，仅允许 admin，站点 publish/manage scope 不够。服务端用 <code>VACUUM INTO</code> 固定 SQLite 时间点，并以目录租约固定对应的 ready 产物与已提交成功内容代次；不是直接复制运行中的数据库与 WAL。新发布和托管读取可继续，相关物理清理延后到租约释放。</p>\n<p><code>sitehub restore --from &lt;archive&gt; --data-dir &lt;directory&gt;</code> 已交付，完全离线，不读取 server/token/TOML。目标须不存在或为空；在同级 staging 中检查归档路径、逐文件哈希、SQLite 完整性、schema 版本和成功内容身份，全部通过后才发布目录。不会覆盖非空目录，也不能静默恢复比当前二进制更新的数据库 schema。</p>\n<table>\n<thead>\n<tr>\n<th>事项</th>\n<th>当前合同与限制</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>归档范围</td>\n<td>SQLite、ready release 产物与对应已提交成功内容；不是盲目打包整个 data_dir</td>\n</tr>\n<tr>\n<td>不包含的内容</td>\n<td>Meili 数据、临时/候选/内部备份工作目录、外部 TOML 与 secret 文件；部署配置和凭据需单独管理</td>\n</tr>\n<tr>\n<td>输出保护</td>\n<td>文件模式用 0600 临时文件完整接收后原子替换；<code>--out -</code> 只输出二进制，管道接收方负责权限与旧文件保护</td>\n</tr>\n<tr>\n<td>恢复部署</td>\n<td>停止目标服务后恢复到新目录，按原配置重新注入外部凭据与目录权限，再启动 serve；命令本身不停止或启动服务</td>\n</tr>\n<tr>\n<td>Meili 恢复</td>\n<td>归档不带索引；启动后从公开成功代次按原 nonce 回填，建议新建空 Meili 卷，避免旧索引残留孤儿文档</td>\n</tr>\n<tr>\n<td>token 状态</td>\n<td>恢复到备份时间点；备份之后已吊销的 token 需要重新吊销，归档本身按敏感数据保护</td>\n</tr>\n<tr>\n<td>调度、加密与保留</td>\n<td>由外部备份工具负责，不能把已有 backup 命令当成已内置定时任务或保留策略</td>\n</tr>\n<tr>\n<td>运行态验收</td>\n<td>一次性 Meili 的 integration 用例（含备份恢复）已通过；测试实例做过一次冷恢复演练：在线备份约 188 MB，离线 restore 后停机切换约 11 秒，启动时完成迁移并约 10 秒回填 2766 篇搜索文档，恢复前后站点、版本与 token 状态一致。其他部署仍须在自己的环境演练</td>\n</tr>\n</tbody>\n</table>\n<p>内部 <code>.content.backup</code> 只处理晋升协议的中断窗口，不能替代跨故障域的备份。完整命令与部署限制见仓库 README“在线一致备份与离线恢复”；不要把普通 QA 通过当成真实 Meili 恢复验收。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：不配 Meili 就不能启动。</strong> → 实际搜索可禁用，托管与内容读取仍可运行。</li>\n<li><strong>误解：admin token 可以直接写进 TOML。</strong> → 实际 secret 字段被排除在普通配置树之外，直接写会被拒绝。</li>\n<li><strong>误解：readyz degraded 就该重启进程。</strong> → 实际这是非关键搜索依赖失败，HTTP 仍返回 200。</li>\n<li><strong>误解：有 <code>.content.backup</code> 就等于做好灾难备份。</strong> → 实际它只是内部晋升恢复目录。</li>\n<li><strong>误解：有 backup 命令就代表灾难恢复已演练。</strong> → 测试实例的演练只证明这一套部署的流程可行；换了宿主、存储或外部凭据的部署，切换步骤与回滚方案仍要单独演练。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>deploy/compose.example.yaml</code>、<code>deploy/Dockerfile</code>：进程、网络、卷、镜像与健康检查。</li>\n<li><code>deploy/sitehub.example.toml</code>、<code>internal/config/config.go</code>：配置说明与真实缺省值。</li>\n<li><code>.trellis/spec/backend/config-guidelines.md</code>：优先级、严格解析与 secret。</li>\n<li><code>.trellis/spec/backend/database-guidelines.md</code>、<code>release-guidelines.md</code>：SQLite 与启动恢复。</li>\n<li><code>internal/httpapi/probes.go</code>：就绪状态和 HTTP 状态映射。</li>\n<li><code>.trellis/spec/backend/search-guidelines.md</code>：搜索降级与原成功 nonce 回填。</li>\n<li><code>.trellis/spec/backend/backup-guidelines.md</code>、<code>cli-guidelines.md</code>：在线 VACUUM 快照、目录租约、归档范围与安全离线恢复。</li>\n<li><code>README.md</code>：“在线一致备份与离线恢复”的命令、部署权限、token 状态与真实 Meili 验收限制；<code>docs/ci.md</code>：迁移部署约束。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "部署形态与运维",
     "anchor": "部署形态与运维"
    },
    {
     "level": 2,
     "title": "单实例拓扑",
     "anchor": "单实例拓扑"
    },
    {
     "level": 2,
     "title": "data_dir 中有什么",
     "anchor": "data_dir-中有什么"
    },
    {
     "level": 2,
     "title": "配置来源优先级",
     "anchor": "配置来源优先级"
    },
    {
     "level": 2,
     "title": "探针与降级",
     "anchor": "探针与降级"
    },
    {
     "level": 2,
     "title": "在线备份与离线恢复",
     "anchor": "在线备份与离线恢复"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-overview.md",
   "path": "/wiki/design-overview/",
   "title": "sitehub 是什么",
   "type": "architecture",
   "summary": "这一章回答：多个项目都有自己的讲解站、组件目录和 API 文档时，为什么还需要 sitehub？它把构建产物的托管、跨站发现和 Agent 读取放进同一条版本链，但不接管项目构建。",
   "body_html": "<h1 id=\"sitehub-是什么\">sitehub 是什么</h1>\n<p>这一章回答：多个项目都有自己的讲解站、组件目录和 API 文档时，为什么还需要 sitehub？它把构建产物的托管、跨站发现和 Agent 读取放进同一条版本链，但不接管项目构建。</p>\n<h2 id=\"一个产物两种阅读方式\">一个产物，两种阅读方式</h2>\n<p>sitehub 是自托管的静态站点托管与文档聚合服务。人可以访问原来的 Starlight、Storybook、Scalar 页面；Agent 可以沿 llms 目录读取 Markdown，也可以通过 MCP 检索。内容在发布后从产物提取，而不是由一个独立爬虫定时抓取线上网页，因此处理输入能明确绑定到某个 release。</p>\n<!-- raw HTML omitted -->\n<h2 id=\"一个进程五种入口\">一个进程五种入口</h2>\n<table>\n<thead>\n<tr>\n<th>入口</th>\n<th>访问位置</th>\n<th>主要职责</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>原站静态页面</td>\n<td>站点默认子域名或绑定域名</td>\n<td>提供当前激活产物中的 HTML、脚本和资源</td>\n</tr>\n<tr>\n<td>门户前端</td>\n<td><code>public_url</code> 对应 Host</td>\n<td>站点目录、聚合搜索、详情与 Agent 接入</td>\n</tr>\n<tr>\n<td>REST API</td>\n<td>门户 Host 的 <code>/api/v1/</code></td>\n<td>公开查询及受 scope 保护的发布、管理</td>\n</tr>\n<tr>\n<td>MCP</td>\n<td>门户 Host 的 <code>/mcp</code></td>\n<td>只读发现、目录、页面读取及可选搜索</td>\n</tr>\n<tr>\n<td>llms 目录</td>\n<td>门户或站点 Host 的 <code>/llms.txt</code></td>\n<td>从站点发现逐步下钻到分区和 Markdown</td>\n</tr>\n</tbody>\n</table>\n<p>门户随二进制内嵌发布，并不是一个普通托管站点。本开发文档站则是普通站点 <code>sitehub-dev</code>：它和其他项目一样，把构建后的四件套交给发布接口。</p>\n<h2 id=\"项目站点与分区\">项目、站点与分区</h2>\n<p>通常一个项目登记一个站点，再在一次 release 内放入多个分区：根路径提供讲解，<code>/storybook/</code> 提供组件目录，<code>/api-docs/</code> 提供接口文档，其他路径可以放静态原型。一次上传让这些分区共享一个产物版本；适配器只决定如何从各类产物提取正文，不替代原站页面。</p>\n<h2 id=\"关键取舍\">关键取舍</h2>\n<table>\n<thead>\n<tr>\n<th>选择</th>\n<th>得到什么</th>\n<th>边界或代价</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>接收已构建产物</td>\n<td>不绑定项目构建工具</td>\n<td>构建与规范化由 CI 或本地负责</td>\n</tr>\n<tr>\n<td>发布时提取</td>\n<td>输入与 release 对齐</td>\n<td>新内容形态需要适配器</td>\n</tr>\n<tr>\n<td>静态激活与生成读取分离</td>\n<td>新 HTML 可先提供，生成失败仍有旧成功内容</td>\n<td>不能把上传成功理解成搜索已更新，见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a></td>\n</tr>\n<tr>\n<td>API 转发搜索</td>\n<td>浏览器与 MCP 共用语义，不泄露 Meili key</td>\n<td>搜索可独立降级</td>\n</tr>\n<tr>\n<td>SQLite + 本地目录</td>\n<td>单实例部署与持久化简单</td>\n<td>不是多副本共享存储架构</td>\n</tr>\n</tbody>\n</table>\n<p>站点阅读、搜索和 MCP 都公开；token 保护的是写操作和少数管理读取，而不是站点级登录。当前边界也不包括多主机服务导航或网页管理后台。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：sitehub 会拉取仓库并执行构建。</strong> → 实际接收的是已经构建好的目录或归档，发布配置只负责组装产物。</li>\n<li><strong>误解：门户和开发文档站是同一个站点。</strong> → 实际门户内嵌于二进制，<code>sitehub-dev</code> 通过普通发布链托管。</li>\n<li><strong>误解：不登录就不能读文档。</strong> → 实际文档与只读 Agent 接口公开，权限边界见<a href=\"/wiki/design-auth/\">鉴权章节</a>。</li>\n<li><strong>误解：单进程意味着搜索也内嵌。</strong> → 实际搜索使用可选的外部 Meilisearch；禁用搜索不妨碍静态托管。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>README.md</code>：定位、架构、门户与站点的区别。</li>\n<li><code>.trellis/spec/backend/index.md</code>：单体进程及领域职责。</li>\n<li><code>.trellis/spec/frontend/index.md</code>：门户内嵌与组件包边界。</li>\n<li><code>.trellis/spec/backend/search-guidelines.md</code>：搜索启用、共享服务与降级。</li>\n<li><code>.trellis/tasks/archive/2026-10/10-13-sitehub-mvp/prd.md</code>、<code>design.md</code>：背景及产品边界；现行行为以当前 spec 为准。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "sitehub 是什么",
     "anchor": "sitehub-是什么"
    },
    {
     "level": 2,
     "title": "一个产物，两种阅读方式",
     "anchor": "一个产物两种阅读方式"
    },
    {
     "level": 2,
     "title": "一个进程五种入口",
     "anchor": "一个进程五种入口"
    },
    {
     "level": 2,
     "title": "项目、站点与分区",
     "anchor": "项目站点与分区"
    },
    {
     "level": 2,
     "title": "关键取舍",
     "anchor": "关键取舍"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    }
   ],
   "links": [
    {
     "title": "鉴权与 token scope",
     "url": "/wiki/design-auth/"
    },
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "design-pipeline.md",
   "path": "/wiki/design-pipeline/",
   "title": "发布流水线",
   "type": "architecture",
   "summary": "这一章回答：一次 publish 从上传到 Agent 能读、搜索能查经历哪些步骤？上传成功、激活与处理成功不是同一时刻，失败也不意味着原站停止托管。",
   "body_html": "<h1 id=\"发布流水线\">发布流水线</h1>\n<p>这一章回答：一次 publish 从上传到 Agent 能读、搜索能查经历哪些步骤？上传成功、激活与处理成功不是同一时刻，失败也不意味着原站停止托管。</p>\n<h2 id=\"从上传到公开读取的泳道\">从上传到公开读取的泳道</h2>\n<table>\n<thead>\n<tr>\n<th>阶段</th>\n<th>CLI / CI</th>\n<th>HTTP / release</th>\n<th>队列 worker</th>\n<th>公开读取</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>准备</td>\n<td>构建、组装清单，流式 tar + gzip</td>\n<td>认证并接纳上传</td>\n<td>—</td>\n<td>继续旧版本</td>\n</tr>\n<tr>\n<td>接收</td>\n<td>上传 revision、dirty、message</td>\n<td>落盘、安全解包、校验清单、计算摘要</td>\n<td>—</td>\n<td>不等待上传锁</td>\n</tr>\n<tr>\n<td>提交</td>\n<td>收到 unchanged 或 created</td>\n<td>短写锁内复读站点、比较摘要、rename、提交</td>\n<td>持久化处理请求</td>\n<td>激活后静态产物可切换</td>\n</tr>\n<tr>\n<td>提取</td>\n<td>默认等待结果</td>\n<td>保留当前公开成功身份</td>\n<td>content 写候选，search 读取候选建索引</td>\n<td>生成读取仍选旧成功</td>\n</tr>\n<tr>\n<td>完成</td>\n<td>按结果退出或警告</td>\n<td>Finish 校验并提交成功身份</td>\n<td>最新代次整链成功</td>\n<td>生成正文、统计和搜索转向新成功身份</td>\n</tr>\n</tbody>\n</table>\n<p>目录上传通过 <code>io.Pipe</code> 边打包边传输，不先生成本地临时归档；跳过 <code>.git</code>，拒绝链接和特殊文件，tar 权限、时间与 uid/gid 规范化。服务端上传准备不持站点锁，慢上传不会锁住同站点读取。</p>\n<p>认证后全局最多 8 个活跃上传，容量满立即返回 503 <code>upload_busy</code>。解包仅接收普通文件与目录，拒绝绝对路径、越界路径、链接及设备；文件数、路径深度、解包字节都有预算，新增目录按 4 KiB 计入解包成本。压缩体超限返回 413。</p>\n<h2 id=\"unchanged-比较的是产物字节\">unchanged 比较的是产物字节</h2>\n<p>服务端逐文件计算 SHA-256，再汇总为 <code>artifact_digest</code>，包括 <code>sitehub.json</code> 和普通点文件。只有摘要等于<strong>当前激活版本</strong>时才返回 200 <code>unchanged</code>，复用该 release；其他情况返回 201 <code>created</code>，并不是遍历历史查重。</p>\n<p>若 created 对应的提交前 active 与新版本具有相同非空 revision、双方都非 dirty、摘要却不同，响应附带 <code>non_reproducible_build</code> 警告。它不改变发布或激活结果。时间戳、随机构建元数据也属于产物字节变化，应由构建流程规范化；<code>release diff</code> 可以定位差异。</p>\n<h2 id=\"release-有两个状态维度\">release 有两个状态维度</h2>\n<table>\n<thead>\n<tr>\n<th>维度</th>\n<th>值</th>\n<th>表示什么</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>status</code></td>\n<td><code>ready</code> / <code>pruned</code></td>\n<td>原始产物可用 / 已被保留策略清理</td>\n</tr>\n<tr>\n<td><code>index_status</code></td>\n<td><code>pending</code> / <code>running</code> / <code>ready</code> / <code>failed</code></td>\n<td>处理请求等待、运行、整链完成或失败</td>\n</tr>\n<tr>\n<td><code>index_error_kind</code></td>\n<td><code>content</code> / <code>transient</code></td>\n<td>可确定的内容错误 / 临时依赖或运行错误</td>\n</tr>\n</tbody>\n</table>\n<p>上传响应里的 <code>release.status=ready</code> 不代表已经入搜索；action 的 <code>release-status</code> 输出也是这个产物状态。没有启用搜索时，处理 ready 只表示已配置的内容处理链完成。</p>\n<h2 id=\"promotion\">整链成功晋升</h2>\n<p>有两条不同指针：<code>current_release_id</code> 选择静态托管产物，<code>content_release_id</code> 选择公开成功生成内容。普通激活先更新 current；content、search 则按以下协议完成后才公开。</p>\n<ol>\n<li>每次发布、激活或 reindex 持久递增处理 <code>generation</code>。单 worker 按注册顺序运行，serve 默认是 content → search；内存队列容量 64，满了也保留数据库 pending，由周期扫描补入。</li>\n<li>content 写完整临时目录，再安装到 <code>&lt;id&gt;.content.candidate.&lt;generation&gt;/</code>。候选含 Markdown、<code>documents.jsonl</code>、manifest 与本轮随机 Version。安装候选不改变公开正文、统计或成功时间。</li>\n<li>search 读取本轮候选并写独立物理代次，等待每批远端任务成功，最后写完整标记。它返回成功也不等于已经公开。</li>\n<li>Finish 在锁外再次有界验证候选。只有请求仍是最新 generation 且所有处理器成功，才在短站点写锁与同一数据库事务中执行目录替换协议，保存公开成功身份、manifest、统计、<code>content_built_at</code> 与处理 ready 状态。</li>\n<li>只有曾激活、仍是 current 且产物 ready 的版本才可推进 content 指针。预发版本可处理完成，但不抢占公开内容。运行中收到新请求时递增 generation，旧轮即使成功也转回 pending，重跑最新请求。</li>\n</ol>\n<p>公开目录为 <code>&lt;id&gt;.content/</code>，替换中使用 <code>&lt;id&gt;.content.backup</code>。SQL 或真实 COMMIT 失败会恢复旧 final 与候选，并只重试 Finish；同 UUID reindex 失败也不能覆盖上一成功 Version。公开读取在短保护范围内预开文件，旧请求持有的描述符不会因晋升或清理而被截断。</p>\n<table>\n<thead>\n<tr>\n<th>时刻</th>\n<th>current</th>\n<th>content</th>\n<th>读者看到什么</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>A 整链成功</td>\n<td>A</td>\n<td>A / Version a1</td>\n<td>HTML、生成正文和搜索均对应 A</td>\n</tr>\n<tr>\n<td>激活 B，处理中</td>\n<td>B</td>\n<td>A / Version a1</td>\n<td>HTML 为 B；生成读取回退 A 并提示来源</td>\n</tr>\n<tr>\n<td>B 下游失败</td>\n<td>B</td>\n<td>A / Version a1</td>\n<td>同上；候选不公开</td>\n</tr>\n<tr>\n<td>B 最新轮全部成功</td>\n<td>B</td>\n<td>B / Version b2</td>\n<td>公开正文、统计与搜索选择 B 成功身份</td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"激活历史栈与回滚\">激活历史栈与回滚</h2>\n<table>\n<thead>\n<tr>\n<th>操作</th>\n<th>current</th>\n<th>历史栈（右侧为栈顶）</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>激活 A</td>\n<td>A</td>\n<td>空</td>\n</tr>\n<tr>\n<td>上传 B，<code>--no-activate</code></td>\n<td>A</td>\n<td>空</td>\n</tr>\n<tr>\n<td>激活 C</td>\n<td>C</td>\n<td>A</td>\n</tr>\n<tr>\n<td>rollback</td>\n<td>A</td>\n<td>空</td>\n</tr>\n</tbody>\n</table>\n<p>回滚不是按创建时间找“上一个 ready”，B 从未激活就不会入栈。服务端在站点写锁与同一事务内弹栈，跳过非 ready、已清理和缺目录版本，不截断到最近 100 条。栈空返回 409 <code>rollback_unavailable</code>；可选 <code>expected_current_id</code> 不匹配返回 409 <code>current_release_mismatch</code>。同 current 重复激活不压栈，rollback 不把被回滚版本重新压入。</p>\n<p>目标若曾整链成功且生成目录仍存在，同事务先恢复其 content 指针，再请求处理；后续失败仍保留该目标的成功内容。仅安装候选、下游失败过的版本不具备这一资格。</p>\n<h2 id=\"失败矩阵\">失败矩阵</h2>\n<table>\n<thead>\n<tr>\n<th>情况</th>\n<th>服务端行为</th>\n<th>默认 publish 等待结果</th>\n<th>公开成功内容</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>内容错误，如缺规范、非法输出</td>\n<td>failed/content；不自动重试</td>\n<td>退出 1</td>\n<td>保留旧成功</td>\n</tr>\n<tr>\n<td>临时依赖或处理器错误</td>\n<td>failed/transient；持久退避重试</td>\n<td>警告，退出 0</td>\n<td>保留旧成功</td>\n</tr>\n<tr>\n<td>等待超过默认 5 分钟</td>\n<td>服务端任务继续</td>\n<td>警告，退出 0</td>\n<td>不因客户端超时改变</td>\n</tr>\n<tr>\n<td>运行中取消或进程中断</td>\n<td>启动恢复为 pending</td>\n<td>取决于客户端取消</td>\n<td>保留旧成功</td>\n</tr>\n<tr>\n<td>Finish 数据库错误</td>\n<td>退避重试完成事务，不重跑处理器</td>\n<td>等待或超时警告</td>\n<td>保留旧成功</td>\n</tr>\n</tbody>\n</table>\n<p>transient 前六次等待 1/2/4/8/16/32 秒，此后每 15 分钟重试；搜索恢复只自动重跑当前版本。content 错误需修正发布或显式 reindex。处理失败不改变产物 ready 状态，也不停止其静态托管。</p>\n<h2 id=\"保留与比较\">保留与比较</h2>\n<p>默认每站保留最近 10 个 ready release，current、content 和 running 版本受保护。先在写锁内标记 pruned，再在锁外删目录；已提交操作不会因后续清理失败改成失败响应。文件快照仍在 SQLite，pruned 版本可以继续 diff；没有快照的旧版本返回 409，不把未知版本当空目录。diff 默认比较 active 与其前一个 UUIDv7 版本，<strong>不是</strong>激活历史栈的上一个版本。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：相同于任意历史产物都会 unchanged。</strong> → 实际只比较当前 active 的摘要。</li>\n<li><strong>误解：上传 ready 就是搜索可见。</strong> → 实际产物状态与处理状态独立，还取决于是否启用搜索。</li>\n<li><strong>误解：候选安装成功即可更新 Agent 内容。</strong> → 实际需要最新处理轮整链成功，由 Finish 统一公开。</li>\n<li><strong>误解：回滚就是激活最近创建的旧 release。</strong> → 实际消费激活历史栈，预发版本不会被选中。</li>\n<li><strong>误解：所有处理失败都应重跑 CI。</strong> → 实际 transient 自动重试；内容错误才需要修正输入或手动重处理。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/release-guidelines.md</code>：上传锁、状态、队列、Finish、回滚、恢复与保留协议。</li>\n<li><code>.trellis/spec/backend/content-guidelines.md</code>：候选 manifest、Version 和公开读取身份。</li>\n<li><code>.trellis/spec/backend/search-guidelines.md</code>：候选索引、完整标记和重试限制。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>：流式打包、等待与退出码。</li>\n<li><code>internal/release/digest.go</code>、<code>internal/release/service.go</code>：摘要及 unchanged 判定。</li>\n<li><code>api/openapi.yaml</code>：发布、rollback、diff 的响应与错误合同。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "发布流水线",
     "anchor": "发布流水线"
    },
    {
     "level": 2,
     "title": "从上传到公开读取的泳道",
     "anchor": "从上传到公开读取的泳道"
    },
    {
     "level": 2,
     "title": "unchanged 比较的是产物字节",
     "anchor": "unchanged-比较的是产物字节"
    },
    {
     "level": 2,
     "title": "release 有两个状态维度",
     "anchor": "release-有两个状态维度"
    },
    {
     "level": 2,
     "title": "整链成功晋升",
     "anchor": "promotion"
    },
    {
     "level": 2,
     "title": "激活历史栈与回滚",
     "anchor": "激活历史栈与回滚"
    },
    {
     "level": 2,
     "title": "失败矩阵",
     "anchor": "失败矩阵"
    },
    {
     "level": 2,
     "title": "保留与比较",
     "anchor": "保留与比较"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "鉴权与 token scope",
     "url": "/wiki/design-auth/"
    },
    {
     "title": "托管与 Host 路由",
     "url": "/wiki/design-hosting/"
    },
    {
     "title": "站点与分区模型",
     "url": "/wiki/design-model/"
    },
    {
     "title": "部署形态与运维",
     "url": "/wiki/design-operations/"
    },
    {
     "title": "sitehub 是什么",
     "url": "/wiki/design-overview/"
    },
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    },
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    }
   ],
   "links": [],
   "broken": []
  },
  {
   "source": "design-search.md",
   "path": "/wiki/design-search/",
   "title": "聚合搜索与索引代次",
   "type": "architecture",
   "summary": "这一章回答：一个 Meilisearch 索引如何容纳所有站点，并在新版本失败或中断时完整保留旧搜索结果？结果、分面与统计如何保持同一个版本视图？公开身份切换规则统一见整链成功…",
   "body_html": "<h1 id=\"聚合搜索与索引代次\">聚合搜索与索引代次</h1>\n<p>这一章回答：一个 Meilisearch 索引如何容纳所有站点，并在新版本失败或中断时完整保留旧搜索结果？结果、分面与统计如何保持同一个版本视图？公开身份切换规则统一见<a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>。</p>\n<h2 id=\"逻辑-id-不等于远端主键\">逻辑 ID 不等于远端主键</h2>\n<p>所有文档进入单个 <code>documents</code> 索引，但不会用稳定 ID 直接覆盖旧版本。</p>\n<table>\n<thead>\n<tr>\n<th>身份</th>\n<th>构成</th>\n<th>稳定性与用途</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>logicalId</code></td>\n<td>site、section、path、anchor 的长度编码 SHA-1</td>\n<td>不含 release；对外 Hit.ID 使用它</td>\n</tr>\n<tr>\n<td><code>generationKey</code></td>\n<td>site、release、Version 的长度编码 SHA-256</td>\n<td>选择具体处理成功代次</td>\n</tr>\n<tr>\n<td>物理 <code>id</code></td>\n<td>上述三元组加 logicalId 的长度编码 SHA-256</td>\n<td>同一页面的新旧记录可同时存在</td>\n</tr>\n<tr>\n<td>完整 marker</td>\n<td>特定 generation 的 documentCount</td>\n<td>证明这一代次全部写入，含显式零文档</td>\n</tr>\n</tbody>\n</table>\n<table>\n<thead>\n<tr>\n<th>同一个逻辑页面 L</th>\n<th>物理记录</th>\n<th>是否可直接公开</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>release A，Version a1</td>\n<td>hash(site, A, a1, L)</td>\n<td>若为公开成功身份则参与查询</td>\n</tr>\n<tr>\n<td>A reindex，Version a2</td>\n<td>hash(site, A, a2, L)</td>\n<td>候选写完仍不能直接参与</td>\n</tr>\n<tr>\n<td>release B，Version b1</td>\n<td>hash(site, B, b1, L)</td>\n<td>必须由公开成功快照选择</td>\n</tr>\n</tbody>\n</table>\n<p>Version 是每轮生成的随机 nonce，不是 release UUID 或正文摘要。同 UUID 重处理也不会先覆盖旧正文。因此第二批写入失败时，第一批新文档不会挤掉原来的完整成功代次。</p>\n<h2 id=\"索引写入时序\">索引写入时序</h2>\n<table>\n<thead>\n<tr>\n<th>顺序</th>\n<th>SQLite / 本地</th>\n<th>Meilisearch</th>\n<th>安全意义</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>1</td>\n<td>登记本次 submission 意图</td>\n<td>尚未发送</td>\n<td>发送后丢响应仍有恢复证据</td>\n</tr>\n<tr>\n<td>2</td>\n<td>—</td>\n<td>Add 一批文档</td>\n<td>每批最多 1000 条或 16 MiB</td>\n</tr>\n<tr>\n<td>3</td>\n<td>保存 task UID</td>\n<td>返回受理 UID</td>\n<td>受理不等于执行成功</td>\n</tr>\n<tr>\n<td>4</td>\n<td>保留待完成状态</td>\n<td>等待同 UID 任务 succeeded</td>\n<td>拒绝失败、取消或身份不符</td>\n</tr>\n<tr>\n<td>5</td>\n<td>循环直到所有正文完成</td>\n<td>写完整 marker</td>\n<td>不以部分批次冒充完整</td>\n</tr>\n<tr>\n<td>6</td>\n<td>登记 indexed</td>\n<td>候选仍隔离</td>\n<td>Processor 成功不等于公开</td>\n</tr>\n<tr>\n<td>7</td>\n<td>由 release 完成公开身份切换</td>\n<td>按快照可选新 key</td>\n<td>规则见流水线章节</td>\n</tr>\n<tr>\n<td>8</td>\n<td>核对 retained、candidate、writer、query lease</td>\n<td>删除具体旧 key</td>\n<td>不按 releaseId 或 NOT IN 批量猜删</td>\n</tr>\n</tbody>\n</table>\n<p>远端受理状态不明或 task 历史缺失时，不能假定没有写入。系统保留 uncertain 墓碑并反复清理具体目标，以应对晚到写入。旧具体代次清理延期不应让健康查询永久不可用。</p>\n<h2 id=\"查询捕获一次成功快照\">查询捕获一次成功快照</h2>\n<p>REST 与 MCP 使用同一个 <code>search.Service</code>。每次请求在一个 SQLite ReadTx 中取得所有站点的公开内容指针、成功 Version、metadata 和 indexed 身份，并登记内存 lease。主查询、分面和 stats 都在这份视图下完成，不各自重新选择 current。</p>\n<p>所有远端查询固定过滤 <code>recordType=document</code> 和快照里的成功 generationKey。内部 marker、候选与无代次的旧记录不可见；返回后还会核对站点 origin、分区、类型和身份。lease 保护在途请求，避免旧代次在请求中途被退休。无公开站点或成功零文档时也要检查依赖，不能用空数组掩盖故障。</p>\n<h2 id=\"当前查询能力\">当前查询能力</h2>\n<p>当前实现已经支持结构化语法和 tag 硬范围，不再只有关键词：</p>\n<table>\n<thead>\n<tr>\n<th>选择</th>\n<th>含义</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>site:demo</code>、<code>tag:frontend</code>、<code>type:starlight</code>、<code>kind:page</code></td>\n<td>查询内筛选；同字段多选 OR、字段间 AND</td>\n</tr>\n<tr>\n<td><code>section:/guide/</code></td>\n<td>查询语法的分区前缀；显式 section 参数仍是精确分区</td>\n</tr>\n<tr>\n<td><code>&quot;发布流程&quot;</code>、<code>-旧版</code>、<code>in:title</code></td>\n<td>短语、排除词、只搜索标题与标题层级</td>\n</tr>\n<tr>\n<td><code>match=all/last/frequency</code></td>\n<td>选择 matchingStrategy；缺省保持 last</td>\n</tr>\n<tr>\n<td><code>group=page</code></td>\n<td>查询期按 MarkdownURL distinct，主查询与分面一致</td>\n</tr>\n</tbody>\n</table>\n<p>q 必需，1–512 个 Unicode 字符；site/tag 每类最多 100 项，type/kind 最多 4 项。limit 为 1–100（默认 20），offset 为 0–1000。语法与显式同字段筛选取交集，空交集是真实零，不能退化成无限制；未知前缀按文本处理，未闭合引号或无效已知值返回安全 400。tag 从同一 SQLite 成功快照关联当前站点登记标签，不是由远端旧记录决定。</p>\n<h2 id=\"析取分面例子\">析取分面例子</h2>\n<p>假设关键词相同，A 有 8 条 page、2 条 heading，B 有 3 条 page。选择 <code>site=A</code>、<code>kind=page</code> 后：</p>\n<table>\n<thead>\n<tr>\n<th>输出</th>\n<th>应看到什么</th>\n<th>为什么</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>hits</td>\n<td>A 的 page</td>\n<td>所有筛选共同生效</td>\n</tr>\n<tr>\n<td>site 分面</td>\n<td>A=8，B=3</td>\n<td>移除自己的 site 筛选，保留 kind=page</td>\n</tr>\n<tr>\n<td>kind 分面</td>\n<td>page=8，heading=2</td>\n<td>移除自己的 kind 筛选，保留 site=A</td>\n</tr>\n</tbody>\n</table>\n<p>这是说明计数规则的示例，不是线上数据。site 分面仍受 tag 硬范围约束。站点超过分面上限时按最多 64 个站点的互斥块查询再合并，不直接截成前 64 站。</p>\n<p>搜索响应的 <code>estimated_total</code> 是估计数。精确总数使用 <code>/api/v1/search/stats</code>：空查询、无 hits，按站点和分区计算并对照成功 manifest，不能用 index stats 或分页命中数代替。</p>\n<h2 id=\"片段空正文与公开地址\">片段、空正文与公开地址</h2>\n<p>摘要约 40 词，不返回原长正文；每请求随机高亮分隔符，先转义 HTML，再仅把受控分隔符转成 <code>&lt;mark&gt;</code>。合法空正文可以不携带 formatted.content，按空摘要处理，不会因一条空正文命中把整页误报为 503。字段存在却不是字符串仍属于上游响应错误。</p>\n<p>结果通过身份校验后才投影到站点主域名；页面 Markdown 用 <code>/guide.md</code>，根页保持 <code>/index.html.md</code>。普通 <code>.md</code> 碰撞时保留旧目录页地址，持久索引本身不重写。</p>\n<h2 id=\"错误与降级矩阵\">错误与降级矩阵</h2>\n<table>\n<thead>\n<tr>\n<th>条件</th>\n<th>REST / MCP</th>\n<th>服务整体</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>非法查询、类型或越界参数</td>\n<td>400 validation_failed / 安全 IsError</td>\n<td>不影响托管</td>\n</tr>\n<tr>\n<td>未启用搜索</td>\n<td>503 search_unavailable；不注册 search_docs</td>\n<td>readyz search=disabled</td>\n</tr>\n<tr>\n<td>Meili 不可用、marker 缺失、统计或身份不符</td>\n<td>503 search_unavailable / 安全不可用结果</td>\n<td>readyz 200 degraded（关键依赖正常时）</td>\n</tr>\n<tr>\n<td>合法空正文</td>\n<td>空摘要的正常命中</td>\n<td>不是依赖故障</td>\n</tr>\n<tr>\n<td>无站点或零文档且依赖健康</td>\n<td>真实空命中与精确零统计</td>\n<td>正常</td>\n</tr>\n<tr>\n<td>候选输入损坏</td>\n<td>不公开候选，保留旧成功</td>\n<td>安全内容错误</td>\n</tr>\n</tbody>\n</table>\n<p>后台发现公开 marker 缺失时，从原成功 nonce 回填，不生成新内容代次；Meili 故障不阻止 HTTP 启动。静态托管照常，已启用搜索的处理链则记临时失败并按当前版本恢复。</p>\n<h2 id=\"常见误解\">常见误解</h2>\n<ul>\n<li><strong>误解：发布先按站点删旧文档。</strong> → 实际新旧物理代次共存，退休只删明确旧 key。</li>\n<li><strong>误解：同 UUID 的 reindex 可以直接覆盖。</strong> → 实际 Version 不同，需要独立物理身份。</li>\n<li><strong>误解：estimated_total 是精确统计。</strong> → 实际精确总数由 stats 与 manifest 交叉验证。</li>\n<li><strong>误解：当前还不支持 tag 或查询语法。</strong> → 实际这些能力已合并，应按当前查询合同使用。</li>\n<li><strong>误解：空正文命中必然是损坏响应。</strong> → 实际省略正文是合法情况；类型错误才拒绝。</li>\n</ul>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/search-guidelines.md</code>：物理身份、提交协议、lease、分面、统计和当前语法。</li>\n<li><code>internal/search/syntax.go</code>、<code>query.go</code>、<code>filter.go</code>、<code>group.go</code>：结构化解析与查询选择。</li>\n<li><code>internal/search/meili_search.go</code>、<code>meili_decode.go</code>：摘要字段与响应验证。</li>\n<li><code>internal/search/empty_content_integration_test.go</code>：合法空正文回归覆盖。</li>\n<li><code>api/openapi.yaml</code>：REST 搜索参数及错误契约。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "聚合搜索与索引代次",
     "anchor": "聚合搜索与索引代次"
    },
    {
     "level": 2,
     "title": "逻辑 ID 不等于远端主键",
     "anchor": "逻辑-id-不等于远端主键"
    },
    {
     "level": 2,
     "title": "索引写入时序",
     "anchor": "索引写入时序"
    },
    {
     "level": 2,
     "title": "查询捕获一次成功快照",
     "anchor": "查询捕获一次成功快照"
    },
    {
     "level": 2,
     "title": "当前查询能力",
     "anchor": "当前查询能力"
    },
    {
     "level": 2,
     "title": "析取分面例子",
     "anchor": "析取分面例子"
    },
    {
     "level": 2,
     "title": "片段、空正文与公开地址",
     "anchor": "片段空正文与公开地址"
    },
    {
     "level": 2,
     "title": "错误与降级矩阵",
     "anchor": "错误与降级矩阵"
    },
    {
     "level": 2,
     "title": "常见误解",
     "anchor": "常见误解"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-agents.md",
   "path": "/wiki/guide-agents/",
   "title": "For Agents",
   "type": "workflow",
   "summary": "sitehub 面向 Agent 提供同源的搜索、清单与 Markdown。目标不是下载整站：先找到相关站点和分区，再读取能回答当前问题的页面。",
   "body_html": "<h1 id=\"for-agents\">For Agents</h1>\n<p>sitehub 面向 Agent 提供同源的搜索、清单与 Markdown。目标不是下载整站：先找到相关站点和分区，再读取能回答当前问题的页面。</p>\n<h2 id=\"选择可用入口\">选择可用入口</h2>\n<table>\n<thead>\n<tr>\n<th>环境</th>\n<th>优先入口</th>\n<th>下一步</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>宿主已有 MCP</td>\n<td><code>list_sites</code> / 可用时 <code>search_docs</code></td>\n<td><code>site_overview</code>、<code>section_overview</code> 或 <code>read_page</code></td>\n</tr>\n<tr>\n<td>已安装 sitehub CLI</td>\n<td><code>sites</code>、<code>search</code>、<code>overview</code></td>\n<td><code>read</code> 取单页 Markdown</td>\n</tr>\n<tr>\n<td>只有 HTTP 读取工具</td>\n<td>门户 <code>/llms.txt</code></td>\n<td>站点清单 → 分区清单 → 页面 Markdown</td>\n</tr>\n</tbody>\n</table>\n<p>接入 MCP 请使用 <a href=\"/wiki/guide-mcp/\">MCP 指南</a> 的配置流程；只装好工具还不够，Agent 还需要知道什么时候、按什么顺序用它们，可以把下面的提示词放进项目的 <code>AGENTS.md</code> / <code>CLAUDE.md</code>。</p>\n<h2 id=\"一次有边界的阅读\">一次有边界的阅读</h2>\n<ol>\n<li>先确定问题属于哪个项目、站点或内容类型，避免全站无差别检索。</li>\n<li>用站点目录确认站点名与分区，不凭仓库名猜 site 名。</li>\n<li>搜索定位到页面后，读取完整 Markdown；摘要只作为定位依据。</li>\n<li>回答中保留页面链接与必要来源信息。若正文提示来自旧成功版本，应明确该限制。</li>\n<li>没启用搜索时，按目录读取所需分区，不因缺少 <code>search_docs</code> 就认定整个实例不可用。</li>\n</ol>\n<h2 id=\"复制给-agent\">复制给 Agent</h2>\n<p>把 <code>&lt;门户地址&gt;</code> 换成实际的门户地址（例如 <code>https://docs.example.internal</code>）后，整段放进项目的 Agent 指令文件：</p>\n<pre><code class=\"language-text\">## 查阅项目文档（sitehub）\n\n团队的项目讲解、组件目录和 API 文档都发布在 sitehub。回答与这些项目有关的问题，\n或者写新组件、新接口之前，先查一遍现有文档：\n\n1. 选入口：有 sitehub MCP 工具（list_sites、search_docs、read_page、site_overview、\n   section_overview、related_docs）就用 MCP；否则有 sitehub 命令就用 CLI\n   （sitehub sites / search / read / overview / related）；都没有时用 HTTP 读取\n   &lt;门户地址&gt;/llms.txt，再沿其中的链接往下读。\n2. 先限定范围：用 list_sites / sitehub sites 确认站点名，不要凭仓库名猜。搜索时带上 site；\n   找组件加 type=storybook，找接口加 type=openapi，找讲解加 type=starlight。\n3. 摘要只用来定位：找到相关结果后，用 read_page / sitehub read 读完整页面，依据正文回答。\n4. 不知道搜什么时，先读站点目录（site_overview）或分区清单（section_overview）。\n5. 回答时附上引用页面的链接。正文若注明来自旧的成功版本，要说明内容可能不是最新。\n6. 没有结果时换关键词或放宽一个条件，不要去掉全部范围做全站搜索；搜索不可用时改读清单和页面。\n7. 读取文档不需要 token，不要向用户索要凭据。\n</code></pre>\n<p>提示词只写入口顺序与读取纪律，不写死站点名或地址规则，地址以清单实际返回的链接为准。项目只关心少数站点时，可以在第 2 步直接写明站点名，例如“组件查 ui-kit，接口查 sitehub-dev 的 /api-docs/”。门户站点页的「复制给 Agent」按钮复制的是这段内容的站点版：入口顺序与读取纪律相同，搜索范围固定为该站点并带上门户地址；跨项目共享的 skill 也会复用它，状态见 <a href=\"/wiki/roadmap/\">路线图</a>。</p>\n<h2 id=\"清单层次与地址\">清单层次与地址</h2>\n<p>门户 <code>/llms.txt</code> 是站点总目录，不是某个站点的首页全文。进入某站后，再读取该站的 <code>/llms.txt</code>：sitehub 生成的站点目录只列简介、可选设计入口和分区链接，最多 8 KiB，单分区也不展开页面。根分区另有 <code>/_root/llms.txt</code>；若已声明 <code>/_root/</code> 分区（忽略大小写），则使用 <code>/_root/root/llms.txt</code>。MCP <code>site_overview</code> 读取站点目录，<code>section_overview</code> 的 <code>section: &quot;/&quot;</code> 读取独立根分区清单。producer 原文仍保留原样，最稳妥的做法是跟随实际返回的链接。</p>\n<table>\n<thead>\n<tr>\n<th>内容</th>\n<th>规范读取方式</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>根页面</td>\n<td><code>/index.html.md</code></td>\n</tr>\n<tr>\n<td>目录页面 <code>/guide/</code></td>\n<td>通常为 <code>/guide.md</code>；旧 <code>/guide/index.html.md</code> 仍可读</td>\n</tr>\n<tr>\n<td>Storybook 组件</td>\n<td>分区下 <code>components/&lt;id&gt;.md</code></td>\n</tr>\n<tr>\n<td>OpenAPI 操作</td>\n<td>分区下 <code>operations/&lt;id&gt;.md</code></td>\n</tr>\n<tr>\n<td>根设计文件</td>\n<td>产物存在普通 <code>design.md</code> 时，原样读取 <code>/design.md</code></td>\n</tr>\n</tbody>\n</table>\n<p>不要只靠字符串拼接推算地址：普通 <code>x.md</code> 产物与 <code>/x/</code> 页面的短地址可能碰撞，此时目录与搜索会返回旧式页面地址；<code>design.md</code> 和 <code>/design/</code> 页面同理。根 <code>/.md</code> 旧链接仍可读，但新生成链接使用 <code>/index.html.md</code>。</p>\n<p><code>llms-full.txt</code> 只在分区层提供，受大小上限约束，可能不存在；根分区的 full 仍为 <code>/llms-full.txt</code>，不随根分区清单移到 <code>/_root/</code>。唯一非根分区没有根 full 别名。不应为一个小问题默认下载整个 full 文件。</p>\n<h2 id=\"成功来源与-producer-原文\">成功来源与 producer 原文</h2>\n<p>MCP <code>read_page</code>、页面 API 与站点生成 Markdown 使用同一个成功内容来源。新 release 处理中或失败时，可继续读上一成功代次；这是可用性边界，不是承诺内容已跟上最新上传。原理见 <a href=\"/wiki/design-agent/\">内容生成与 Agent 入口</a> 和 <a href=\"/wiki/design-pipeline/#promotion\">整链晋升</a>。</p>\n<p>根有 <code>design.md</code> 时，sitehub 生成的清单会列设计入口；producer 自带清单按原字节返回，不自动注入设计链接。生成清单的规范域名可随主域名投影变化，但不要假定 producer 原文中的绝对地址也会被改写。</p>\n<h2 id=\"安全与失败处理\">安全与失败处理</h2>\n<p>读取文档无需发布 token。不要向用户索取 admin 权限来解决空搜索结果，也不要尝试从点文件读取配置秘密。</p>\n<p>MCP 的安全 <code>IsError</code> 是工具语义失败，与传输错误不同；按返回的站点/分区提示修正参数。REST 则按 problem <code>code</code> 处理。搜索不可用时可退到清单和单页 HTTP，但不要把回退读取冒充成功搜索结果。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/agent-guidelines.md</code>、<code>content-guidelines.md</code>、<code>hosting-guidelines.md</code>：同源读取、清单、Markdown 与碰撞合同。</li>\n<li><code>README.md</code>：“只读 CLI”“CLI stdio MCP 与客户端配置”“发布差异与 Agent 地址”。</li>\n<li><code>internal/content/generate.go</code>、<code>internal/content/reader.go</code>、<code>internal/content/model/markdown.go</code>、<code>internal/agent/mcp.go</code>：生成、读取和工具实现。</li>\n<li><code>.trellis/tasks/10-17-docs-search-scoping/</code>：已交付能力与 R5b / R6 文档和宿主协作安排。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "For Agents",
     "anchor": "for-agents"
    },
    {
     "level": 2,
     "title": "选择可用入口",
     "anchor": "选择可用入口"
    },
    {
     "level": 2,
     "title": "一次有边界的阅读",
     "anchor": "一次有边界的阅读"
    },
    {
     "level": 2,
     "title": "复制给 Agent",
     "anchor": "复制给-agent"
    },
    {
     "level": 2,
     "title": "清单层次与地址",
     "anchor": "清单层次与地址"
    },
    {
     "level": 2,
     "title": "成功来源与 producer 原文",
     "anchor": "成功来源与-producer-原文"
    },
    {
     "level": 2,
     "title": "安全与失败处理",
     "anchor": "安全与失败处理"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "links": [
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-cli.md",
   "path": "/wiki/guide-cli/",
   "title": "CLI",
   "type": "workflow",
   "summary": "sitehub 是一个二进制：既可启动服务，也可作为远端客户端。查询与发布无需本地启动 sitehub、Meilisearch 或容器；客户端通过门户地址访问远端实例。",
   "body_html": "<h1 id=\"cli\">CLI</h1>\n<p><code>sitehub</code> 是一个二进制：既可启动服务，也可作为远端客户端。查询与发布无需本地启动 sitehub、Meilisearch 或容器；客户端通过门户地址访问远端实例。</p>\n<h2 id=\"安装与客户端设置\">安装与客户端设置</h2>\n<p>检出本仓库后，在仓库根目录执行：</p>\n<pre><code class=\"language-bash\">go install ./cmd/sitehub\nsitehub version\nexport SITEHUB_SERVER=https://docs.example.internal\n</code></pre>\n<p>需要满足 <code>go.mod</code> 的 Go 版本（当前为 1.27.2）。安装位置为 <code>GOBIN</code>，未设置时为 <code>GOPATH/bin</code>；将安装目录加入 <code>PATH</code>。目前不承诺公共 Release 附件或公开模块版本，因此不提供未经验证的 <code>@latest</code> 安装命令。只编译客户端无需 Node/pnpm；要让该二进制提供完整门户，则按仓库开发流程构建 Web。</p>\n<table>\n<thead>\n<tr>\n<th>设置</th>\n<th>优先级与用途</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>--server</code></td>\n<td>高于 <code>SITEHUB_SERVER</code>；使用门户 HTTP(S) 地址</td>\n</tr>\n<tr>\n<td><code>--token-file</code></td>\n<td>显式传入时优先于 token 环境变量</td>\n</tr>\n<tr>\n<td><code>SITEHUB_TOKEN</code> / <code>SITEHUB_TOKEN_FILE</code></td>\n<td>二选一，同时设置会报配置错误</td>\n</tr>\n<tr>\n<td><code>--json</code></td>\n<td>输出单个 JSON 值；诊断写 stderr</td>\n</tr>\n<tr>\n<td><code>--config</code></td>\n<td>服务端 TOML，不是发布 YAML，也不是普通管理客户端的地址回落</td>\n</tr>\n</tbody>\n</table>\n<p>公开只读允许无 token；发布和管理命令按权限要求读取凭据。不要把 token 明文放进 argv。发布配置使用 <code>--file sitehub.yaml</code>。</p>\n<h2 id=\"命令入口表\">命令入口表</h2>\n<table>\n<thead>\n<tr>\n<th>命令</th>\n<th>用途</th>\n<th>认证</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>sites</code>、<code>search</code>、<code>related</code>、<code>read</code>、<code>overview</code></td>\n<td>公开目录、检索、相关文档、Markdown 与清单</td>\n<td>公开读取</td>\n</tr>\n<tr>\n<td><code>mcp</code>、<code>setup</code></td>\n<td>stdio 桥接与宿主配置</td>\n<td>公开 MCP，不把凭据写入宿主配置</td>\n</tr>\n<tr>\n<td><code>site list</code>、<code>site show</code></td>\n<td>公开站点登记信息</td>\n<td>公开读取</td>\n</tr>\n<tr>\n<td><code>site create</code></td>\n<td>登记站点</td>\n<td>admin</td>\n</tr>\n<tr>\n<td><code>publish</code></td>\n<td>发布目录、归档或 YAML 声明的多分区</td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td><code>release list</code></td>\n<td>查看版本</td>\n<td>公开读取</td>\n</tr>\n<tr>\n<td><code>release activate</code>、<code>release reindex</code>、<code>release rollback</code></td>\n<td>激活、重处理和历史栈回滚</td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td><code>release diff</code></td>\n<td>比较版本文件快照</td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td><code>site domain list/add/remove/primary</code></td>\n<td>管理额外域名与主域名</td>\n<td>本站 manage / admin</td>\n</tr>\n<tr>\n<td><code>token create/list/revoke</code></td>\n<td>签发、查看、吊销 token</td>\n<td>admin</td>\n</tr>\n<tr>\n<td><code>serve</code></td>\n<td>启动服务</td>\n<td>使用服务端配置</td>\n</tr>\n<tr>\n<td><code>healthcheck</code></td>\n<td>检查探针，默认 <code>/readyz</code></td>\n<td>无客户端 token 要求</td>\n</tr>\n<tr>\n<td><code>config show</code>、<code>config check</code></td>\n<td>展示有效配置与离线校验</td>\n<td>本机服务端配置</td>\n</tr>\n<tr>\n<td><code>version</code></td>\n<td>版本信息</td>\n<td>无</td>\n</tr>\n</tbody>\n</table>\n<p>用 <code>sitehub &lt;命令&gt; --help</code> 查看当前二进制的精确参数。命令表是导航，不将管理写操作包装成无认证的查询。</p>\n<h2 id=\"查询文档\">查询文档</h2>\n<p>查询命令都是公开读取，不需要 token。下面按一次典型的查找顺序排列：</p>\n<pre><code class=\"language-bash\"># 1. 看看有哪些站点；多个 --tag 取或\nsitehub sites --tag lifeops --tag xdl\n\n# 2. 在限定范围里搜索；flag 与 q 内的结构化语法等价，可以混用\nsitehub search 'Button' --site ui-kit --type storybook --kind component\nsitehub search 'tag:lifeops &quot;release guide&quot; -draft in:title' --match all --group page\n\n# 3. 读完整页面：路径取搜索结果的 path，开头的 / 可省略\nsitehub read sitehub-dev guide/search\n\n# 4. 不确定该搜什么时，先读站点目录或某个分区的清单\nsitehub overview sitehub-dev\nsitehub overview sitehub-dev --section /storybook/\n\n# 5. 找和某一页讲类似内容的其它页面\nsitehub related sitehub-dev /guide/publish/ --limit 10\n\n# 实例配置了 embedding 时，可以按意思检索；不可用会自动降级为关键词\nsitehub search '怎么取消正在进行的发布' --mode hybrid --ratio 0.5 --site sitehub-dev --json\n</code></pre>\n<p>查询语法与 <code>--match</code>、<code>--group</code>、<code>--mode</code> 的含义见 <a href=\"/wiki/guide-search/\">搜索</a>。</p>\n<p><strong>默认范围</strong>：<code>sites</code> 与 <code>search</code> 会从当前目录向上找最近的 <code>sitehub.yaml</code>（遇到 <code>.git</code> 停止），没有显式指定 site/tag 时用其中的 site 作为范围，所以在项目目录里直接 <code>sitehub search 关键词</code> 就只搜本项目。<code>--site</code>、<code>--tag</code> 或 q 里的 <code>site:</code> / <code>tag:</code> 会跳过这个默认值；<code>--all</code> 只取消默认范围，不移除显式筛选。构建目录不需要存在。</p>\n<p><strong>给脚本用</strong>：加 <code>--json</code> 后 stdout 是单个 JSON 值，不混入进度文字。<code>search --json</code> 输出原始 SearchResults，<code>read --json</code> 输出 <code>{site,path,markdown}</code>，<code>overview --json</code> 输出 <code>{site,text}</code>（指定分区时附带 section）。例如取第一条命中的完整正文：</p>\n<pre><code class=\"language-bash\">hit=$(sitehub search '备份' --site sitehub-dev --group page --json | jq -r '.hits[0].path')\nsitehub read sitehub-dev &quot;$hit&quot;\n</code></pre>\n<p>请求了 <code>--mode hybrid</code> 或 <code>semantic</code> 时，以 JSON 里的 <code>mode_used</code> 判断实际模式，<code>degraded_reason</code> 说明降级原因。宿主只支持 stdio MCP 时，用 <code>sitehub mcp</code> 桥接，配置流程见 <a href=\"/wiki/guide-mcp/\">MCP 指南</a>。</p>\n<h2 id=\"管理操作的常用参数\">管理操作的常用参数</h2>\n<ul>\n<li><code>publish</code>：无位置参数时读 <code>sitehub.yaml</code>；位置参数与 <code>--file</code> 不能混用。默认等待 5 分钟，<code>--no-activate</code> 预发、<code>--no-wait</code> 不等处理。</li>\n<li><code>release list</code>：<code>--limit</code> 默认 20，范围 1–100。</li>\n<li><code>release diff</code>：可固定 from/to；<code>--limit</code> 默认 100、范围 1–1000，<code>--offset</code> 范围 0–1000000；有截断时用相同两端继续翻页。</li>\n<li><code>site domain primary</code>：传已有绑定域名，或用 <code>--default</code> 恢复默认域名，不能混用。</li>\n<li><code>token create</code>：<code>--name</code>、可重复 <code>--scope</code>、可选 RFC 3339 <code>--expires-at</code>；新 secret 只返回一次。名称会公开，不要用来放敏感信息。</li>\n</ul>\n<h2 id=\"输出与退出码\">输出与退出码</h2>\n<table>\n<thead>\n<tr>\n<th>退出码</th>\n<th>意义</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>0</td>\n<td>成功；publish 还包括 unchanged、暂时故障警告与等待超时</td>\n</tr>\n<tr>\n<td>1</td>\n<td>运行期错误：网络/API、打包/读取/输出失败；publish 内容失败或用户取消等</td>\n</tr>\n<tr>\n<td>2</td>\n<td>参数或配置错误：缺 server、secret 冲突、无效 YAML、非法枚举或参数范围等</td>\n</tr>\n</tbody>\n</table>\n<p>stdout 的 JSON 不混入进度，错误写 stderr 并带 <code>sitehub:</code> 前缀。<code>publish --json</code> 是单个最终观察到的 Release；需要保留上传 outcome 与 warnings 时使用 <code>--json-upload-result</code>，两者不可混为同一个输出契约。</p>\n<p>自动化不要只看 publish 退出 0：仍要检查最终处理状态。发布结果与回滚示例见 <a href=\"/wiki/guide-publish/\">发布一个站点</a>。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>README.md</code>：CLI 安装、查询、配置与管理示例。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>、<code>error-handling.md</code>：命令、配置、输出与退出码。</li>\n<li><code>cmd/sitehub/root.go</code>、<code>query_commands.go</code>、<code>query_scope.go</code>、<code>publish.go</code>、<code>release_diff.go</code>、<code>setup.go</code>：命令实现（均位于 <code>cmd/sitehub/</code>）。</li>\n<li><code>.trellis/tasks/10-17-docs-search-scoping/</code>：已交付只读命令与后续文档分工。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "CLI",
     "anchor": "cli"
    },
    {
     "level": 2,
     "title": "安装与客户端设置",
     "anchor": "安装与客户端设置"
    },
    {
     "level": 2,
     "title": "命令入口表",
     "anchor": "命令入口表"
    },
    {
     "level": 2,
     "title": "查询文档",
     "anchor": "查询文档"
    },
    {
     "level": 2,
     "title": "管理操作的常用参数",
     "anchor": "管理操作的常用参数"
    },
    {
     "level": 2,
     "title": "输出与退出码",
     "anchor": "输出与退出码"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "links": [
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-mcp.md",
   "path": "/wiki/guide-mcp/",
   "title": "MCP",
   "type": "workflow",
   "summary": "sitehub 的 MCP 只提供公开内容读取。HTTP 入口位于门户的 /mcp，使用 Streamable HTTP；只支持 stdio 的宿主可以运行 sitehub m…",
   "body_html": "<h1 id=\"mcp\">MCP</h1>\n<p>sitehub 的 MCP 只提供公开内容读取。HTTP 入口位于门户的 <code>/mcp</code>，使用 Streamable HTTP；只支持 stdio 的宿主可以运行 <code>sitehub mcp</code>，由 CLI 转发远端相同的只读工具。</p>\n<h2 id=\"先确认服务端地址\">先确认服务端地址</h2>\n<p>假设门户地址为 <code>https://docs.example.internal</code>，HTTP MCP 地址就是 <code>https://docs.example.internal/mcp</code>。不要使用 <code>demo.site.example.internal</code> 这样的站点 Host，也不要把站点泛域名基准误当作门户。</p>\n<p>MCP 服务本身不要求 token，也不提供发布、回滚或域名写入工具。非门户 Host 和不可信跨来源浏览器请求会被拒绝；浏览器跨来源保护不是 token 认证。</p>\n<h2 id=\"用项目自带命令配置宿主\">用项目自带命令配置宿主</h2>\n<p>先安装 <a href=\"/wiki/guide-cli/\">sitehub CLI</a>，并确保宿主进程的 <code>PATH</code> 能找到 <code>sitehub</code>。以下流程以 Claude 为例：</p>\n<pre><code class=\"language-bash\">sitehub setup --client claude --server https://docs.example.internal --dry-run\nsitehub setup --client claude --server https://docs.example.internal\nsitehub setup --client claude --server https://docs.example.internal --check\n</code></pre>\n<p>将 <code>--client claude</code> 改为 <code>codex</code> 或 <code>cursor</code> 即可使用对应配置。这里使用项目实际实现的配置器，不维护未经核对的外部客户端 JSON 示例。</p>\n<table>\n<thead>\n<tr>\n<th>模式或客户端</th>\n<th>行为</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>--dry-run</code></td>\n<td>只显示计划，不写配置</td>\n</tr>\n<tr>\n<td><code>--check</code></td>\n<td>只核对已有条目，一致才成功，不写配置</td>\n</tr>\n<tr>\n<td>默认 <code>--mode mcp</code></td>\n<td>写入用户级 <code>sitehub</code> MCP 条目</td>\n</tr>\n<tr>\n<td><code>claude</code></td>\n<td>用户目录下 <code>.claude.json</code></td>\n</tr>\n<tr>\n<td><code>codex</code></td>\n<td>用户目录下 <code>.codex/config.toml</code></td>\n</tr>\n<tr>\n<td><code>cursor</code></td>\n<td>用户目录下 <code>.cursor/mcp.json</code></td>\n</tr>\n</tbody>\n</table>\n<p><code>--dry-run</code> 与 <code>--check</code> 互斥。已有不同的 <code>sitehub</code> 条目会拒绝覆盖，需要人工检查；其他 server 条目保留。配置只记录 <code>sitehub mcp --server …</code>，不持久化 token、secret 文件路径或环境变量。</p>\n<p><code>--mode skill</code> / <code>both</code> 只打印 skillhub 安装命令，不会实际安装共享 skill；不要把输出命令等同于安装完成。</p>\n<h2 id=\"工具选择\">工具选择</h2>\n<table>\n<thead>\n<tr>\n<th>工具</th>\n<th>什么时候用</th>\n<th>主要输入</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>list_sites</code></td>\n<td>发现站点与当前分区</td>\n<td>可选 <code>tag</code>，字符串或非空数组，多值 OR</td>\n</tr>\n<tr>\n<td><code>site_overview</code></td>\n<td>阅读站点目录</td>\n<td><code>site</code></td>\n</tr>\n<tr>\n<td><code>section_overview</code></td>\n<td>阅读某个分区目录</td>\n<td><code>site</code>、<code>section</code>，如 <code>/storybook/</code></td>\n</tr>\n<tr>\n<td><code>search_docs</code></td>\n<td>定位相关文档；仅启用搜索时注册</td>\n<td><code>query</code>，可选范围、类型、种类、匹配与分组参数</td>\n</tr>\n<tr>\n<td><code>read_page</code></td>\n<td>读取完整 Markdown</td>\n<td><code>site</code>、页面/组件/接口 <code>path</code></td>\n</tr>\n</tbody>\n</table>\n<p>通常先 <code>list_sites</code>，再按需 <code>site_overview</code> 或 <code>section_overview</code>；知道问题时用 <code>search_docs</code> 找页面，再 <code>read_page</code> 读全文。<code>search_docs</code> 的 site/tag/type/kind 接受字符串或非空数组，默认 limit 20、最大 100，没有 offset 分页参数。</p>\n<h2 id=\"stdio-与故障定位\">stdio 与故障定位</h2>\n<pre><code class=\"language-bash\">sitehub mcp --server https://docs.example.internal\n</code></pre>\n<p>这是给 MCP 宿主启动的长驻进程，不是交互式查询命令。stdout 只承载协议，诊断写 stderr；不要在外层脚本向 stdout 打欢迎语或混入日志。</p>\n<p>地址依次取 <code>--server</code>、<code>SITEHUB_SERVER</code>，都未提供时可从 <code>--config</code> / <code>SITEHUB_CONFIG</code> 指向的 TOML 读取 <code>public_url</code>。此回落只适用于 <code>mcp</code> / <code>setup</code>，普通管理 CLI 不因此加载服务端 TOML。</p>\n<ul>\n<li>找不到工具：确认接的是门户；若仅缺 <code>search_docs</code>，确认实例是否启用了搜索。</li>\n<li>工具返回 <code>IsError</code>：检查站点、分区或路径；这与 JSON-RPC 传输错误不同。</li>\n<li>stdio 初始化失败：检查 CLI 是否可执行、服务端地址是否可达、已有配置是否冲突。</li>\n<li>远端会话终止：stdio 进程退出 1，由宿主决定重启；空闲本身不会耗尽下一次调用的请求预算。</li>\n</ul>\n<p>Markdown、页面 API 与 MCP 使用同一成功内容读取来源；发布处理中读到旧成功版本并不代表 MCP 缓存失效。详见 <a href=\"/wiki/design-agent/\">内容生成与 Agent 入口</a>。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/spec/backend/agent-guidelines.md</code>：传输、工具、无 token 与同源读取合同。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>：“Agent stdio 与一键配置”。</li>\n<li><code>cmd/sitehub/setup.go</code>、<code>cmd/sitehub/mcp.go</code>、<code>internal/agent/mcp.go</code>、<code>internal/agent/search.go</code>：配置器、桥接与工具实现。</li>\n<li><code>README.md</code>：“CLI stdio MCP 与客户端配置”。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "MCP",
     "anchor": "mcp"
    },
    {
     "level": 2,
     "title": "先确认服务端地址",
     "anchor": "先确认服务端地址"
    },
    {
     "level": 2,
     "title": "用项目自带命令配置宿主",
     "anchor": "用项目自带命令配置宿主"
    },
    {
     "level": 2,
     "title": "工具选择",
     "anchor": "工具选择"
    },
    {
     "level": 2,
     "title": "stdio 与故障定位",
     "anchor": "stdio-与故障定位"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "links": [
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-publish.md",
   "path": "/wiki/guide-publish/",
   "title": "发布一个站点",
   "type": "workflow",
   "summary": "sitehub 接收已经构建好的静态产物，不替项目执行构建。一次发布可以把讲解站、组件目录和 API 文档合成一个站点；它们共享 release，但保留各自的分区与内容适配方式。",
   "body_html": "<h1 id=\"发布一个站点\">发布一个站点</h1>\n<p>sitehub 接收已经构建好的静态产物，不替项目执行构建。一次发布可以把讲解站、组件目录和 API 文档合成一个站点；它们共享 release，但保留各自的分区与内容适配方式。</p>\n<h2 id=\"1-准备站点与发布身份\">1. 准备站点与发布身份</h2>\n<p>先由管理员登记站点，并给 CI 签发 <code>site:demo:publish</code> 范围的 token。发布者不需要管理员权限；域名管理使用独立的 <code>site:demo:manage</code> 范围，不能替代发布权限。</p>\n<p>以下示例假定站点 <code>demo</code> 已登记，发布凭据已安全保存到本机的 <code>secrets/demo-token</code>。这是文件路径占位，不是仓库提供的凭据；不要提交该文件，也不要把 token 明文放进命令参数或日志。</p>\n<pre><code class=\"language-bash\">export SITEHUB_SERVER=https://docs.example.internal\nsitehub version\nsitehub site show demo\n</code></pre>\n<p>CLI 安装方式见 <a href=\"/wiki/guide-cli/\">CLI 指南</a>。服务端地址必须是门户地址，而不是某个托管站点的子域名。</p>\n<h2 id=\"2-构建并声明分区\">2. 构建并声明分区</h2>\n<p>在项目中完成各分区自己的构建，再在项目根目录写 <code>sitehub.yaml</code>：</p>\n<pre><code class=\"language-yaml\">site: demo\ntitle: Demo 开发文档\ndescription: 项目的讲解、组件和接口参考\ntags: [demo]\nsections:\n  - path: /\n    type: starlight\n    from: dist\n  - path: /storybook/\n    type: storybook\n    from: storybook-static\n  - path: /api-docs/\n    type: openapi\n    from: api-docs-dist\n    spec: /api-docs/openapi.yaml\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>字段</th>\n<th>使用约定</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>site</code></td>\n<td>已登记的站点名；<code>--site</code> 可以覆盖</td>\n</tr>\n<tr>\n<td><code>title</code>、<code>description</code>、<code>tags</code></td>\n<td>激活时覆盖站点登记元数据，应以本文件为准</td>\n</tr>\n<tr>\n<td><code>sections[].path</code></td>\n<td>以 <code>/</code> 开头、结尾且唯一；根分区可与独立前缀共存，非根分区不能嵌套</td>\n</tr>\n<tr>\n<td><code>type</code></td>\n<td>当前支持 <code>starlight</code>、<code>storybook</code>、<code>openapi</code>、<code>html</code></td>\n</tr>\n<tr>\n<td><code>from</code></td>\n<td>相对配置目录的构建目录，必须位于配置目录内；内部链接不跟随</td>\n</tr>\n<tr>\n<td><code>spec</code></td>\n<td>OpenAPI 分区所需的站内规范路径；规范文件也要包含在发布产物中</td>\n</tr>\n<tr>\n<td><code>llms</code></td>\n<td>默认 <code>generated</code>；<code>artifact</code> 表示保留 producer 自带的清单</td>\n</tr>\n</tbody>\n</table>\n<p>配置最多 1 MiB、分区 1–64 项；未知字段、重复键、多文档、锚点和别名都不接受。所有标量必须是字符串：例如年份标题要写成 <code>title: &quot;2026&quot;</code>，不要使用数字或布尔值。</p>\n<p>CLI 会流式组装目录，生成不含本机 <code>from</code> 路径的 <code>sitehub.json</code>；不要把发布 YAML 与产物清单混为一谈。全局 <code>--config</code> 指服务端 TOML，发布 YAML 使用 <code>--file</code>。</p>\n<h2 id=\"3-上传并理解结果\">3. 上传并理解结果</h2>\n<pre><code class=\"language-bash\">sitehub --token-file secrets/demo-token publish --file sitehub.yaml\n# 适合脚本：保留 outcome、最终 release 与上传警告。\nsitehub --token-file secrets/demo-token publish --json-upload-result\n# 单个目录也可以直接发布；此时必须指定站点。\nsitehub --token-file secrets/demo-token publish ./dist --site demo\n</code></pre>\n<p>默认等待处理，最长 5 分钟；可用 <code>--wait-timeout 10m</code> 调整，或用 <code>--no-wait</code> 只等上传完成。<code>--json</code> 输出最终观察到的单个 Release，<code>--json-upload-result</code> 则输出包含 <code>outcome</code>、<code>release</code> 和可选 <code>warnings</code> 的对象。</p>\n<ul>\n<li><code>created</code> 表示创建了 release；<code>unchanged</code> 表示产物摘要相同、复用了现有版本，不是只比较 revision。</li>\n<li><code>status</code> 描述 release 的保留状态，<code>index_status</code> 描述处理状态；上传成功不等于内容已经可检索。</li>\n<li>内容处理失败退出 1；暂时故障或等待超时会警告并退出 0。因此自动化要结合最终状态判断，不能把退出 0 一概解释为整链完成。</li>\n<li>处理失败时静态产物仍可能已被激活，生成 Markdown 与搜索则保留上一成功来源。详细边界见 <a href=\"/wiki/design-pipeline/#promotion\">发布流水线</a>。</li>\n</ul>\n<p>相同 revision 的重建应逐字节可复现。若出现 <code>non_reproducible_build</code>，检查构建时间戳、随机内容等，并用 release diff 定位文件差异。</p>\n<h2 id=\"4-预发差异与回滚\">4. 预发、差异与回滚</h2>\n<pre><code class=\"language-bash\">sitehub --token-file secrets/demo-token publish --no-activate --json\nsitehub release list demo\n# RELEASE_ID 使用上一步实际返回的 id。\nsitehub --token-file secrets/demo-token release activate demo &quot;$RELEASE_ID&quot;\nsitehub --token-file secrets/demo-token release diff demo\nsitehub --token-file secrets/demo-token release rollback demo\n</code></pre>\n<p><code>--no-activate</code> 上传预发版本，不切换公开站点。rollback 从激活历史栈弹出上一个可用版本，不是任取创建时间最新的旧 release；栈空时返回 <code>rollback_unavailable</code>。diff 与写操作都需要本站发布权限或 admin。</p>\n<h2 id=\"ci-与产物边界\">CI 与产物边界</h2>\n<p>仓库内 <code>actions/publish</code> 复用同一 CLI，不接收构建目录输入；用 <code>file</code> 指定 <code>sitehub.yaml</code>，各分区的 <code>from</code> 由该文件声明。发布输入为 <code>server</code>、<code>token</code>、<code>file</code>、<code>working-directory</code>、<code>wait-timeout</code>，另有可选的 <code>go-cache-prefix</code> 控制缓存命名。只在可信发布 job 中提供服务地址和站点级 token。action 的 <code>release-status</code> 是 <code>release.status</code>，不是 <code>index_status</code>。不要从不可信 PR 执行带发布凭据的 job。</p>\n<p>打包会排除 <code>.git</code>，但其他点文件仍可能上传、计入摘要和文件数，而托管默认拒绝点段路径（根 <code>.well-known</code> 有专门例外）。<strong>不要把忽略规则当作发布白名单</strong>：构建目录必须只包含可公开的内容，尤其不能包含 <code>.env</code> 或凭据。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>README.md</code>：安装、发布、CI 发布与差异流程。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>：发布配置、等待、JSON、退出码和 action 合同。</li>\n<li><code>.trellis/spec/backend/release-guidelines.md</code>、<code>hosting-guidelines.md</code>：激活、回滚、成功来源与点文件策略。</li>\n<li><code>cmd/sitehub/publish.go</code>、<code>internal/publishcfg/config.go</code>、<code>internal/release/service.go</code>、<code>actions/publish/action.yml</code>：实现来源。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "发布一个站点",
     "anchor": "发布一个站点"
    },
    {
     "level": 2,
     "title": "1. 准备站点与发布身份",
     "anchor": "1-准备站点与发布身份"
    },
    {
     "level": 2,
     "title": "2. 构建并声明分区",
     "anchor": "2-构建并声明分区"
    },
    {
     "level": 2,
     "title": "3. 上传并理解结果",
     "anchor": "3-上传并理解结果"
    },
    {
     "level": 2,
     "title": "4. 预发、差异与回滚",
     "anchor": "4-预发差异与回滚"
    },
    {
     "level": 2,
     "title": "CI 与产物边界",
     "anchor": "ci-与产物边界"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-rest.md",
   "path": "/wiki/guide-rest/",
   "title": "REST API 概览",
   "type": "workflow",
   "summary": "REST API 的唯一契约来源是仓库的 api/openapi.yaml。本页用于选入口，精确字段、约束、状态码与请求示例请进入 API 文档分区，或读取其 OpenAPI …",
   "body_html": "<h1 id=\"rest-api-概览\">REST API 概览</h1>\n<p>REST API 的唯一契约来源是仓库的 <code>api/openapi.yaml</code>。本页用于选入口，精确字段、约束、状态码与请求示例请进入 <a href=\"/api-docs/\">API 文档分区</a>，或读取其 <a href=\"/api-docs/openapi.yaml\">OpenAPI 文件</a>。</p>\n<h2 id=\"地址与-host\">地址与 Host</h2>\n<p>API 使用 <code>public_url</code> 指定的门户 Host。例如门户为 <code>https://docs.example.internal</code>，则站点列表位于 <code>https://docs.example.internal/api/v1/sites</code>。<code>hosting.base_domain</code> 是默认站点子域名的基准，不一定等于门户主机。</p>\n<pre><code class=\"language-bash\">curl --fail https://docs.example.internal/api/v1/sites\ncurl --fail https://docs.example.internal/api/v1/sites/demo\ncurl --fail https://docs.example.internal/api/v1/sites/demo/releases\n</code></pre>\n<p>站点 Host 提供静态文件、站点清单和页面 Markdown，不是管理 API 的另一个 base URL。探针 <code>/healthz</code>、<code>/readyz</code>、<code>/version</code> 是任意 Host 都可访问的例外。</p>\n<h2 id=\"按任务选端点\">按任务选端点</h2>\n<table>\n<thead>\n<tr>\n<th>任务</th>\n<th>主要入口</th>\n<th>权限</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>查看站点</td>\n<td><code>GET /api/v1/sites</code>、<code>GET /api/v1/sites/{site}</code></td>\n<td>公开</td>\n</tr>\n<tr>\n<td>登记站点</td>\n<td><code>POST /api/v1/sites</code></td>\n<td>admin</td>\n</tr>\n<tr>\n<td>上传版本</td>\n<td><code>POST /api/v1/sites/{site}/releases</code></td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td>读取发布历史</td>\n<td><code>GET /api/v1/releases</code>、<code>GET /api/v1/sites/{site}/releases</code> 与单版本端点</td>\n<td>公开</td>\n</tr>\n<tr>\n<td>激活或重处理</td>\n<td><code>POST .../releases/{id}/activate</code>、<code>POST .../releases/{id}/reindex</code></td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td>回滚</td>\n<td><code>POST /api/v1/sites/{site}/rollback</code></td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td>比较文件</td>\n<td><code>GET /api/v1/sites/{site}/releases/diff</code></td>\n<td>本站 publish / admin</td>\n</tr>\n<tr>\n<td>域名与主域名</td>\n<td><code>/api/v1/sites/{site}/domains</code> 与 <code>/domains/primary</code></td>\n<td>本站 manage / admin</td>\n</tr>\n<tr>\n<td>TLS 许可判断</td>\n<td><code>GET /api/v1/hosting/allowed</code></td>\n<td>公开，只回答许可结果</td>\n</tr>\n<tr>\n<td>token 生命周期</td>\n<td><code>/api/v1/tokens</code>、<code>POST /api/v1/tokens/{id}/revoke</code></td>\n<td>admin</td>\n</tr>\n<tr>\n<td>搜索与统计</td>\n<td><code>GET /api/v1/search</code>、<code>GET /api/v1/search/stats</code></td>\n<td>公开</td>\n</tr>\n<tr>\n<td>读取页面 Markdown</td>\n<td><code>GET /api/v1/sites/{site}/pages/{path}</code></td>\n<td>公开</td>\n</tr>\n<tr>\n<td>读取主题</td>\n<td><code>/themes.css</code>、<code>/themes/{preset}/fonts/{file}</code>、<code>GET /api/v1/themes</code></td>\n<td>公开</td>\n</tr>\n</tbody>\n</table>\n<p>表中的 <code>...</code> 表示同一站点 releases 路径前缀，不是可原样发送的 URL。发布上传涉及归档、等待与结果处理，通常优先使用 <a href=\"/wiki/guide-publish/\">CLI</a> 而不是自行重写上传客户端。</p>\n<h2 id=\"认证不等于内容私有化\">认证不等于内容私有化</h2>\n<p>写接口使用 Bearer token。admin、站点 publish 与站点 manage 的操作范围不同；拥有某站发布权限不代表能管理其域名，也不代表能操作其他站点。当前文档读取公开，不应让 Agent 索取发布 token 才能搜索文档。</p>\n<p>不要将 token 放进 URL、示例产物或错误日志。token create 的新 secret 仅创建时返回一次，调用方应直接交给安全存储。完整权限关系见 <a href=\"/wiki/design-auth/\">鉴权与 token scope</a>。</p>\n<h2 id=\"处理结果与错误\">处理结果与错误</h2>\n<p>release 的保留状态与处理状态是两个维度。重处理返回 202 表示已接收，不是整链已完成；回滚有独立激活历史栈语义，不能用“激活任意旧版本”代替。内容晋升边界见 <a href=\"/wiki/design-pipeline/#promotion\">发布流水线</a>。</p>\n<p><code>/api/</code> 错误使用 RFC 9457 <code>application/problem+json</code>，客户端应按稳定 <code>code</code> 分支，并保留 <code>request_id</code> 供排查，不要依赖面向人的消息文本。常见情况包括：</p>\n<table>\n<thead>\n<tr>\n<th>情况</th>\n<th>处理方向</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>400 <code>validation_failed</code></td>\n<td>修正字段、语法或范围，不原样重试</td>\n</tr>\n<tr>\n<td>401 / 403</td>\n<td>检查认证及 scope，不打印凭据</td>\n</tr>\n<tr>\n<td>404</td>\n<td>检查站点、版本和页面归属</td>\n</tr>\n<tr>\n<td>409</td>\n<td>根据具体 code 处理状态冲突，例如无可回滚历史</td>\n</tr>\n<tr>\n<td>503 <code>search_unavailable</code></td>\n<td>搜索暂不可用，目录与静态读取可独立使用</td>\n</tr>\n</tbody>\n</table>\n<p>时间使用 RFC 3339 UTC，资源 ID 使用 UUIDv7。分页上限、请求体格式和各操作的完整错误集合以 API 分区为准。</p>\n<h2 id=\"契约覆盖范围\">契约覆盖范围</h2>\n<p>MCP 是门户 <code>/mcp</code> 上的独立协议入口，不由此 REST 契约描述。静态站点、站点/分区 <code>llms.txt</code> 与页面 <code>.md</code> 也不是一组需要添加 <code>/api/v1</code> 前缀的 REST 资源。门户总目录为 <code>/llms.txt</code>；需要工具调用时参见 <a href=\"/wiki/guide-mcp/\">MCP</a>。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>api/openapi.yaml</code>：端点、模型、认证、错误与公共描述的唯一来源。</li>\n<li><code>.trellis/spec/backend/api-guidelines.md</code>、<code>auth-guidelines.md</code>、<code>error-handling.md</code>：Host、scope 与 problem 合同。</li>\n<li><code>.trellis/spec/backend/release-guidelines.md</code>、<code>agent-guidelines.md</code>：异步处理、回滚与协议边界。</li>\n<li><code>internal/httpapi/</code>、<code>internal/auth/</code>：HTTP 与认证实现。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "REST API 概览",
     "anchor": "rest-api-概览"
    },
    {
     "level": 2,
     "title": "地址与 Host",
     "anchor": "地址与-host"
    },
    {
     "level": 2,
     "title": "按任务选端点",
     "anchor": "按任务选端点"
    },
    {
     "level": 2,
     "title": "认证不等于内容私有化",
     "anchor": "认证不等于内容私有化"
    },
    {
     "level": 2,
     "title": "处理结果与错误",
     "anchor": "处理结果与错误"
    },
    {
     "level": 2,
     "title": "契约覆盖范围",
     "anchor": "契约覆盖范围"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    }
   ],
   "links": [
    {
     "title": "鉴权与 token scope",
     "url": "/wiki/design-auth/"
    },
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    }
   ],
   "broken": []
  },
  {
   "source": "guide-search.md",
   "path": "/wiki/guide-search/",
   "title": "搜索",
   "type": "workflow",
   "summary": "聚合搜索面向所有已公开成功处理的文档，可跨讲解站、组件目录和 API 文档发现内容。搜索摘要用于定位，页面 Markdown 才是阅读正文的入口。",
   "body_html": "<h1 id=\"搜索\">搜索</h1>\n<p>聚合搜索面向所有已公开成功处理的文档，可跨讲解站、组件目录和 API 文档发现内容。搜索摘要用于定位，页面 Markdown 才是阅读正文的入口。</p>\n<h2 id=\"从问题到页面\">从问题到页面</h2>\n<ol>\n<li>在门户搜索框输入要找的概念或组件名。</li>\n<li>先限定相关站点，再按分区类型或文档种类缩小范围。</li>\n<li>查看标题、层级与摘要，确认结果所属站点和分区。</li>\n<li>打开页面，或让 Agent 使用结果的 <code>markdown_url</code> 读取完整正文。</li>\n</ol>\n<table>\n<thead>\n<tr>\n<th>分区类型 <code>type</code></th>\n<th>典型内容</th>\n<th>文档种类 <code>kind</code></th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>starlight</code></td>\n<td>开发讲解与使用文档</td>\n<td><code>page</code>、<code>heading</code></td>\n</tr>\n<tr>\n<td><code>storybook</code></td>\n<td>组件说明与文档页</td>\n<td><code>component</code></td>\n</tr>\n<tr>\n<td><code>openapi</code></td>\n<td>接口操作</td>\n<td><code>operation</code></td>\n</tr>\n<tr>\n<td><code>html</code></td>\n<td>普通静态页面</td>\n<td><code>page</code>、<code>heading</code></td>\n</tr>\n<tr>\n<td><code>markdown</code></td>\n<td>直接发布的 Markdown 目录</td>\n<td><code>page</code>、<code>heading</code></td>\n</tr>\n</tbody>\n</table>\n<p><code>type</code> 是分区的处理方式，<code>kind</code> 是命中的内容粒度；它们不是同一组枚举。标题段命中会指向所属页面的 Markdown，不需要逐段下载。</p>\n<h2 id=\"查询语法\">查询语法</h2>\n<p>查询框和 API 的 <code>q</code> 使用同一套语法。普通词按关键词检索，下面的写法可以混在同一个查询里：</p>\n<table>\n<thead>\n<tr>\n<th>写法</th>\n<th>作用</th>\n<th>示例</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>site:&lt;站点名&gt;</code></td>\n<td>只搜某个站点</td>\n<td><code>site:ui-kit Button</code></td>\n</tr>\n<tr>\n<td><code>tag:&lt;标签&gt;</code></td>\n<td>只搜带该项目标签的站点</td>\n<td><code>tag:lifeops 发布</code></td>\n</tr>\n<tr>\n<td><code>type:&lt;分区类型&gt;</code></td>\n<td>只搜某类分区，取值见上表</td>\n<td><code>type:openapi token</code></td>\n</tr>\n<tr>\n<td><code>kind:&lt;文档种类&gt;</code></td>\n<td>只要某种粒度的命中</td>\n<td><code>kind:component 输入框</code></td>\n</tr>\n<tr>\n<td><code>section:&lt;分区前缀&gt;</code></td>\n<td>只搜路径以此开头的分区</td>\n<td><code>section:/storybook/ 搜索</code></td>\n</tr>\n<tr>\n<td><code>&quot;短语&quot;</code></td>\n<td>词语按原顺序相邻出现</td>\n<td><code>&quot;release guide&quot;</code></td>\n</tr>\n<tr>\n<td><code>-词</code></td>\n<td>排除包含该词的命中</td>\n<td><code>恢复 -备份</code></td>\n</tr>\n<tr>\n<td><code>in:title</code></td>\n<td>只在标题和层级里匹配</td>\n<td><code>in:title 备份</code></td>\n</tr>\n</tbody>\n</table>\n<p>几条容易踩的规则：</p>\n<ul>\n<li><strong>同字段取或，不同字段取交集</strong>：<code>site:a site:b Button</code> 搜两个站点；再加 <code>type:storybook</code> 就只看这两个站点的组件目录。</li>\n<li><strong><code>section</code> 指分区，不是页面目录</strong>：分区是发布时声明的 <code>/</code>、<code>/storybook/</code>、<code>/api-docs/</code> 这类路径。<code>section:/design/</code> 不会匹配根分区里 <code>/design/</code> 下的页面，只会得到空结果；这类页面用关键词或 <code>in:title</code> 缩小。q 里的 <code>section:</code> 按前缀匹配（<code>section:/story</code> 也能命中 <code>/storybook/</code>），显式 <code>section</code> 参数则必须写完整分区路径。</li>\n<li><strong>前缀大小写不敏感，值保持原样</strong>：<code>SITE:ui-kit</code> 与 <code>site:ui-kit</code> 相同。值里有空格时用双引号包住，例如 <code>section:&quot;/my guide/&quot;</code>，引号内可用 <code>\\&quot;</code> 转义。</li>\n<li><strong>不认识的前缀照常当关键词</strong>：<code>foo:bar</code>、<code>https://example.com/x</code> 都按普通文本检索，不会报错。</li>\n<li><strong>写错的范围不会退化成全站搜索</strong>：缺值（<code>site:</code>）、未闭合引号、不支持的取值（<code>type:pdf</code>）返回 400 并指出字段；q 里的筛选与同名显式参数互相冲突时（q 写 <code>site:a</code>、参数给 <code>site=b</code>）结果为空，而不是忽略其中一个。</li>\n</ul>\n<h2 id=\"匹配策略与按页分组\">匹配策略与按页分组</h2>\n<p><code>match</code> 决定多个关键词都找不全时怎么办：</p>\n<table>\n<thead>\n<tr>\n<th>取值</th>\n<th>行为</th>\n<th>适合</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>last</code>（默认）</td>\n<td>优先全部命中，不够时从最后一个词开始逐个放宽</td>\n<td>一般查询</td>\n</tr>\n<tr>\n<td><code>all</code></td>\n<td>每个词都必须出现</td>\n<td>精确核对一组术语</td>\n</tr>\n<tr>\n<td><code>frequency</code></td>\n<td>先放宽最常见的词，保留少见词</td>\n<td>查询里混有“的”“如何”这类高频词</td>\n</tr>\n</tbody>\n</table>\n<p><code>group=page</code> 在检索时按页面去重：同一页的多个标题段只占一条结果，分页和计数都按页面算。想快速找到“哪几页讲了这件事”时打开它；想定位到页内具体段落时保持默认的 <code>none</code>。</p>\n<h2 id=\"语义与混合模式\">语义与混合模式</h2>\n<p>实例配置了 embedding 服务时，可以按意思而不只按字面检索：</p>\n<table>\n<thead>\n<tr>\n<th><code>mode</code></th>\n<th>行为</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>keyword</code>（默认）</td>\n<td>只做关键词检索</td>\n</tr>\n<tr>\n<td><code>semantic</code></td>\n<td>只按语义相似度排序</td>\n</tr>\n<tr>\n<td><code>hybrid</code></td>\n<td>关键词与语义混合，<code>ratio</code> 为语义权重，0–1，默认 0.5</td>\n</tr>\n</tbody>\n</table>\n<p><code>ratio</code> 只在 <code>hybrid</code> 下有效；显式给 0 等于纯关键词排序，给 1 等于纯语义排序。</p>\n<p>语义检索不可用时，sitehub 不报错，而是在同一个成功快照内改用关键词完成整个查询（含分面），并在响应里说明：<code>mode_used</code> 是实际使用的模式，<code>degraded_reason</code> 是原因。</p>\n<table>\n<thead>\n<tr>\n<th><code>degraded_reason</code></th>\n<th>含义</th>\n<th>怎么办</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>embedder_not_configured</code></td>\n<td>实例没有配置 embedding</td>\n<td>用关键词即可；需要语义检索时联系部署负责人</td>\n</tr>\n<tr>\n<td><code>embedder_unavailable</code></td>\n<td>embedding 服务暂时不可用，或实例的语义查询并发/额度已满</td>\n<td>结果仍可用；稍后重试语义模式</td>\n</tr>\n<tr>\n<td><code>vectors_incomplete</code></td>\n<td>所选范围有内容还没生成完整向量</td>\n<td>结果按关键词排序；运维可查看 <code>/api/v1/search/stats</code> 的覆盖情况</td>\n</tr>\n<tr>\n<td><code>embedding_timeout</code></td>\n<td>查询向量生成超时</td>\n<td>稍后重试，或改用关键词</td>\n</tr>\n</tbody>\n</table>\n<p>不传 <code>mode</code> 的普通关键词请求不会带这两个字段。读结果时以 <code>mode_used</code> 为准，不要假定请求的模式就是实际排序方式。</p>\n<h3 id=\"相关文档\">相关文档</h3>\n<p>已经找到一页、想看“还有哪些页讲类似的事”时，用相关文档：<code>GET /api/v1/sites/{site}/related?path=&lt;页面路径&gt;</code>，CLI 为 <code>sitehub related &lt;site&gt; &lt;path&gt;</code>，MCP 为 <code>related_docs</code>。</p>\n<ul>\n<li><code>path</code> 是搜索命中里的页面路径（如 <code>/guide/publish/</code>），不是完整 URL。</li>\n<li>候选默认来自同一站点；用 <code>site</code>、<code>tag</code>、<code>type</code>、<code>kind</code>、<code>section</code> 可以扩到其它公开范围。</li>\n<li>结果不包含源页面本身。语义不可用时按源页面的标题与层级做关键词检索，同样通过 <code>mode_used</code> / <code>degraded_reason</code> 报告。</li>\n</ul>\n<h2 id=\"使用公开搜索-api\">使用公开搜索 API</h2>\n<pre><code class=\"language-bash\">curl --get https://docs.example.internal/api/v1/search \\\n  --data-urlencode 'q=tag:lifeops &quot;release guide&quot; -draft in:title' \\\n  --data-urlencode 'type=starlight' \\\n  --data-urlencode 'match=all' \\\n  --data-urlencode 'group=page' \\\n  --data-urlencode 'limit=20'\n</code></pre>\n<table>\n<thead>\n<tr>\n<th>参数</th>\n<th>说明</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>q</code></td>\n<td>必填查询，最长 512 字符，可含上文的结构化语法</td>\n</tr>\n<tr>\n<td><code>site</code>、<code>tag</code></td>\n<td>可重复；分别按站点名和项目标签限定范围</td>\n</tr>\n<tr>\n<td><code>type</code></td>\n<td>可重复：<code>starlight</code>、<code>storybook</code>、<code>openapi</code>、<code>html</code>、<code>markdown</code></td>\n</tr>\n<tr>\n<td><code>kind</code></td>\n<td>可重复：<code>page</code>、<code>heading</code>、<code>component</code>、<code>operation</code></td>\n</tr>\n<tr>\n<td><code>section</code></td>\n<td>单个完整分区路径，例如 <code>/storybook/</code></td>\n</tr>\n<tr>\n<td><code>match</code></td>\n<td><code>all</code>、<code>last</code>、<code>frequency</code>；默认 <code>last</code></td>\n</tr>\n<tr>\n<td><code>group</code></td>\n<td><code>none</code> 或 <code>page</code>；默认 <code>none</code></td>\n</tr>\n<tr>\n<td><code>mode</code></td>\n<td><code>keyword</code>、<code>hybrid</code>、<code>semantic</code>；默认 <code>keyword</code></td>\n</tr>\n<tr>\n<td><code>ratio</code></td>\n<td>仅 <code>hybrid</code>，0–1，默认 0.5</td>\n</tr>\n<tr>\n<td><code>limit</code></td>\n<td>1–100，默认 20</td>\n</tr>\n<tr>\n<td><code>offset</code></td>\n<td>0–1000，默认 0</td>\n</tr>\n</tbody>\n</table>\n<p>响应包含 <code>hits</code>、<code>estimated_total</code>、分页参数与 <code>facets</code>。每条结果有稳定逻辑 ID、站点与分区信息、<code>release_id</code>、页面 URL、标题层级、摘要和 <code>markdown_url</code>。<code>estimated_total</code> 是估计命中数；<code>GET /api/v1/search/stats</code> 提供成功内容的精确文档统计，不是当前查询的精确命中总数。</p>\n<p>分面按“析取”计算：每个分面的计数受其它字段筛选影响，但不受自身字段影响，所以选中一个站点后仍能看到其它站点各有多少命中。搜索与分面基于同一个成功内容快照，不能因为上传了一个新 release 就假定新内容已经出现。</p>\n<h2 id=\"没结果与服务不可用\">没结果与服务不可用</h2>\n<ul>\n<li><strong>200 且空命中</strong>：先检查范围、类型、站点是否已有成功内容；未知标签可合法得到空结果。<code>section:</code> 写成了页面目录也会得到空结果，见上文。</li>\n<li><strong>400 <code>validation_failed</code></strong>：响应的 <code>errors[].field</code> 指出哪一项不合法；按提示修正查询、枚举或分页，不要通过删除所有范围来掩盖错误。</li>\n<li><strong>503 <code>search_unavailable</code></strong>：检索服务暂不可用，不等于静态站点不可访问。可先读站点 <code>/llms.txt</code> 与单页 Markdown。语义 provider 故障不会走到这里，而是降级为关键词。</li>\n<li><strong>新内容暂未出现</strong>：检查 release 的处理状态；失败或处理中会继续使用成功来源，原理见 <a href=\"/wiki/design-search/\">搜索与索引代次</a>。</li>\n</ul>\n<p>MCP 可用时使用 <code>search_docs</code> 后接 <code>read_page</code>，避免把摘要当成完整答案。未启用搜索的实例没有 <code>search_docs</code>，但内容目录与读取工具仍可使用。命令行用法见 <a href=\"/wiki/guide-cli/#%E6%9F%A5%E8%AF%A2%E6%96%87%E6%A1%A3\">CLI</a>，交给 Agent 的提示词见 <a href=\"/wiki/guide-agents/#%E5%A4%8D%E5%88%B6%E7%BB%99-agent\">For Agents</a>。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>api/openapi.yaml</code>：SearchDocuments、SearchResults、SearchHit、SearchStats、RelatedDocuments 契约与 <code>mode_used</code> / <code>degraded_reason</code> 枚举。</li>\n<li><code>.trellis/spec/backend/search-guidelines.md</code>、<code>agent-guidelines.md</code>：成功快照、结构化语法、筛选、分面、语义降级与 MCP 参数。</li>\n<li><code>README.md</code> 的“结构化搜索与项目范围”“可选混合语义搜索与相关文档”；<code>internal/search/</code>、<code>internal/agent/search.go</code>：当前实现。</li>\n<li>语法表中的行为（前缀匹配、冲突为空、400 字段）已在测试实例上逐条实测。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "搜索",
     "anchor": "搜索"
    },
    {
     "level": 2,
     "title": "从问题到页面",
     "anchor": "从问题到页面"
    },
    {
     "level": 2,
     "title": "查询语法",
     "anchor": "查询语法"
    },
    {
     "level": 2,
     "title": "匹配策略与按页分组",
     "anchor": "匹配策略与按页分组"
    },
    {
     "level": 2,
     "title": "语义与混合模式",
     "anchor": "语义与混合模式"
    },
    {
     "level": 3,
     "title": "相关文档",
     "anchor": "相关文档"
    },
    {
     "level": 2,
     "title": "使用公开搜索 API",
     "anchor": "使用公开搜索-api"
    },
    {
     "level": 2,
     "title": "没结果与服务不可用",
     "anchor": "没结果与服务不可用"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "links": [
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    }
   ],
   "broken": []
  },
  {
   "source": "home.md",
   "path": "/wiki/home/",
   "title": "sitehub 开发文档",
   "type": "index",
   "summary": "sitehub 是自托管的静态文档发布与聚合入口：把多个项目的讲解站、Storybook 和 API 文档统一托管，并给人和 Agent 提供可检索、可逐页读取的内容。",
   "body_html": "<h1 id=\"sitehub-开发文档\">sitehub 开发文档</h1>\n<p>sitehub 是自托管的静态文档发布与聚合入口：把多个项目的讲解站、Storybook 和 API 文档统一托管，并给人和 Agent 提供可检索、可逐页读取的内容。</p>\n<h2 id=\"四个分区\">四个分区</h2>\n<p>从 <a href=\"/wiki/design-overview/\">sitehub 是什么</a> 理解架构，或按 <a href=\"/wiki/guide-publish/\">发布指南</a> 走通一个站点的发布。当前分区解释设计、行为边界和日常操作。</p>\n<p>打开 Storybook，查看 <code>@sitehub/ui</code> 的组件、交互与故事。视觉约定从 <span class=\"md-broken\" data-reason=\"missing\" data-target=\"design-system.md\">设计规范</span> 进入。</p>\n<p>打开 API 参考，按 OpenAPI 契约查请求、响应和错误；先找入口可读 <a href=\"/wiki/guide-rest/\">REST API 概览</a>。</p>\n<p>从 <span class=\"md-broken\" data-reason=\"missing\" data-target=\"design-prototypes.md\">已评审原型</span> 对照门户初版与搜索改版的设计快照。原型是设计依据，不是当前产品功能清单。</p>\n<h2 id=\"从你的任务开始\">从你的任务开始</h2>\n<table>\n<thead>\n<tr>\n<th>你想做什么</th>\n<th>阅读入口</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>发布讲解、组件和接口文档</td>\n<td><a href=\"/wiki/guide-publish/\">发布一个站点</a></td>\n</tr>\n<tr>\n<td>找到跨站文档或组件</td>\n<td><a href=\"/wiki/guide-search/\">搜索</a></td>\n</tr>\n<tr>\n<td>给 Claude、Codex 或 Cursor 配 MCP</td>\n<td><a href=\"/wiki/guide-mcp/\">MCP</a></td>\n</tr>\n<tr>\n<td>使用查询、发布和管理命令</td>\n<td><a href=\"/wiki/guide-cli/\">CLI</a></td>\n</tr>\n<tr>\n<td>让 Agent 按需读文档</td>\n<td><a href=\"/wiki/guide-agents/\">For Agents</a></td>\n</tr>\n<tr>\n<td>区分已交付功能与后续计划</td>\n<td><a href=\"/wiki/roadmap/\">路线图</a></td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"给-agent\">给 Agent</h2>\n<p>发现入口是门户的 <code>/llms.txt</code>，HTTP MCP 地址写作 <code>&lt;门户&gt;/mcp</code>；它们属于门户，而不是本站同名路径的另一种解释。本站 <code>/llms.txt</code> 是站点目录，跟随其中链接读取分区和单页 Markdown 即可。详细顺序见 <a href=\"/wiki/guide-agents/\">For Agents</a>，只读不需要发布凭据。</p>\n<p>sitehub 接收构建产物，不执行用户仓库的构建。本站也是发布到 sitehub 的一个普通多分区站点；门户应用则随服务二进制内嵌，两者不要混淆。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>README.md</code>：产品定位、Host 分流、发布和 Agent 入口。</li>\n<li><code>.trellis/tasks/10-17-sitehub-dev-site/design.md</code>、<code>prd.md</code>：本站四分区与页面范围。</li>\n<li><code>.trellis/spec/backend/agent-guidelines.md</code>、<code>hosting-guidelines.md</code>：门户与站点边界。</li>\n<li><code>sitehub.yaml</code>：本站发布分区配置。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "sitehub 开发文档",
     "anchor": "sitehub-开发文档"
    },
    {
     "level": 2,
     "title": "四个分区",
     "anchor": "四个分区"
    },
    {
     "level": 2,
     "title": "从你的任务开始",
     "anchor": "从你的任务开始"
    },
    {
     "level": 2,
     "title": "给 Agent",
     "anchor": "给-agent"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [],
   "links": [
    {
     "title": "sitehub 是什么",
     "url": "/wiki/design-overview/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    }
   ],
   "broken": [
    {
     "target": "design-system.md",
     "reason": "missing",
     "suggestions": [],
     "wiki": false
    },
    {
     "target": "design-prototypes.md",
     "reason": "missing",
     "suggestions": [],
     "wiki": false
    }
   ]
  },
  {
   "source": "roadmap.md",
   "path": "/wiki/roadmap/",
   "title": "路线图",
   "type": "overview",
   "summary": "本页以当前代码与规范为准，不把历史设计稿中的“以后”直接当作产品现状，也不把文档或运行态尚待验收误写成后端功能未实现。任务 slug 用于在仓库 .trellis/tasks/…",
   "body_html": "<h1 id=\"路线图\">路线图</h1>\n<p>本页以当前代码与规范为准，不把历史设计稿中的“以后”直接当作产品现状，也不把文档或运行态尚待验收误写成后端功能未实现。任务 slug 用于在仓库 <code>.trellis/tasks/</code> 下定位来源，不是对外发布日期承诺。</p>\n<h2 id=\"已交付不要再列为未实现\">已交付：不要再列为未实现</h2>\n<table>\n<thead>\n<tr>\n<th>能力</th>\n<th>当前状态</th>\n<th>来源任务</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>tag 搜索范围、MCP 多选、结构化查询、匹配策略与按页面分组</td>\n<td>PR #25 已合并，REST/MCP 合同与代码已有实现</td>\n<td><code>10-17-docs-search-scoping</code> R1–R3</td>\n</tr>\n<tr>\n<td><code>sites</code>、<code>search</code>、<code>read</code>、<code>overview</code></td>\n<td>已交付只读 CLI，含项目配置默认范围与 JSON 输出</td>\n<td><code>10-17-docs-search-scoping</code> R4</td>\n</tr>\n<tr>\n<td><code>sitehub mcp</code>、<code>sitehub setup</code> 与源码检出安装 CLI</td>\n<td>已交付；setup 的 skill 模式只打印命令，不执行安装</td>\n<td><code>10-17-docs-search-scoping</code> R8–R9</td>\n</tr>\n<tr>\n<td>根页面 canonical Markdown 地址、域名校验的安全原因提示</td>\n<td>PR #29 已合并；根页面新链接使用 <code>/index.html.md</code></td>\n<td>来源 <code>10-17-docs-search-scoping</code> 验收观察；<code>10-17-review-debt</code> 队列已注明关闭</td>\n</tr>\n<tr>\n<td>空正文页面引发搜索 503 的修正</td>\n<td>PR #30 已合并，不再作为未实现能力</td>\n<td><code>10-17-review-debt</code>，队列“已知变化”</td>\n</tr>\n<tr>\n<td>根 llms 分层</td>\n<td>PR #42 v4 已交付：生成站点目录最多 8 KiB，只列简介、设计入口与分区链接；根分区清单独立，<code>section_overview(&quot;/&quot;)</code> 不再等于站点目录</td>\n<td><code>10-17-docs-search-scoping</code> R7；当前 <code>content-guidelines.md</code></td>\n</tr>\n<tr>\n<td>setup 配置写入安全</td>\n<td>已交付：保留已有权限与配置数字精度，写入前比较快照，发现变化拒绝覆盖；仍须先退出宿主，不承诺跨宿主原子 CAS</td>\n<td><code>10-18-setup-json-write-safety</code>；当前 <code>cli-guidelines.md</code></td>\n</tr>\n<tr>\n<td><code>markdown</code> 分区的数据与读取链路</td>\n<td>已交付解析、链接改写、目录/TOC/反链、诊断、Markdown 读取和搜索输入；完整 HTML 外壳尚未交付</td>\n<td><code>10-17-markdown-sections</code>；当前 <code>content-guidelines.md</code></td>\n</tr>\n<tr>\n<td>命名预览通道</td>\n<td>已交付独立 alias、TTL、预览发布与 list/delete；持有链接即可公开读取，不进入正式激活历史或聚合搜索，不自动接入 PR 发布</td>\n<td><code>10-17-preview-channel</code>；当前 <code>release-guidelines.md</code></td>\n</tr>\n<tr>\n<td>在线备份与离线恢复</td>\n<td>已交付仅 admin 的在线一致快照下载和离线 restore；测试实例已完成一次冷恢复演练（停机切换、迁移与搜索索引回填，恢复前后站点状态一致）</td>\n<td><code>10-17-backup-restore</code>；当前 <code>backup-guidelines.md</code></td>\n</tr>\n<tr>\n<td>可选混合语义搜索与相关文档</td>\n<td>PR #38 已合并：`mode=keyword\\</td>\n<td>hybrid\\</td>\n</tr>\n<tr>\n<td>搜索语法、CLI 查询与 Agent 提示词文档</td>\n<td>本站 <a href=\"/wiki/guide-search/\">搜索</a>、<a href=\"/wiki/guide-cli/#%E6%9F%A5%E8%AF%A2%E6%96%87%E6%A1%A3\">CLI</a>、<a href=\"/wiki/guide-agents/#%E5%A4%8D%E5%88%B6%E7%BB%99-agent\">For Agents</a> 已补写</td>\n<td><code>10-17-sitehub-dev-site</code> R7</td>\n</tr>\n<tr>\n<td>门户项目范围、新搜索交互、For Agents 区块</td>\n<td>已接入门户：范围条与范围方案、框内语法标签、斜杠命令、语法帮助卡、匹配与按页面合并选项、项目分面、混合模式开关；站点页「复制给 Agent」。按页面合并目前在返回结果内折叠，不用服务端 <code>group=page</code>；项目与站点范围按服务端语义取交集</td>\n<td><code>10-17-docs-search-scoping</code> R5 / R5b；组件来源 <code>10-17-search-ui-components</code></td>\n</tr>\n<tr>\n<td>本站首次发布</td>\n<td>已发布到测试实例，四个分区、清单与搜索已验收；之后随 main 合并自动发布</td>\n<td><code>10-17-sitehub-dev-site</code> R6</td>\n</tr>\n<tr>\n<td>发布、差异、回滚、域名绑定与主域名、五类适配器和公开读取</td>\n<td>当前基础能力；<code>markdown</code> 的已交付范围不包含完整 HTML 外壳</td>\n<td><code>10-16-publish-observability</code>、<code>10-16-site-domains</code> 与当前后端规范</td>\n</tr>\n</tbody>\n</table>\n<p>使用入口见 <a href=\"/wiki/guide-search/\">搜索</a>、<a href=\"/wiki/guide-cli/\">CLI</a> 和 <a href=\"/wiki/guide-mcp/\">MCP</a>。这里只记录已交付边界。</p>\n<h2 id=\"后续接线文档与运行态\">后续接线、文档与运行态</h2>\n<table>\n<thead>\n<tr>\n<th>工作</th>\n<th>状态与边界</th>\n<th>来源任务</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>全局共享 skill</td>\n<td>Claude 负责的独立编写与发布；setup 打印命令不代表已发布</td>\n<td><code>10-17-docs-search-scoping</code> R6</td>\n</tr>\n<tr>\n<td>语义搜索效果评估</td>\n<td>测试实例开启后对比中英文查询的关键词与 hybrid 排序；索引与向量不备份，数据目录丢失时从已发布文档重建</td>\n<td><code>10-17-docs-semantic-search</code> R5</td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"未实现有独立任务的产品能力\">未实现：有独立任务的产品能力</h2>\n<table>\n<thead>\n<tr>\n<th>能力</th>\n<th>当前边界</th>\n<th>对应任务 slug</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Markdown 分区完整 HTML 外壳</td>\n<td>尚未交付；现有成功生成 Markdown、目录模型与搜索输入不代表 HTML 页面可浏览，主题/CSP/字体 CORS 与高亮仍待批准视觉后实现</td>\n<td><code>10-17-markdown-sections</code></td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"未实现仍在早期规划中的方向\">未实现：仍在早期规划中的方向</h2>\n<table>\n<thead>\n<tr>\n<th>方向</th>\n<th>当前约束</th>\n<th>来源任务 slug</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Git 同步</td>\n<td>未实现；sitehub 当前只接收构建好的产物，不执行仓库代码</td>\n<td><code>10-13-sitehub-mvp</code>（已归档，阶段 2；尚无独立交付任务）</td>\n</tr>\n<tr>\n<td>增量上传</td>\n<td>未实现；当前 CLI 采用整包流式上传，摘要 unchanged 不等于增量传输</td>\n<td><code>10-13-sitehub-mvp</code>（已归档 design 的后续协议；尚无独立交付任务）</td>\n</tr>\n<tr>\n<td>SSO 与站点可见性</td>\n<td>未实现；当前读取公开，写 token scope 不构成私有文档权限系统</td>\n<td><code>10-13-sitehub-mvp</code>（已归档，团队阶段；尚无独立交付任务）</td>\n</tr>\n</tbody>\n</table>\n<p>不会为没有独立任务的方向编造任务名或已确定的交付日期。已交付的备份恢复边界与运行态验收限制另见 <a href=\"/wiki/design-operations/\">部署形态与运维</a>。</p>\n<h2 id=\"依据\">依据</h2>\n<ul>\n<li><code>.trellis/tasks/10-17-post-mvp-queue/research/completion.md</code>：早期队列的交付记录；当前能力以已合入代码与后端 spec 为准，不把旧 PRD 的待办状态直接当现状。</li>\n<li><code>.trellis/tasks/10-17-docs-search-scoping/prd.md</code>、<code>research/completion.md</code>：原始需求与文档分工；setup L1 和根 llms 后续已有独立交付。</li>\n<li><code>.trellis/tasks/10-17-sitehub-dev-site/prd.md</code>：本站 R6 / R7 分工。</li>\n<li><code>.trellis/tasks/10-17-docs-semantic-search/</code>、<code>10-17-markdown-sections/</code>、<code>10-17-preview-channel/</code>、<code>10-17-backup-restore/</code>、<code>10-18-setup-json-write-safety/</code>：对应任务的范围与限制；历史记录中的“未合并”不替代当前规范。</li>\n<li><code>.trellis/tasks/archive/2026-10/10-13-sitehub-mvp/prd.md</code>、<code>design.md</code>：Git、增量上传与团队阶段的早期规划。</li>\n<li><code>.trellis/spec/backend/cli-guidelines.md</code>、<code>search-guidelines.md</code>、<code>agent-guidelines.md</code>、<code>content-guidelines.md</code>、<code>release-guidelines.md</code>、<code>backup-guidelines.md</code>：已实现能力的当前合同。</li>\n</ul>",
   "toc": [
    {
     "level": 1,
     "title": "路线图",
     "anchor": "路线图"
    },
    {
     "level": 2,
     "title": "已交付：不要再列为未实现",
     "anchor": "已交付不要再列为未实现"
    },
    {
     "level": 2,
     "title": "后续接线、文档与运行态",
     "anchor": "后续接线文档与运行态"
    },
    {
     "level": 2,
     "title": "未实现：有独立任务的产品能力",
     "anchor": "未实现有独立任务的产品能力"
    },
    {
     "level": 2,
     "title": "未实现：仍在早期规划中的方向",
     "anchor": "未实现仍在早期规划中的方向"
    },
    {
     "level": 2,
     "title": "依据",
     "anchor": "依据"
    }
   ],
   "backlinks": [
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    }
   ],
   "links": [
    {
     "title": "部署形态与运维",
     "url": "/wiki/design-operations/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    }
   ],
   "broken": []
  },
  {
   "source": "modules/content-pipeline.md",
   "path": "/wiki/modules/content-pipeline/",
   "title": "内容处理模块",
   "type": "module",
   "summary": "internal/content 把一次 release 的产物变成三样东西：可逐页读取的 Markdown、搜索文档、分区目录图。设计原因见 发布流水线，这里只写结构与调用链。",
   "body_html": "<h1 id=\"内容处理模块\">内容处理模块</h1>\n<p><code>internal/content</code> 把一次 release 的产物变成三样东西：可逐页读取的 Markdown、搜索文档、分区目录图。设计原因见 <a href=\"/wiki/design-pipeline/\">发布流水线</a>，这里只写结构与调用链。</p>\n<h2 id=\"调用链\">调用链</h2>\n<pre><code class=\"language-mermaid\">%% mock: content-flow\nflowchart LR\n  A[上传产物] --&gt; B{分区类型}\n  B --&gt;|markdown| C[adapter/markdown]\n  B --&gt;|starlight / html| D[adapter/html]\n  B --&gt;|openapi| E[adapter/openapi]\n  C --&gt; F[候选目录]\n  D --&gt; F\n  E --&gt; F\n  F --&gt; G[搜索索引代次]\n  G --&gt; H[整链成功晋升]\n</code></pre>\n<p>候选目录写完后才轮到搜索；两边都成功才公开，规则见 <a href=\"/wiki/design-pipeline/#promotion\">整链成功晋升</a>。搜索侧的代次与快照见 <a href=\"/wiki/design-search/\">design-search</a>，被检索的文档由 <a href=\"/wiki/modules/search-index/\">搜索索引模块</a> 写入。</p>\n<h2 id=\"目录与职责\">目录与职责</h2>\n<table>\n<thead>\n<tr>\n<th>路径</th>\n<th>职责</th>\n<th>主要入口</th>\n<th>读取</th>\n<th>写出</th>\n<th>预算</th>\n<th>测试</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>internal/content/generate.go</code></td>\n<td>一轮生成：选适配器、合并结果、校验目录图</td>\n<td><code>Generate(ctx, job)</code></td>\n<td>已激活产物的只读视图</td>\n<td><code>&lt;id&gt;.content.candidate.&lt;generation&gt;/</code></td>\n<td>128 MiB 生成内容、1 MiB manifest</td>\n<td><code>generate_test.go</code>、<code>processor_test.go</code></td>\n</tr>\n<tr>\n<td><code>internal/content/adapter/markdown/</code></td>\n<td>解析 front matter、双链图、改写 Markdown、TOC 与反链</td>\n<td><code>Extract(ctx, in)</code></td>\n<td>分区内全部 <code>.md</code> 与图片头</td>\n<td><code>MarkdownSections</code>、Documents、Pages</td>\n<td>8 MiB 单文本、64 MiB 全轮、10 万条边</td>\n<td><code>markdown_e2e_test.go</code></td>\n</tr>\n<tr>\n<td><code>internal/content/adapter/html/</code>、<code>starlight/</code></td>\n<td>从静态 HTML 提取正文与标题层级</td>\n<td><code>Extract(ctx, in)</code></td>\n<td><code>*.html</code></td>\n<td>Documents、Pages</td>\n<td>同上</td>\n<td><code>extract_test.go</code></td>\n</tr>\n<tr>\n<td><code>internal/content/adapter/openapi/</code></td>\n<td>按 operation 生成接口 Markdown</td>\n<td><code>Extract(ctx, in)</code></td>\n<td><code>spec</code> 指向的规范文件</td>\n<td><code>operations/&lt;id&gt;.md</code></td>\n<td>同上</td>\n<td><code>extract_test.go</code></td>\n</tr>\n</tbody>\n</table>\n<h2 id=\"markdown-适配器的输出\">markdown 适配器的输出</h2>\n<p>每个分区一份目录图，页面模型如下。外壳只读这些字段，不重新解析 Markdown：</p>\n<pre><code class=\"language-go\">type MarkdownPage struct {\n\tSource    string               `json:&quot;source&quot;`\n\tPath      string               `json:&quot;path&quot;`\n\tTitle     string               `json:&quot;title&quot;`\n\tBodyHTML  string               `json:&quot;body_html&quot;`\n\tTOC       []MarkdownHeading    `json:&quot;toc,omitempty&quot;`\n\tBacklinks []MarkdownBacklink   `json:&quot;backlinks,omitempty&quot;`\n\tChildren  []MarkdownNavigation `json:&quot;children,omitempty&quot;`\n\tDirectory bool                 `json:&quot;directory,omitempty&quot;`\n}\n</code></pre>\n<p>没有 index 的目录只有 <code>Children</code>，不产生页面正文，也不进搜索。</p>\n<h2 id=\"生成任务的状态\">生成任务的状态</h2>\n<pre><code class=\"language-mermaid\">stateDiagram-v2\n  [*] --&gt; queued\n  queued --&gt; running\n  running --&gt; succeeded\n  running --&gt;\n</code></pre>\n<h2 id=\"要改-x-去哪里\">要改 X 去哪里</h2>\n<ul>\n<li><input checked=\"\" disabled=\"\" type=\"checkbox\"> 加一种分区类型：新建 <code>internal/content/adapter/&lt;type&gt;/</code>，在 <code>generate.go</code> 注册</li>\n<li><input checked=\"\" disabled=\"\" type=\"checkbox\"> 改 Markdown 链接解析：<code>adapter/markdown/index.go</code>、<code>rewrite.go</code></li>\n<li><input disabled=\"\" type=\"checkbox\"> 人读页面外壳：尚未实现，见 <span class=\"md-broken\" data-reason=\"missing\" data-target=\"shell-rendering\">shell-rendering</span></li>\n<li><input disabled=\"\" type=\"checkbox\"> 产物目录布局：见 <span class=\"md-broken\" data-reason=\"heading\" data-target=\"design-operations#存储目录\">存储目录</span></li>\n</ul>\n<blockquote>\n<p>改动适配器输出时，同时检查 <code>generate.go</code> 的目录图校验：无 index 目录必须没有 <code>Source</code> 与 <code>BodyHTML</code>。</p>\n</blockquote>",
   "toc": [
    {
     "level": 1,
     "title": "内容处理模块",
     "anchor": "内容处理模块"
    },
    {
     "level": 2,
     "title": "调用链",
     "anchor": "调用链"
    },
    {
     "level": 2,
     "title": "目录与职责",
     "anchor": "目录与职责"
    },
    {
     "level": 2,
     "title": "markdown 适配器的输出",
     "anchor": "markdown-适配器的输出"
    },
    {
     "level": 2,
     "title": "生成任务的状态",
     "anchor": "生成任务的状态"
    },
    {
     "level": 2,
     "title": "要改 X 去哪里",
     "anchor": "要改-x-去哪里"
    }
   ],
   "backlinks": [
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    }
   ],
   "links": [
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    }
   ],
   "broken": [
    {
     "target": "shell-rendering",
     "reason": "missing",
     "suggestions": [],
     "wiki": true
    },
    {
     "target": "design-operations#存储目录",
     "reason": "heading",
     "suggestions": [],
     "wiki": true
    }
   ]
  },
  {
   "source": "modules/search-index.md",
   "path": "/wiki/modules/search-index/",
   "title": "搜索索引模块",
   "type": "module",
   "summary": "internal/search 读取 内容处理模块 写出的候选文档，建立新的索引代次；查询经 REST API 转发到 Meilisearch，浏览器与 MCP 共用同一套语义…",
   "body_html": "<h1 id=\"搜索索引模块\">搜索索引模块</h1>\n<p><code>internal/search</code> 读取 <a href=\"/wiki/modules/content-pipeline/\">内容处理模块</a> 写出的候选文档，建立新的索引代次；查询经 REST API 转发到 Meilisearch，浏览器与 MCP 共用同一套语义。用户视角的查询语法见 <a href=\"/wiki/guide-search/\">搜索指南</a>。</p>\n<h2 id=\"一次查询\">一次查询</h2>\n<pre><code class=\"language-mermaid\">%% mock: search-seq\nsequenceDiagram\n  participant C as 浏览器 / MCP\n  participant A as sitehub API\n  participant M as Meilisearch\n  C-&gt;&gt;A: GET /api/v1/search?q=…\n  A-&gt;&gt;A: 捕获一次成功快照\n  A-&gt;&gt;M: multi-search（分面 + 高亮分隔符）\n  M--&gt;&gt;A: hits、facetDistribution\n  A--&gt;&gt;C: 转义后的片段与 &lt;mark&gt;\n</code></pre>\n<p>快照规则见 <a href=\"/wiki/design-search/#%E6%9F%A5%E8%AF%A2%E6%8D%95%E8%8E%B7%E4%B8%80%E6%AC%A1%E6%88%90%E5%8A%9F%E5%BF%AB%E7%85%A7\">查询捕获一次成功快照</a>；写入顺序见 <a href=\"/wiki/design-search/#%E7%B4%A2%E5%BC%95%E5%86%99%E5%85%A5%E6%97%B6%E5%BA%8F\">design-search#索引写入时序</a>。</p>\n<h2 id=\"文件\">文件</h2>\n<table>\n<thead>\n<tr>\n<th>文件</th>\n<th>职责</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><code>internal/search/index.go</code>、<code>generation_store.go</code></td>\n<td>按代次写入文档、记录成功代次</td>\n</tr>\n<tr>\n<td><code>internal/search/query.go</code>、<code>syntax.go</code>、<code>meili_search.go</code></td>\n<td>解析查询语法、拼 multi-search、处理高亮</td>\n</tr>\n<tr>\n<td><code>internal/search/filter.go</code>、<code>group.go</code></td>\n<td>范围筛选、析取分面、按页面合并</td>\n</tr>\n</tbody>\n</table>\n<p>命令行查询见 <a href=\"/wiki/guide-cli/#%E6%9F%A5%E8%AF%A2%E6%96%87%E6%A1%A3\">CLI 的查询文档</a>。同义词与停用词的配置还没有页面：<span class=\"md-broken\" data-reason=\"missing\" data-target=\"meilisearch-settings\">meilisearch-settings</span>。</p>",
   "toc": [
    {
     "level": 1,
     "title": "搜索索引模块",
     "anchor": "搜索索引模块"
    },
    {
     "level": 2,
     "title": "一次查询",
     "anchor": "一次查询"
    },
    {
     "level": 2,
     "title": "文件",
     "anchor": "文件"
    }
   ],
   "backlinks": [
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    }
   ],
   "links": [
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    },
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    }
   ],
   "broken": [
    {
     "target": "meilisearch-settings",
     "reason": "missing",
     "suggestions": [],
     "wiki": true
    }
   ]
  },
  {
   "path": "/wiki/modules/",
   "title": "modules",
   "children": [
    {
     "title": "内容处理模块",
     "url": "/wiki/modules/content-pipeline/"
    },
    {
     "title": "搜索索引模块",
     "url": "/wiki/modules/search-index/"
    }
   ],
   "directory": true
  },
  {
   "path": "/wiki/",
   "title": "代码 wiki",
   "children": [
    {
     "title": "CLI",
     "url": "/wiki/guide-cli/"
    },
    {
     "title": "For Agents",
     "url": "/wiki/guide-agents/"
    },
    {
     "title": "MCP",
     "url": "/wiki/guide-mcp/"
    },
    {
     "title": "REST API 概览",
     "url": "/wiki/guide-rest/"
    },
    {
     "title": "modules",
     "url": "/wiki/modules/",
     "children": [
      {
       "title": "内容处理模块",
       "url": "/wiki/modules/content-pipeline/"
      },
      {
       "title": "搜索索引模块",
       "url": "/wiki/modules/search-index/"
      }
     ]
    },
    {
     "title": "sitehub 开发文档",
     "url": "/wiki/home/"
    },
    {
     "title": "sitehub 是什么",
     "url": "/wiki/design-overview/"
    },
    {
     "title": "内容生成与 Agent 入口",
     "url": "/wiki/design-agent/"
    },
    {
     "title": "发布一个站点",
     "url": "/wiki/guide-publish/"
    },
    {
     "title": "发布流水线",
     "url": "/wiki/design-pipeline/"
    },
    {
     "title": "托管与 Host 路由",
     "url": "/wiki/design-hosting/"
    },
    {
     "title": "搜索",
     "url": "/wiki/guide-search/"
    },
    {
     "title": "站点与分区模型",
     "url": "/wiki/design-model/"
    },
    {
     "title": "聚合搜索与索引代次",
     "url": "/wiki/design-search/"
    },
    {
     "title": "路线图",
     "url": "/wiki/roadmap/"
    },
    {
     "title": "部署形态与运维",
     "url": "/wiki/design-operations/"
    },
    {
     "title": "鉴权与 token scope",
     "url": "/wiki/design-auth/"
    }
   ],
   "directory": true
  }
 ],
 "diagnostics": {
  "total": 5,
  "count_by_reason": {
   "missing": 4,
   "heading": 1
  },
  "details": [
   {
    "path": "/wiki/home/",
    "target": "design-system.md",
    "reason": "missing"
   },
   {
    "path": "/wiki/home/",
    "target": "design-prototypes.md",
    "reason": "missing"
   },
   {
    "path": "/wiki/modules/content-pipeline/",
    "target": "shell-rendering",
    "reason": "missing"
   },
   {
    "path": "/wiki/modules/content-pipeline/",
    "target": "design-operations#存储目录",
    "reason": "heading"
   },
   {
    "path": "/wiki/modules/search-index/",
    "target": "meilisearch-settings",
    "reason": "missing"
   }
  ],
  "truncated": false
 },
 "graph": {
  "nodes": [
   {
    "path": "/wiki/design-agent/",
    "title": "内容生成与 Agent 入口",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-auth/",
    "title": "鉴权与 token scope",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-hosting/",
    "title": "托管与 Host 路由",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-model/",
    "title": "站点与分区模型",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-operations/",
    "title": "部署形态与运维",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-overview/",
    "title": "sitehub 是什么",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-pipeline/",
    "title": "发布流水线",
    "type": "architecture"
   },
   {
    "path": "/wiki/design-search/",
    "title": "聚合搜索与索引代次",
    "type": "architecture"
   },
   {
    "path": "/wiki/guide-agents/",
    "title": "For Agents",
    "type": "workflow"
   },
   {
    "path": "/wiki/guide-cli/",
    "title": "CLI",
    "type": "workflow"
   },
   {
    "path": "/wiki/guide-mcp/",
    "title": "MCP",
    "type": "workflow"
   },
   {
    "path": "/wiki/guide-publish/",
    "title": "发布一个站点",
    "type": "workflow"
   },
   {
    "path": "/wiki/guide-rest/",
    "title": "REST API 概览",
    "type": "workflow"
   },
   {
    "path": "/wiki/guide-search/",
    "title": "搜索",
    "type": "workflow"
   },
   {
    "path": "/wiki/home/",
    "title": "sitehub 开发文档",
    "type": "index"
   },
   {
    "path": "/wiki/roadmap/",
    "title": "路线图",
    "type": "overview"
   },
   {
    "path": "/wiki/modules/content-pipeline/",
    "title": "内容处理模块",
    "type": "module"
   },
   {
    "path": "/wiki/modules/search-index/",
    "title": "搜索索引模块",
    "type": "module"
   }
  ],
  "edges": [
   [
    "/wiki/design-agent/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-agent/",
    "/wiki/design-search/"
   ],
   [
    "/wiki/design-auth/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-hosting/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-model/",
    "/wiki/design-agent/"
   ],
   [
    "/wiki/design-model/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-operations/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-overview/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/design-overview/",
    "/wiki/design-auth/"
   ],
   [
    "/wiki/design-search/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/guide-agents/",
    "/wiki/guide-mcp/"
   ],
   [
    "/wiki/guide-agents/",
    "/wiki/roadmap/"
   ],
   [
    "/wiki/guide-agents/",
    "/wiki/design-agent/"
   ],
   [
    "/wiki/guide-agents/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/guide-cli/",
    "/wiki/guide-search/"
   ],
   [
    "/wiki/guide-cli/",
    "/wiki/guide-mcp/"
   ],
   [
    "/wiki/guide-cli/",
    "/wiki/guide-publish/"
   ],
   [
    "/wiki/guide-mcp/",
    "/wiki/guide-cli/"
   ],
   [
    "/wiki/guide-mcp/",
    "/wiki/design-agent/"
   ],
   [
    "/wiki/guide-publish/",
    "/wiki/guide-cli/"
   ],
   [
    "/wiki/guide-publish/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/guide-rest/",
    "/wiki/guide-publish/"
   ],
   [
    "/wiki/guide-rest/",
    "/wiki/design-auth/"
   ],
   [
    "/wiki/guide-rest/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/guide-rest/",
    "/wiki/guide-mcp/"
   ],
   [
    "/wiki/guide-search/",
    "/wiki/design-search/"
   ],
   [
    "/wiki/guide-search/",
    "/wiki/guide-cli/"
   ],
   [
    "/wiki/guide-search/",
    "/wiki/guide-agents/"
   ],
   [
    "/wiki/home/",
    "/wiki/design-overview/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-publish/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-rest/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-search/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-mcp/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-cli/"
   ],
   [
    "/wiki/home/",
    "/wiki/guide-agents/"
   ],
   [
    "/wiki/home/",
    "/wiki/roadmap/"
   ],
   [
    "/wiki/roadmap/",
    "/wiki/guide-search/"
   ],
   [
    "/wiki/roadmap/",
    "/wiki/guide-cli/"
   ],
   [
    "/wiki/roadmap/",
    "/wiki/guide-agents/"
   ],
   [
    "/wiki/roadmap/",
    "/wiki/guide-mcp/"
   ],
   [
    "/wiki/roadmap/",
    "/wiki/design-operations/"
   ],
   [
    "/wiki/modules/content-pipeline/",
    "/wiki/design-pipeline/"
   ],
   [
    "/wiki/modules/content-pipeline/",
    "/wiki/design-search/"
   ],
   [
    "/wiki/modules/content-pipeline/",
    "/wiki/modules/search-index/"
   ],
   [
    "/wiki/modules/search-index/",
    "/wiki/modules/content-pipeline/"
   ],
   [
    "/wiki/modules/search-index/",
    "/wiki/guide-search/"
   ],
   [
    "/wiki/modules/search-index/",
    "/wiki/design-search/"
   ],
   [
    "/wiki/modules/search-index/",
    "/wiki/guide-cli/"
   ]
  ]
 },
 "reasonText": {
  "missing": "找不到目标页面",
  "heading": "目标页面里没有这个标题",
  "ambiguous": "有多个同名页面",
  "outside_section": "目标在分区之外"
 }
};
