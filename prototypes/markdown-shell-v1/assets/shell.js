/*
 * markdown 分区外壳原型的交互：站点顶栏（分区切换、站内搜索、外观）、分区目录树与窄屏抽屉、
 * 页面渲染（BodyHTML 增强、本页目录、断链说明、页面关系与局部图、翻页）、目录页。
 * 关系图全图的页面逻辑在 graph-page.js，图引擎在 graph.js。
 *
 * 原型的取舍：
 * - 用 ?p=<页面地址> 在一个 HTML 里切换页面，正式实现每页一个真实地址（/wiki/<路径>/），由服务端渲染完整 HTML。
 * - BodyHTML 的增强（标题锚点、代码块标题行、表格滚动容器、任务列表、断链按钮、Mermaid）原型在浏览器里做；
 *   正式实现中前四项建议服务端渲染时完成（无脚本也成立），只有 Mermaid 与断链说明弹层依赖脚本。
 * 经典脚本，挂 window.WikiShell 给 graph-page.js 用。
 */
(function () {
  'use strict';

  const D = window.WIKI_DATA;
  const root = document.documentElement;
  const KEY_PRESET = 'sitehub:preset';
  const KEY_MODE = 'sitehub:mode';

  /** 原型的站点与发布信息（正式实现来自站点登记与当前 release）。 */
  const SITE = {
    name: 'sitehub-dev',
    title: 'sitehub 开发文档',
    host: 'sitehub-dev.docs.example.internal',
    portal: 'https://docs.example.internal',
    revision: '4f2a9c1',
    published: '2026-10-19',
  };

  const PRESETS = [
    { name: 'ui-kit', label: 'ui-kit', note: '中性灰底、蓝色主操作' },
    { name: 'duty-desk', label: '值班台', note: '灰绿纸面、石板墨' },
  ];
  const DEFAULT_PRESET = 'ui-kit';

  /**
   * front matter type → 显示名、分类色槽、形状。
   * 色槽只有 3 个（分类色板在散点类图里只有前三槽能两两区分）；其余类型一律中性色 + 方形，靠形状和文字区分。
   * 未知类型原样显示 type 值。
   */
  const TYPES = {
    architecture: { label: '架构', cat: 1, shape: 'circle' },
    workflow: { label: '流程', cat: 2, shape: 'circle' },
    module: { label: '模块', cat: 3, shape: 'circle' },
    index: { label: '索引', cat: 0, shape: 'square' },
    overview: { label: '概览', cat: 0, shape: 'square' },
  };
  const TYPE_ORDER = ['architecture', 'workflow', 'module', 'index', 'overview'];

  function typeInfo(type) {
    return TYPES[type] || { label: type || '未标注类型', cat: 0, shape: 'square' };
  }

  /* ---------- 小工具 ---------- */

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  function icon(name, extra = '') {
    return `<svg class="icon ${extra}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  }

  function typeDot(type) {
    const t = typeInfo(type);
    return `<span class="typedot" data-shape="${t.shape}" style="--type: var(--cat-${t.cat})" aria-hidden="true"></span>`;
  }

  function typeTag(type) {
    const t = typeInfo(type);
    return `<span class="typetag" title="front matter type: ${esc(type || '（无）')}">${typeDot(type)}${esc(t.label)}</span>`;
  }

  const pagesByPath = new Map(D.pages.map((p) => [p.path, p]));
  const isSectionPath = (href) => href.startsWith(D.section.path);

  /** 原型地址：/wiki/x/#a → index.html?p=/wiki/x/#a。正式实现直接用 /wiki/x/。 */
  function pageHref(path, hash = '') {
    return `index.html?p=${encodeURIComponent(path)}${hash}`;
  }

  function graphHref(focus) {
    return focus ? `graph.html?focus=${encodeURIComponent(focus)}` : 'graph.html';
  }

  const siteUrl = (path) => `https://${SITE.host}${path}`;
  const markdownUrl = (path) => siteUrl(`${path}index.html.md`);

  /** 把 BodyHTML 里的站内地址换成原型地址；分区外的站内路径指向站点绝对地址。 */
  function rewriteHrefs(html) {
    return html.replace(/href="(\/[^"]*)"/g, (m, href) => {
      if (isSectionPath(href)) {
        const [p, h] = href.split('#');
        return `href="${esc(pageHref(p, h ? `#${h}` : ''))}"`;
      }
      return `href="${esc(siteUrl(href))}"`;
    });
  }

  /** 从页面地址拆出祖先目录（不含分区根与自身）。 */
  function ancestors(path) {
    const rel = path.slice(D.section.path.length).replace(/\/$/, '');
    if (!rel) return [];
    const segs = rel.split('/');
    const out = [];
    for (let i = 1; i < segs.length; i++) {
      const p = `${D.section.path}${segs.slice(0, i).join('/')}/`;
      out.push(pagesByPath.get(p) || { path: p, title: segs[i - 1] });
    }
    return out;
  }

  /* ---------- 图标 ---------- */

  const SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="i-search" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.75"/><path d="M10.5 10.5 14 14"/></symbol>
  <symbol id="i-contrast" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25"/><path d="M8 1.75v12.5a6.25 6.25 0 0 0 0-12.5z" fill="currentColor"/></symbol>
  <symbol id="i-graph" viewBox="0 0 16 16"><circle cx="4" cy="4.5" r="2"/><circle cx="12" cy="3.5" r="1.75"/><circle cx="10" cy="12" r="2.25"/><path d="M5.9 4.3 10.3 3.7M5.2 6.2l3.6 4M11.6 5.2l-.9 4.6"/></symbol>
  <symbol id="i-menu" viewBox="0 0 16 16"><path d="M2.5 4h11M2.5 8h11M2.5 12h7"/></symbol>
  <symbol id="i-close" viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></symbol>
  <symbol id="i-chevron" viewBox="0 0 16 16"><path d="m6 3.5 4.5 4.5L6 12.5"/></symbol>
  <symbol id="i-folder" viewBox="0 0 16 16"><path d="M1.75 4.25a1 1 0 0 1 1-1h3.5l1.5 1.5h5.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-10.5a1 1 0 0 1-1-1z"/></symbol>
  <symbol id="i-link" viewBox="0 0 16 16"><path d="M6.75 9.25a2.75 2.75 0 0 0 3.9 0l2.1-2.1a2.75 2.75 0 0 0-3.9-3.9l-.85.85"/><path d="M9.25 6.75a2.75 2.75 0 0 0-3.9 0l-2.1 2.1a2.75 2.75 0 0 0 3.9 3.9l.85-.85"/></symbol>
  <symbol id="i-unlink" viewBox="0 0 16 16"><path d="M6.75 9.25a2.75 2.75 0 0 0 3.9 0l2.1-2.1a2.75 2.75 0 0 0-3.9-3.9l-.85.85"/><path d="M9.25 6.75a2.75 2.75 0 0 0-3.9 0l-2.1 2.1a2.75 2.75 0 0 0 3.9 3.9l.85-.85"/><path d="M2.25 2.25l11.5 11.5"/></symbol>
  <symbol id="i-copy" viewBox="0 0 16 16"><rect x="5.25" y="5.25" width="8.5" height="8.5" rx="1.5"/><path d="M10.75 5.25v-2a1 1 0 0 0-1-1h-6.5a1 1 0 0 0-1 1v6.5a1 1 0 0 0 1 1h2"/></symbol>
  <symbol id="i-check" viewBox="0 0 16 16"><path d="m3 8.5 3.25 3.25L13 5"/></symbol>
  <symbol id="i-external" viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M11.5 9.5v3.25a.75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75v-7.5a.75.75 0 0 1 .75-.75H6.5"/></symbol>
  <symbol id="i-alert" viewBox="0 0 16 16"><path d="M8 1.75 14.5 13.5h-13z"/><path d="M8 6.25v3.25M8 11.6v.05"/></symbol>
  <symbol id="i-plus" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></symbol>
  <symbol id="i-minus" viewBox="0 0 16 16"><path d="M3 8h10"/></symbol>
  <symbol id="i-fit" viewBox="0 0 16 16"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></symbol>
  <symbol id="i-markdown" viewBox="0 0 16 16"><rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5"/><path d="M4.25 10.25v-4.5l1.75 2 1.75-2v4.5M10.75 5.75v4.5M9.25 8.75l1.5 1.5 1.5-1.5"/></symbol>
