/*
 * Mermaid 渲染的替身（仅原型）。
 *
 * 实现时由 sitehub 随外壳本地打包的 mermaid 在浏览器里渲染（不走 CDN）：只在页面含 language-mermaid 代码块时按需加载，
 * securityLevel 设为 strict，主题变量从 --ui-* 读取；渲染失败时保留源码块并给出说明。
 * 原型不打包 mermaid，这里用手绘 SVG 代替：源码第一行写 `%% mock: <id>` 的图从下表取 SVG，
 * 没有替身的图按「渲染失败」处理（content-pipeline 页的状态图故意写错，用来演示失败状态）。
 * SVG 只用 shell.css 里的 .mm-* 类，颜色全部来自 --ui-*，切换主题时跟着变。
 */
(function () {
  'use strict';

  const arrow = (id) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="mm-arrow" d="M0 0 10 5 0 10z"/></marker>`;

  function box(x, y, w, h, text, opt = {}) {
    const cls = opt.accent ? 'mm-box mm-box--accent' : 'mm-box';
    const tcls = opt.mono ? 'mm-mono' : 'mm-text';
    return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text class="${tcls}" x="${x + w / 2}" y="${y + h / 2 + 4.5}" text-anchor="middle">${text}</text>`;
  }

  function label(x, y, text, w) {
    return `<rect class="mm-label-bg" x="${x - w / 2}" y="${y - 12}" width="${w}" height="17" rx="3"/><text class="mm-label" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
  }

  const contentFlow = `<svg viewBox="0 0 600 480" role="img" aria-labelledby="mm-cf-t"><title id="mm-cf-t">内容处理调用链：上传产物按分区类型进入三种适配器，写入候选目录后建立搜索索引代次，最后整链成功晋升</title>
<defs>${arrow('mm-cf-a')}</defs>
${box(240, 10, 120, 40, '上传产物')}
<path class="mm-edge" d="M300 50V80" marker-end="url(#mm-cf-a)"/>
<polygon class="mm-box" points="300,80 368,115 300,150 232,115"/><text class="mm-text" x="300" y="119.5" text-anchor="middle">分区类型</text>
<path class="mm-edge" d="M232 115H110V210" marker-end="url(#mm-cf-a)"/>
<path class="mm-edge" d="M300 150V210" marker-end="url(#mm-cf-a)"/>
<path class="mm-edge" d="M368 115H490V210" marker-end="url(#mm-cf-a)"/>
${label(165, 108, 'markdown', 66)}
${label(300, 184, 'starlight / html', 104)}
${label(432, 108, 'openapi', 56)}
${box(30, 210, 160, 40, 'adapter/markdown', { mono: true })}
${box(220, 210, 160, 40, 'adapter/html', { mono: true })}
${box(410, 210, 160, 40, 'adapter/openapi', { mono: true })}
<path class="mm-edge" d="M110 250V310H240" marker-end="url(#mm-cf-a)"/>
<path class="mm-edge" d="M300 250V290" marker-end="url(#mm-cf-a)"/>
<path class="mm-edge" d="M490 250V310H360" marker-end="url(#mm-cf-a)"/>
${box(240, 290, 120, 40, '候选目录')}
<path class="mm-edge" d="M300 330V360" marker-end="url(#mm-cf-a)"/>
${box(225, 360, 150, 40, '搜索索引代次')}
<path class="mm-edge" d="M300 400V430" marker-end="url(#mm-cf-a)"/>
${box(225, 430, 150, 40, '整链成功晋升', { accent: true })}
</svg>`;

  const xs = [100, 320, 540];
  const actor = (x, text) => box(x - 80, 10, 160, 40, text);
  const msg = (from, to, y, text, w, dashed) => {
    const x1 = xs[from] + (to > from ? 0 : 0);
    const x2 = xs[to] + (to > from ? -2 : 2);
    return `<path class="mm-edge${dashed ? ' mm-edge--dash' : ''}" d="M${x1} ${y}H${x2}" marker-end="url(#mm-ss-a)"/>${label((xs[from] + xs[to]) / 2, y - 8, text, w)}`;
  };

  const searchSeq = `<svg viewBox="0 0 640 300" role="img" aria-labelledby="mm-ss-t"><title id="mm-ss-t">一次查询的时序：浏览器或 MCP 请求 sitehub API，API 捕获成功快照后向 Meilisearch 发 multi-search，再把转义后的片段返回</title>
<defs>${arrow('mm-ss-a')}</defs>
${xs.map((x) => `<line class="mm-life" x1="${x}" y1="50" x2="${x}" y2="290"/>`).join('')}
${actor(xs[0], '浏览器 / MCP')}${actor(xs[1], 'sitehub API')}${actor(xs[2], 'Meilisearch')}
${msg(0, 1, 96, 'GET /api/v1/search?q=…', 176)}
<path class="mm-edge" d="M320 128h44v26h-42" marker-end="url(#mm-ss-a)"/>
<rect class="mm-label-bg" x="372" y="130" width="120" height="17" rx="3"/><text class="mm-label" x="376" y="143">捕获一次成功快照</text>
${msg(1, 2, 196, 'multi-search（分面 + 高亮分隔符）', 214)}
${msg(2, 1, 236, 'hits、facetDistribution', 156, true)}
${msg(1, 0, 276, '转义后的片段与 &lt;mark&gt;', 168, true)}
</svg>`;

  window.MERMAID_MOCK = { 'content-flow': contentFlow, 'search-seq': searchSeq };
})();
