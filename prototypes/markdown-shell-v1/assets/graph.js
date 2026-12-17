/*
 * 关系图封装（原型）：分区全图与每页局部图共用，底层是 force-graph（MIT，v1.52.0，OpenWiki 用的同一个库）。
 * 库文件在 assets/vendor/force-graph/，本地 <script> 引用，没有外部请求；实现阶段作为 npm 依赖打包进外壳资源，
 * 只在打开关系图时懒加载（普通页面的局部图展开时同样按需加载）。
 *
 * 这里只做三件事：
 * 1. 把页面数据喂给 force-graph（局部图就是只含本页与相邻页的子图），布局交给库，不另写布局。
 * 2. 颜色全部从 --ui-* 与 --cat-* 读（getComputedStyle），<html> 上的主题属性一变就重读并重绘。
 * 3. 统一交互：悬停高亮相邻节点与边、点击进入页面独立地址；全图另有选中（侧栏摘要）、缩放、按类型与关键字筛选。
 *    触屏没有悬停：全图第一次点按选中并高亮，再点一次进入；局部图点按直接进入。
 * 首次显示前先在内存里跑完布局（warmupTicks），打开时没有「节点飞入」的入场动效；只有拖动节点时才继续模拟。
 * 经典脚本，挂在 window.WikiGraph 上。
 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const noHover = window.matchMedia('(hover: none)');
  const ms = (t) => (reduceMotion.matches ? 0 : t);

  const escHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /** 从当前主题读出画布要用的颜色与字体（canvas 不认 CSS 变量，只能取计算值）。 */
  function readPalette() {
    const cs = getComputedStyle(document.body);
    const v = (name) => cs.getPropertyValue(name).trim();
    return {
      cat: [v('--cat-0'), v('--cat-1'), v('--cat-2'), v('--cat-3')],
      fg: v('--ui-fg'),
      fg2: v('--ui-fg-2'),
      line: v('--ui-line'),
      surface: v('--ui-surface'),
      primary: v('--ui-primary'),
      font: v('--ui-font-text'),
      caption: parseFloat(v('--ui-text-caption')) || 12,
    };
  }

  /** 给颜色加透明度（计算值是 #rrggbb 或 rgb()），用于淡化不相关的节点与边。 */
  function fade(color, alpha) {
    const hex = /^#([0-9a-f]{6})$/i.exec(color);
    if (hex) {
      const n = parseInt(hex[1], 16);
      return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
    }
    const rgb = /^rgba?\(([^)]+)\)$/.exec(color);
    if (rgb) {
      const [r, g, b] = rgb[1].split(/[\s,/]+/);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    return color;
  }

  function truncate(s, max) {
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
  }

  /**
   * 创建一张关系图。
   * @param {HTMLElement} container 放画布的块元素，尺寸由 CSS 决定
   * @param {object} opts
   *   nodes: {id, title, type, summary, deg}[]；edges: [fromId, toId][]（有向：from 链接到 to）
   *   mode: 'full' | 'local'；current: 当前页 id（局部图固定在中心）
   *   typeInfo(type) → {cat, shape, label}；onOpen(id)：进入页面；onSelect(id|null)：仅全图
   *   label: 画布的无障碍说明（画布内容对读屏不可见，页面上另有列表给出同样的信息）
   */
  function create(container, opts) {
    const local = opts.mode === 'local';
    let pal = readPalette();

    const nodes = opts.nodes.map((n) => Object.assign({}, n));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const links = opts.edges
      .filter(([a, b]) => byId.has(a) && byId.has(b) && a !== b)
      .map(([a, b]) => ({ source: a, target: b }));
    const neighbors = new Map(nodes.map((n) => [n.id, new Set()]));
    for (const l of links) {
      neighbors.get(l.source).add(l.target);
      neighbors.get(l.target).add(l.source);
    }
    for (const n of nodes) {
      n.out = links.filter((l) => l.source === n.id).length;
      n.in = links.filter((l) => l.target === n.id).length;
    }
    if (local && byId.has(opts.current)) {
      const c = byId.get(opts.current);
      c.fx = 0;
      c.fy = 0;
    }

    let hover = null; // 悬停的节点 id
    let selected = null; // 全图里选中的节点 id
    let hidden = () => false; // 筛选条件
    let initialFocus = null;
    const focusId = () => hover || selected;
    const idOf = (end) => (typeof end === 'object' ? end.id : end);
    const nodeOf = (end) => (typeof end === 'object' ? end : byId.get(end));
    const isActiveLink = (l) => {
      const f = focusId();
      return Boolean(f) && (idOf(l.source) === f || idOf(l.target) === f);
    };
    const isLit = (n) => {
      const f = focusId();
      return !f || n.id === f || neighbors.get(f).has(n.id);
    };
    // 节点、箭头、标签都按屏幕像素画（除以缩放比例）：缩放只改变间距，记号大小不变
    const radius = (n, scale) => (4 + 1.4 * Math.sqrt(n.deg || 0)) / scale;
    const colorOf = (n) => pal.cat[opts.typeInfo(n.type).cat] || pal.cat[0];

    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', opts.label || '关系图');

    const fg = new window.ForceGraph(container)
      .backgroundColor('rgba(0,0,0,0)')
      .width(container.clientWidth)
      .height(container.clientHeight)
      .nodeId('id')
      .nodeVal((n) => n.deg || 1)
      .nodeColor(colorOf)
      .nodeLabel((n) => {
        const t = opts.typeInfo(n.type);
        return `<div class="gtip__title">${escHtml(n.title)}</div><div class="gtip__meta">${escHtml(t.label)}，链接到 ${n.out} 页，被 ${n.in} 页引用</div>${
          n.summary ? `<div>${escHtml(truncate(n.summary, 60))}</div>` : ''
        }`;
      })
      .nodeVisibility((n) => !hidden(n))
      .linkVisibility((l) => !hidden(nodeOf(l.source)) && !hidden(nodeOf(l.target)))
      .linkColor((l) => (isActiveLink(l) ? pal.fg2 : focusId() ? fade(pal.line, 0.35) : pal.line))
      .linkWidth((l) => (isActiveLink(l) ? 1.5 : 1))
      .linkCanvasObjectMode(() => 'after')
      .linkCanvasObject((l, ctx, scale) => {
        // 箭头画在目标节点边缘，表示「链接到」；全图只给高亮的边画
        if (!(local || isActiveLink(l)) || typeof l.target !== 'object') return;
        const s0 = l.source;
        const t = l.target;
        const dx = t.x - s0.x;
        const dy = t.y - s0.y;
        const d = Math.hypot(dx, dy) || 1;
        const ux = dx / d;
        const uy = dy / d;
        const tipX = t.x - ux * (radius(t, scale) + 2 / scale);
        const tipY = t.y - uy * (radius(t, scale) + 2 / scale);
        const len = 7 / scale;
        const w = 3.5 / scale;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - ux * len - uy * w, tipY - uy * len + ux * w);
        ctx.lineTo(tipX - ux * len + uy * w, tipY - uy * len - ux * w);
        ctx.closePath();
        ctx.fillStyle = isActiveLink(l) ? pal.fg2 : pal.line;
        ctx.fill();
      })
      .nodeCanvasObjectMode(() => 'replace')
      .nodeCanvasObject((n, ctx, scale) => {
        const r = radius(n, scale);
        const lit = isLit(n);
        const color = lit ? colorOf(n) : fade(colorOf(n), 0.25);
        const shape = opts.typeInfo(n.type).shape;
        const ring = n.id === opts.current || n.id === selected || n.id === hover;
        ctx.beginPath();
        if (shape === 'square') ctx.rect(n.x - r, n.y - r, 2 * r, 2 * r);
        else ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 1.5 / scale;
        ctx.strokeStyle = pal.surface;
        ctx.stroke();
        if (ring) {
          ctx.beginPath();
          const rr = r + 3 / scale;
          if (shape === 'square') ctx.rect(n.x - rr, n.y - rr, 2 * rr, 2 * rr);
          else ctx.arc(n.x, n.y, rr, 0, 2 * Math.PI);
          ctx.lineWidth = 2 / scale;
          ctx.strokeStyle = n.id === hover && n.id !== selected && n.id !== opts.current ? pal.fg2 : pal.primary;
          ctx.stroke();
        }
        // 标签：屏幕上始终是 caption 字号；缩得很小时只给高亮的节点标字，避免糊成一片
        if (scale < 0.6 && !ring && !(focusId() && lit)) return;
        const size = pal.caption / scale;
        ctx.font = `${ring ? 600 : 400} ${size}px ${pal.font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const text = truncate(n.title, local ? 14 : 12);
        const y = n.y + r + 4 / scale;
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3 / scale;
        ctx.strokeStyle = pal.surface;
        ctx.strokeText(text, n.x, y);
        ctx.fillStyle = lit ? pal.fg : fade(pal.fg, 0.3);
        ctx.fillText(text, n.x, y);
      })
      .nodePointerAreaPaint((n, color, ctx, scale) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius(n, scale) + 6 / scale, 0, 2 * Math.PI);
        ctx.fill();
      })
      .onNodeHover((n) => {
        hover = n ? n.id : null;
        container.style.cursor = n ? 'pointer' : '';
      })
      .onNodeClick((n) => {
        if (!local && noHover.matches && selected !== n.id) {
          select(n.id); // 触屏：先选中看摘要，再点一次进入
          return;
        }
        if (opts.onOpen) opts.onOpen(n.id);
      })
      .onBackgroundClick(() => {
        if (!local) select(null);
      })
      .warmupTicks(300)
      .cooldownTime(4000)
      .minZoom(0.3)
      .maxZoom(4);

    // 间距给标签留位置：连线更长、斥力更大（d3-force 的默认值是为无标签的小圆点设计的）
    fg.d3Force('link').distance(local ? 60 : 50);
    fg.d3Force('charge').strength(local ? -260 : -160);

    if (local) {
      // 局部图只拖节点，不接管滚轮与平移，页面照常滚动
      fg.enableZoomInteraction(false).enablePanInteraction(false);
    }

    fg.graphData({ nodes, links });

    function redraw() {
      // force-graph 静止时会暂停重绘；重设一个访问器即可触发一帧
      fg.nodeColor(fg.nodeColor());
    }

    function fit(duration = 0) {
      if (local) {
        fg.zoomToFit(ms(duration), 40);
        fg.centerAt(0, 0, ms(duration));
      } else {
        fg.zoomToFit(ms(duration), 48, (n) => !hidden(n));
      }
    }

    function centerOn(id) {
      const n = byId.get(id);
      if (!n || n.x === undefined) {
        initialFocus = id;
        return;
      }
      initialFocus = null;
      fg.centerAt(n.x, n.y, ms(300));
      if (fg.zoom() < 1.2) fg.zoom(1.2, ms(300));
    }

    // 预热后布局已经稳定；第一次引擎停下（或下一帧）时适配视野，之后不再自动改变视野
    let fitted = false;
    const firstFit = () => {
      if (fitted) return;
      fitted = true;
      fit();
      if (initialFocus) centerOn(initialFocus);
    };
    fg.onEngineStop(firstFit);
    requestAnimationFrame(() => requestAnimationFrame(firstFit));

    function select(id, opt = {}) {
      selected = id && byId.has(id) ? id : null;
      if (selected && opt.center) centerOn(selected);
      redraw();
      if (opts.onSelect) opts.onSelect(selected);
    }

    function setVisible(predicate) {
      hidden = (n) => !predicate(n);
      if (selected && hidden(byId.get(selected))) select(null);
      fg.nodeVisibility(fg.nodeVisibility());
      fg.linkVisibility(fg.linkVisibility());
    }

    function zoomBy(factor) {
      fg.zoom(Math.max(0.3, Math.min(4, fg.zoom() * factor)), ms(200));
    }

    // 主题切换：重读颜色并重绘
    new MutationObserver(() => {
      pal = readPalette();
      redraw();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-theme-preset'] });

    // 容器尺寸变化：同步画布尺寸
    if (window.ResizeObserver) {
      let last = container.clientWidth;
      new ResizeObserver(() => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        fg.width(w).height(h);
        if (Math.abs(w - last) > 1) {
          last = w;
          fit();
        }
      }).observe(container);
    }

    return {
      select,
      zoomBy,
      fit: () => fit(300),
      setVisible,
      neighbors,
      nodes: byId,
      get selected() {
        return selected;
      },
    };
  }

  window.WikiGraph = { create };
})();