</svg>`;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- 外观：预设与明暗（与门户同一机制，localStorage 键也相同） ---------- */

  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const presetNames = PRESETS.map((p) => p.name);

  function storedPreset() {
    const p = localStorage.getItem(KEY_PRESET);
    return presetNames.includes(p) ? p : root.dataset.defaultPreset || DEFAULT_PRESET;
  }

  function storedMode() {
    const m = localStorage.getItem(KEY_MODE);
    return m === 'light' || m === 'dark' ? m : 'system';
  }

  function applyTheme() {
    const mode = storedMode();
    root.dataset.themePreset = storedPreset();
    root.dataset.theme = mode === 'system' ? (mql.matches ? 'dark' : 'light') : mode;
  }

  mql.addEventListener('change', () => {
    if (storedMode() === 'system') applyTheme();
  });

  /** 单选分段控件：role=radiogroup，左右键移动并选中。 */
  function bindSegmented(group, onChange) {
    const items = $$('[role="radio"]', group);
    const select = (btn, focus) => {
      for (const b of items) {
        const on = b === btn;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      }
      if (focus) btn.focus();
      onChange(btn.dataset.value);
    };
    for (const b of items) {
      b.addEventListener('click', () => select(b, false));
      b.addEventListener('keydown', (e) => {
        const i = items.indexOf(b);
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = items[(i + 1) % items.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = items[(i - 1 + items.length) % items.length];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    }
  }

  function initThemeMenu() {
    const menu = $('[data-theme-menu]');
    if (!menu) return;
    const btn = $('button', menu);
    const panel = $('.theme-panel', menu);
    const preset = storedPreset();
    const mode = storedMode();
    panel.innerHTML = `
      <fieldset>
        <legend>主题预设</legend>
        ${PRESETS.map(
          (p) => `<label class="preset-opt"><input type="radio" name="theme-preset" value="${p.name}" ${p.name === preset ? 'checked' : ''}>
            <span>${esc(p.label)}${p.name === DEFAULT_PRESET ? '（默认）' : ''}<small>${esc(p.note)}</small></span></label>`,
        ).join('')}
      </fieldset>
      <fieldset>
        <legend>明暗</legend>
        <div class="segmented" role="radiogroup" aria-label="明暗">${[
          ['light', '浅色'],
          ['dark', '深色'],
          ['system', '跟随系统'],
        ]
          .map(([v, l]) => `<button type="button" role="radio" data-value="${v}" aria-checked="${v === mode}" tabindex="${v === mode ? 0 : -1}">${l}</button>`)
          .join('')}</div>
      </fieldset>
      <p class="theme-panel__note">与门户共用设置，只保存在这个浏览器里。</p>`;

    for (const input of $$('input[name="theme-preset"]', panel)) {
      input.addEventListener('change', () => {
        localStorage.setItem(KEY_PRESET, input.value);
        applyTheme();
      });
    }
    bindSegmented($('.segmented', panel), (v) => {
      if (v === 'system') localStorage.removeItem(KEY_MODE);
      else localStorage.setItem(KEY_MODE, v);
      applyTheme();
    });

    const open = () => {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      $('input:checked', panel)?.focus();
    };
    const close = (focusBtn) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => (panel.hidden ? open() : close(false)));
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        e.stopPropagation();
        close(true);
      }
    });
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !menu.contains(e.target)) close(false);
    });
    menu.addEventListener('focusout', (e) => {
      if (!panel.hidden && e.relatedTarget && !menu.contains(e.relatedTarget)) close(false);
    });
  }

  /* ---------- 顶栏：分区切换与站内搜索 ---------- */

  /** 站点的分区（来自站点的 sitehub.json）；外壳在顶栏列出，当前分区加下划线。 */
  const SECTIONS = [
    { path: '/', title: '讲解与指南' },
    { path: '/storybook/', title: '组件目录' },
    { path: '/api-docs/', title: 'API 文档' },
    { path: D.section.path, title: D.section.title, current: true },
    { path: D.section.graphExport, title: 'OpenWiki 图谱' },
  ];

  function initTopbar() {
    const nav = $('[data-secnav]');
    if (nav) {
      nav.innerHTML = SECTIONS.map((s) =>
        s.current
          ? `<a href="${esc(pageHref(s.path))}" aria-current="true">${esc(s.title)}</a>`
          : `<a href="${esc(siteUrl(s.path))}">${esc(s.title)}</a>`,
      ).join('');
    }
    const brand = $('[data-sitebrand]');
    if (brand) {
      brand.href = siteUrl('/');
      brand.innerHTML = `<span class="sitebrand__title">${esc(SITE.title)}</span><span class="sitebrand__host">${esc(SITE.host)}</span>`;
    }
    const form = $('[data-sitesearch]');
    if (form) {
      form.action = `${SITE.portal}/search`;
      form.insertAdjacentHTML('beforeend', `<input type="hidden" name="site" value="${esc(SITE.name)}">`);
      // 手机上顶栏放不下搜索框，换成一个去门户搜索页的图标按钮
      form.insertAdjacentHTML(
        'afterend',
        `<a class="btn btn--quiet btn--icon topsearch-btn" href="${esc(`${SITE.portal}/search?site=${encodeURIComponent(SITE.name)}`)}" aria-label="在本站搜索">${icon('search')}</a>`,
      );
    }
    const foot = $('[data-foot]');
    if (foot) {
      foot.innerHTML = `
        <span data-foot-source></span>
        <span>版本 <code>${esc(SITE.revision)}</code>，${esc(SITE.published)} 发布</span>
        <a href="${esc(siteUrl(`${D.section.path}llms.txt`))}">本分区 llms.txt</a>
        <a href="${esc(SITE.portal)}">由 sitehub 托管</a>
        <span>原型：页面内容来自样本，链接到站外的地址不可用</span>`;
    }
  }

  function isEditable(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  document.addEventListener('keydown', (e) => {
    const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditable(e.target);
    const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
    if (!slash && !ctrlK) return;
    const input = $$('[data-search-input]').find((el) => el.offsetParent !== null);
    if (!input) return;
    e.preventDefault();
    input.focus();
    input.select();
  });

  /* ---------- 复制 ---------- */

  const live = document.createElement('div');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  document.body.append(live);

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  }

  function bindCopy(btn, getText) {
    btn.addEventListener('click', async () => {
      const ok = await copyText(getText());
      btn.dataset.copied = String(ok);
      btn.innerHTML = ok ? `${icon('check')}<span>已复制</span>` : `${icon('copy')}<span>复制失败</span>`;
      live.textContent = ok ? '已复制到剪贴板' : '复制失败，请手动选择文本';
      setTimeout(() => {
        btn.dataset.copied = 'false';
        btn.innerHTML = `${icon('copy')}<span>复制</span>`;
      }, 1600);
    });
  }

  /* ---------- 分区目录树 ---------- */

  let treeSeq = 0;

  function treeHtml(items, current, openSet) {
    return items
      .map((item) => {
        const page = pagesByPath.get(item.url);
        const dir = page && page.directory;
        const hasKids = item.children && item.children.length;
        const id = `tree-${++treeSeq}`;
        const open = hasKids && openSet.has(item.url);
        const toggle = hasKids
          ? `<button type="button" class="tree__toggle" aria-expanded="${open}" aria-controls="${id}" aria-label="${open ? '收起' : '展开'} ${esc(item.title)}">${icon('chevron')}</button>`
          : '<span class="tree__spacer"></span>';
        const cur = item.url === current ? ' aria-current="page"' : '';
        const lead = dir ? icon('folder') : '';
        return `<li><div class="tree__row">${toggle}<a class="tree__link" href="${esc(pageHref(item.url))}"${cur}>${lead}<span>${esc(item.title)}</span></a></div>${
          hasKids ? `<ul id="${id}" role="list"${open ? '' : ' hidden'}>${treeHtml(item.children, current, openSet)}</ul>` : ''
        }</li>`;
      })
      .join('');
  }

  function renderTree(current) {
    const nav = $('[data-sidenav]');
    if (!nav) return;
    const openSet = new Set(ancestors(current).map((a) => a.path).concat(current));
    const pageCount = D.pages.filter((p) => !p.directory).length;
    nav.innerHTML = `
      <button type="button" class="btn btn--quiet btn--icon sidenav__close" data-drawer-close aria-label="关闭目录">${icon('close')}</button>
      <div class="sidenav__head">
        <div class="sidenav__title"><a href="${esc(pageHref(D.section.path))}">${esc(D.section.title)}</a></div>
        <div class="sidenav__meta meta"><span>${pageCount} 页</span><a href="${esc(graphHref())}">${icon('graph')}关系图</a></div>
      </div>
      <nav aria-label="${esc(D.section.title)} 目录"><ul class="tree" role="list">${treeHtml(D.navigation, current, openSet)}</ul></nav>`;
    for (const btn of $$('.tree__toggle', nav)) {
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        const label = btn.getAttribute('aria-label').replace(/^(展开|收起)/, open ? '收起' : '展开');
        btn.setAttribute('aria-label', label);
        document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
      });
    }
  }

  /* ---------- 窄屏抽屉 ---------- */

  function initDrawer() {
    const nav = $('[data-sidenav]');
    const openBtn = $('[data-drawer-open]');
    const scrim = $('[data-scrim]');
    if (!nav || !openBtn) return;
    const narrow = window.matchMedia('(max-width: 960px)');
    const focusables = () => $$('a[href], button:not([disabled])', nav).filter((el) => el.offsetParent !== null || el === document.activeElement);

    function open() {
      nav.classList.add('is-open');
      nav.setAttribute('role', 'dialog');
      nav.setAttribute('aria-modal', 'true');
      nav.setAttribute('aria-label', `${D.section.title} 目录`);
      scrim.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      const cur = $('[aria-current="page"]', nav) || focusables()[0];
      requestAnimationFrame(() => cur && cur.focus());
    }
    function close(restore = true) {
      if (!nav.classList.contains('is-open')) return;
      nav.classList.remove('is-open');
      nav.removeAttribute('role');
      nav.removeAttribute('aria-modal');
      nav.removeAttribute('aria-label');
      scrim.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      if (restore) openBtn.focus();
    }
    openBtn.addEventListener('click', open);
    scrim.addEventListener('click', () => close());
    nav.addEventListener('click', (e) => {
      if (e.target.closest('[data-drawer-close]')) close();
    });
    nav.addEventListener('keydown', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        const list = focusables();
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    narrow.addEventListener('change', () => {
      if (!narrow.matches) close(false);
    });
  }

  /* ---------- 正文增强 ---------- */

  const REASON = {
    missing: '找不到目标页面',
    heading: '目标页面里没有这个标题',
    ambiguous: '有多个同名页面',
    outside_section: '目标在本分区之外',
    unsafe: '地址不安全，已去掉链接',
  };

  function findPageByStem(stem) {
    const s = stem.replace(/\.md$/i, '').toLowerCase();
    return D.pages.find((p) => !p.directory && p.source.replace(/\.md$/i, '').toLowerCase().split('/').pop() === s.split('/').pop());
  }

  function brokenExplain(btn) {
    const reason = btn.dataset.reason;
    const target = btn.dataset.target;
    const wiki = btn.dataset.wiki === 'true';
    const [stem, heading] = target.split('#');
    let body = '';
    if (reason === 'heading') {
      const to = findPageByStem(stem);
      body = `<p>页面 ${to ? `<a href="${esc(pageHref(to.path))}">${esc(to.title)}</a>` : `<code>${esc(stem)}</code>`} 里没有标题「${esc(heading || '')}」。</p>`;
    } else if (reason === 'ambiguous') {
      body = `<p>有多个页面都叫 <code>${esc(stem)}</code>，请写出完整路径。</p>`;
    } else if (reason === 'outside_section') {
      body = `<p><code>${esc(target)}</code> 不在本分区里，分区之间的链接请写站内绝对地址。</p>`;
    } else {
      body = `<p>${wiki ? '双链' : '链接'}指向的 <code>${esc(target)}</code> 不存在。</p>`;
    }
    return `<p class="popover__title">${icon('unlink')}${esc(REASON[reason] || '链接未能解析')}</p>${body}<p class="meta">发布时已记为链接诊断。改正源文件后重新发布，这里就会变回链接。</p>`;
  }

  function initBrokenPopover() {
    const pop = document.createElement('div');
    pop.className = 'popover';
    pop.id = 'broken-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', '断链说明');
    pop.tabIndex = -1;
    pop.hidden = true;
    document.body.append(pop);
    let owner = null;

    function close(restore) {
      if (pop.hidden) return;
      pop.hidden = true;
      owner.setAttribute('aria-expanded', 'false');
      if (restore) owner.focus();
      owner = null;
    }
    function open(btn) {
      if (owner) close(false);
      owner = btn;
      pop.innerHTML = brokenExplain(btn);
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      const r = btn.getBoundingClientRect();
      const w = pop.offsetWidth;
      const left = Math.max(16, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - w - 16));
      pop.style.left = `${left}px`;
      pop.style.top = `${r.bottom + window.scrollY + 8}px`;
      pop.focus({ preventScroll: true });
    }
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.md-broken');
      if (btn) {
        if (owner === btn) close(true);
        else open(btn);
      } else if (!pop.contains(e.target)) close(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !pop.hidden) close(true);
    });
    pop.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !pop.contains(e.relatedTarget) && e.relatedTarget !== owner) close(false);
    });
  }

  function enhanceBody(container, page) {
    // 正文的 h1 与页面头重复：外壳用 Title 渲染页面头，去掉正文开头同名的 h1
    const h1 = container.firstElementChild;
    if (h1 && h1.tagName === 'H1' && h1.textContent.trim() === page.title) h1.remove();

    for (const h of $$('h2[id], h3[id], h4[id]', container)) {
      h.insertAdjacentHTML('beforeend', `<a class="h-anchor" href="#${esc(h.id)}" aria-label="本节链接：${esc(h.textContent)}">${icon('link')}</a>`);
    }

    let diagramSeq = 0;
    for (const code of $$('pre > code', container)) {
      const pre = code.parentElement;
      const lang = (/language-([\w-]+)/.exec(code.className) || [])[1] || '';
      if (lang === 'mermaid') {
        const src = code.textContent.replace(/\n$/, '');
        const mock = (/^%%\s*mock:\s*([\w-]+)/.exec(src) || [])[1];
        const svg = mock && window.MERMAID_MOCK && window.MERMAID_MOCK[mock];
        const id = `diagram-src-${++diagramSeq}`;
        const fig = document.createElement('figure');
        if (svg) {
          fig.className = 'diagram';
          fig.innerHTML = `<div class="diagram__canvas">${svg}</div>
            <figcaption class="diagram__foot"><span class="meta">Mermaid 图</span>
              <button type="button" class="btn btn--quiet btn--sm" aria-expanded="false" aria-controls="${id}">查看源码</button></figcaption>
            <div class="diagram__source" id="${id}" hidden><pre><code>${esc(src)}</code></pre></div>`;
          const vb = $('svg', fig).viewBox.baseVal;
          if (vb && vb.width) $('svg', fig).style.maxWidth = `${vb.width}px`;
          const btn = $('button', fig);
          btn.addEventListener('click', () => {
            const open = btn.getAttribute('aria-expanded') !== 'true';
            btn.setAttribute('aria-expanded', String(open));
            btn.textContent = open ? '收起源码' : '查看源码';
            document.getElementById(id).hidden = !open;
          });
        } else {
          fig.className = 'diagram diagram--failed';
          fig.innerHTML = `<div class="callout" role="note">${icon('alert')}<div><strong>这张图没有渲染出来。</strong>Mermaid 源码有语法错误，下面保留原文。</div></div>
            <div class="diagram__source"><pre><code>${esc(src)}</code></pre></div>`;
        }
        pre.replaceWith(fig);
        continue;
      }
      const wrap = document.createElement('div');
      wrap.className = 'codeblock';
      wrap.innerHTML = `<div class="codeblock__head"><span>${esc(lang || '代码')}</span><button type="button" class="btn btn--quiet btn--sm copy-btn" aria-label="复制代码">${icon('copy')}<span>复制</span></button></div>`;
      pre.replaceWith(wrap);
      wrap.append(pre);
      bindCopy($('button', wrap), () => code.textContent.replace(/\n$/, ''));
    }

    let tableSeq = 0;
    for (const table of $$('table', container)) {
      const wrap = document.createElement('div');
      wrap.className = 'md-table';
      wrap.dataset.table = String(++tableSeq);
      table.replaceWith(wrap);
      wrap.append(table);
      const hint = document.createElement('p');
      hint.className = 'table-hint meta';
      hint.hidden = true;
      hint.textContent = '表格较宽，可以左右滚动查看其余列。';
      wrap.after(hint);
    }
    const checkTables = () => {
      for (const wrap of $$('.md-table', container)) {
        const over = wrap.scrollWidth > wrap.clientWidth + 1;
        wrap.nextElementSibling.hidden = !over;
        // 只有可滚动时才进 Tab 顺序，键盘用户能用方向键滚动
        if (over) {
          wrap.tabIndex = 0;
          wrap.setAttribute('role', 'region');
          wrap.setAttribute('aria-label', `表格 ${wrap.dataset.table}，可横向滚动`);
        } else {
          wrap.removeAttribute('tabindex');
          wrap.removeAttribute('role');
          wrap.removeAttribute('aria-label');
        }
      }
    };
    checkTables();
    window.addEventListener('resize', checkTables);

    for (const input of $$('li > input[type="checkbox"]', container)) input.parentElement.classList.add('task');

    let brokenSeq = 0;
    for (const span of $$('span.md-broken', container)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-broken';
      btn.id = `broken-${++brokenSeq}`;
      btn.dataset.reason = span.dataset.reason;
      btn.dataset.target = span.dataset.target;
      btn.dataset.wiki = String(!/\.md(#|$)/i.test(span.dataset.target));
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', 'broken-popover');
      btn.innerHTML = `${span.innerHTML}${icon('unlink')}<span class="visually-hidden">（断链：${esc(REASON[span.dataset.reason] || '未能解析')}）</span>`;
      span.replaceWith(btn);
    }
  }

  /* ---------- 本页目录与滚动高亮 ---------- */

  function tocItems(page) {
    return (page.toc || []).filter((h) => h.level === 2 || h.level === 3);
  }

  function tocList(items, withRelations) {
    return `<ul class="toc" role="list">${items
      .map((h) => `<li><a href="#${esc(h.anchor)}" data-level="${h.level}">${esc(h.title)}</a></li>`)
      .join('')}${withRelations ? '<li class="toc__extra"><a href="#relations" data-level="2">页面关系</a></li>' : ''}</ul>`;
  }

  function initScrollSpy() {
    const links = $$('.toc a');
    if (!links.length) return;
    const targets = Array.from(new Set(links.map((a) => a.getAttribute('href').slice(1))))
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    let ticking = false;
    function update() {
      ticking = false;
      let current = null;
      for (const t of targets) {
        if (t.getBoundingClientRect().top <= 96) current = t.id;
        else break;
      }
      for (const a of links) {
        if (a.getAttribute('href') === `#${current}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ---------- 页面关系、局部图、翻页 ---------- */

  function relRows(list, empty) {
    if (!list.length) return `<p class="rel__empty meta">${esc(empty)}</p>`;
    return `<ul role="list">${list
      .map((l) => {
        const p = pagesByPath.get(l.url) || {};
        return `<li><a href="${esc(pageHref(l.url))}">${typeDot(p.type)}<span class="rel__title">${esc(l.title)}</span></a></li>`;
      })
      .join('')}</ul>`;
  }

  function relationsHtml(page) {
    const broken = page.broken || [];
    const neighborCount = new Set([...(page.links || []), ...(page.backlinks || [])].map((l) => l.url)).size;
    const brokenHtml = broken.length
      ? `<div class="rel__head rel__head--sub"><h3>未能解析</h3><span class="meta">${broken.length}</span></div>
         <ul role="list">${broken
           .map(
             (b, i) =>
               `<li><a class="rel__broken" href="#broken-${i + 1}" data-jump-broken="broken-${i + 1}"><code>${esc(b.wiki ? `[[${b.target}]]` : b.target)}</code><span class="rel__reason">${esc(REASON[b.reason] || b.reason)}</span></a></li>`,
           )
           .join('')}</ul>`
      : '';
    return `
      <h2 class="h-section" id="relations-title">页面关系</h2>
      <div class="relations__lists">
        <div class="rel panel">
          <div class="rel__head"><h3>本页链接到</h3><span class="meta">${(page.links || []).length}</span></div>
          ${relRows(page.links || [], '本页没有链接到其他页面。')}
          ${brokenHtml}
        </div>
        <div class="rel panel">
          <div class="rel__head"><h3>被这些页面引用</h3><span class="meta">${(page.backlinks || []).length}</span></div>
          ${relRows(page.backlinks || [], '还没有页面链接到这里。')}
        </div>
      </div>
      ${
        neighborCount
          ? `<details class="localgraph panel" data-localgraph>
              <summary>${icon('chevron')}<span class="localgraph__title">本页关系图</span><span class="meta">${neighborCount} 个相邻页面</span></summary>
              <div class="localgraph__stage" data-localgraph-canvas></div>
              <p class="localgraph__note meta">中心是本页，箭头表示「链接到」；悬停看相邻关系，点节点进入页面，按住可拖动。同样的信息见上面两个列表。
                <a href="${esc(graphHref(page.path))}">在完整关系图中查看</a></p>
            </details>`
          : ''
      }`;
  }

  function initLocalGraph(page) {
    const details = $('[data-localgraph]');
    if (!details) return;
    const ids = new Set([page.path, ...(page.links || []).map((l) => l.url), ...(page.backlinks || []).map((l) => l.url)]);
    const deg = new Map();
    for (const [a, b] of D.graph.edges) {
      deg.set(a, (deg.get(a) || 0) + 1);
      deg.set(b, (deg.get(b) || 0) + 1);
    }
    let built = false;
    const build = () => {
      if (built || !details.open) return;
      built = true;
      window.WikiGraph.create($('[data-localgraph-canvas]', details), {
        mode: 'local',
        current: page.path,
        label: `${page.title} 的相邻页面关系图（与上方列表内容相同）`,
        nodes: [...ids].map((id) => {
          const p = pagesByPath.get(id);
          return { id, title: p.title, type: p.type, summary: p.summary, deg: deg.get(id) || 0 };
        }),
        edges: D.graph.edges.filter(([a, b]) => ids.has(a) && ids.has(b)),
        typeInfo,
        onOpen: (id) => {
          location.href = pageHref(id);
        },
      });
    };
    // 宽屏默认展开；手机默认收起，列表已经给出同样的信息
    details.open = window.matchMedia('(min-width: 721px)').matches;
    details.addEventListener('toggle', build);
    build();
  }

  function flatPages(items, out = []) {
    for (const item of items) {
      const p = pagesByPath.get(item.url);
      if (p && !p.directory) out.push(p);
      if (item.children) flatPages(item.children, out);
    }
    return out;
  }

  function pagerHtml(page) {
    const list = flatPages(D.navigation);
    const i = list.findIndex((p) => p.path === page.path);
    if (i < 0) return '';
    const prev = list[i - 1];
    const next = list[i + 1];
    if (!prev && !next) return '';
    const link = (p, rel, word) =>
      `<a href="${esc(pageHref(p.path))}" rel="${rel}"><span class="meta">${word}</span><span class="pager__title">${esc(p.title)}</span></a>`;
    return `<nav class="pager panel" aria-label="上一页与下一页">${prev ? link(prev, 'prev', '上一页') : '<span></span>'}${next ? link(next, 'next', '下一页') : ''}</nav>`;
  }

  /* ---------- 页面与目录页 ---------- */

  function crumbsHtml(page) {
    const items = [`<li><a href="${esc(pageHref(D.section.path))}">${esc(D.section.title)}</a></li>`];
    for (const a of ancestors(page.path)) items.push(`<li><a href="${esc(pageHref(a.path))}">${esc(a.title)}</a></li>`);
    if (page.path !== D.section.path) items.push(`<li aria-current="page">${esc(page.title)}</li>`);
    return `<nav aria-label="位置"><ol class="crumbs">${items.join('')}</ol></nav>`;
  }

  function renderPage(page, main) {
    const toc = tocItems(page);
    const backCount = (page.backlinks || []).length;
    main.innerHTML = `
      <header class="pagehead">
        ${crumbsHtml(page)}
        <h1 class="h-page">${esc(page.title)}</h1>
        <div class="pagehead__row">
          <div class="pagehead__facts">
            ${typeTag(page.type)}
            <a class="meta" href="#relations">${backCount ? `被 ${backCount} 个页面引用` : '还没有页面引用'}</a>
            ${(page.broken || []).length ? `<a class="meta" href="#relations">${page.broken.length} 处断链</a>` : ''}
          </div>
          <div class="pagehead__actions">
            <a class="btn" href="${esc(graphHref(page.path))}">${icon('graph')}<span>在图谱中查看</span></a>
            <a class="btn btn--quiet" href="${esc(markdownUrl(page.path))}" title="给 Agent 读的 Markdown 地址">${icon('markdown')}<span>Markdown</span></a>
          </div>
        </div>
      </header>
      ${toc.length ? `<details class="toc-inline panel"><summary>${icon('chevron')}本页目录</summary><nav aria-label="本页目录（折叠）">${tocList(toc, true)}</nav></details>` : ''}
      <div class="md">${rewriteHrefs(page.body_html)}</div>
      <section class="relations" id="relations" aria-labelledby="relations-title">${relationsHtml(page)}</section>
      ${pagerHtml(page)}`;
    enhanceBody($('.md', main), page);

    const rail = $('[data-rail]');
    if (rail && toc.length) {
      rail.innerHTML = `<div class="rail__head caption-head" id="rail-title">本页目录</div><nav aria-labelledby="rail-title">${tocList(toc, true)}</nav>`;
    }
    for (const a of $$('[data-jump-broken]', main)) {
      a.addEventListener('click', (e) => {
        const target = document.getElementById(a.dataset.jumpBroken);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ block: 'center' });
        target.focus({ preventScroll: true });
      });
    }
    initLocalGraph(page);
    initScrollSpy();
    const src = $('[data-foot-source]');
    if (src) src.innerHTML = `源文件 <code>${esc(page.source)}</code>`;
  }

  function childRow(item) {
    const p = pagesByPath.get(item.url) || {};
    if (p.directory) {
      const kids = item.children || [];
      return `<li class="childrow">
        <div class="childrow__title">${icon('folder')}<a href="${esc(pageHref(item.url))}">${esc(item.title)}</a></div>
        <div class="childrow__path">${esc(item.url)}</div>
        <p class="childrow__desc">目录，没有首页；包含 ${kids.length} 项：${kids.map((k) => esc(k.title)).join('、')}</p>
      </li>`;
    }
    return `<li class="childrow">
      <div class="childrow__title">${typeDot(p.type)}<a href="${esc(pageHref(item.url))}">${esc(item.title)}</a></div>
      <div class="childrow__path">${esc(item.url)}</div>
      ${p.summary ? `<p class="childrow__desc">${esc(p.summary)}</p>` : ''}
    </li>`;
  }

  function renderDirectory(page, main) {
    const kids = page.children || [];
    const isRoot = page.path === D.section.path;
    const title = isRoot ? D.section.title : page.title;
    main.innerHTML = `
      <header class="pagehead">
        ${crumbsHtml(page)}
        <h1 class="h-page">${esc(title)}</h1>
        <div class="pagehead__row">
          <p class="meta">这个目录没有首页（<code>index.md</code>），下面列出它的 ${kids.length} 个子项。</p>
          <div class="pagehead__actions">
            <a class="btn" href="${esc(graphHref())}">${icon('graph')}<span>在图谱中查看</span></a>
          </div>
        </div>
      </header>
      <ul class="childlist panel" role="list">${kids.map(childRow).join('')}</ul>`;
    const src = $('[data-foot-source]');
    if (src) src.innerHTML = `目录 <code>${esc(page.path)}</code>`;
  }

  function renderNotFound(path, main) {
    main.innerHTML = `
      <header class="pagehead">
        <nav aria-label="位置"><ol class="crumbs"><li><a href="${esc(pageHref(D.section.path))}">${esc(D.section.title)}</a></li></ol></nav>
        <h1 class="h-page">没有这个页面</h1>
      </header>
      <p>本分区里没有 <code>${esc(path)}</code>。可以从左侧目录或<a href="${esc(graphHref())}">关系图</a>找。</p>`;
  }

  function pageMain() {
    const params = new URLSearchParams(location.search);
    const path = params.get('p') || D.section.path;
    const page = pagesByPath.get(path);
    const main = $('#main');
    renderTree(path);
    const where = $('[data-subbar-where]');
    if (where) where.textContent = page ? [D.section.title, ...ancestors(path).map((a) => a.title), page.path === D.section.path ? null : page.title].filter(Boolean).join(' / ') : D.section.title;
    if (!page) {
      renderNotFound(path, main);
      document.title = `没有这个页面 - ${D.section.title} - ${SITE.title}`;
    } else if (page.directory) {
      renderDirectory(page, main);
      document.title = `${page.path === D.section.path ? D.section.title : page.title} - ${SITE.title}`;
    } else {
      renderPage(page, main);
      document.title = `${page.title} - ${D.section.title} - ${SITE.title}`;
    }
    initDrawer();
    initBrokenPopover();
    // 带锚点打开时，内容是脚本渲染的，需要在渲染后再跳一次（正式实现服务端直出，不需要）
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  }

  /* ---------- 启动 ---------- */

  applyTheme();
  initTopbar();
  initThemeMenu();
  if (document.body.dataset.page === 'page') pageMain();

  window.WikiShell = { D, SITE, esc, icon, typeInfo, typeDot, typeTag, pageHref, graphHref, siteUrl, pagesByPath, TYPE_ORDER, TYPES };
})();
