/*
 * sitehub 门户原型的交互：外观（预设 + 明暗）、快捷键、复制、各页面用示例数据渲染。
 * 正式实现见 README 的组件清单；这里只为评审时能点、能切、能用键盘走一遍。
 */
(function () {
  'use strict';

  const D = window.SITEHUB;
  const root = document.documentElement;
  const KEY_PRESET = 'sitehub:preset';
  const KEY_MODE = 'sitehub:mode';
  const NOW = new Date(D.now).getTime();
  const sitesByName = new Map(D.sites.map((s) => [s.name, s]));

  /* ---------- 小工具 ---------- */

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  function icon(name, extra = '') {
    return `<svg class="icon ${extra}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  }

  function relTime(iso) {
    const t = new Date(iso).getTime();
    const min = Math.round((NOW - t) / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return `${min} 分钟前`;
    const h = Math.round(min / 60);
    if (h < 24) return `${h} 小时前`;
    const d = Math.round(h / 24);
    if (d === 1) return '昨天';
    return `${d} 天前`;
  }

  function absTime(iso) {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  const timeEl = (iso, cls = '') =>
    `<time class="${cls}" datetime="${esc(iso)}" title="${absTime(iso)}">${relTime(iso)}</time>`;

  const fmtNum = (n) => n.toLocaleString('zh-CN');
  const fmtBytes = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
  const host = (name) => `${name}.${D.baseDomain}`;
  const siteUrl = (name, path = '/') => `https://${host(name)}${path}`;
  const apiUrl = (p) => `${D.publicUrl}${p}`;

  const TYPES = {
    starlight: { label: 'Starlight 文档', icon: 'book' },
    storybook: { label: 'Storybook 组件', icon: 'grid' },
    openapi: { label: 'OpenAPI 接口', icon: 'braces' },
    html: { label: '通用 HTML', icon: 'window' },
  };
  const KINDS = {
    page: { label: '页面', icon: 'doc' },
    heading: { label: '标题', icon: 'hash' },
    component: { label: '组件', icon: 'grid' },
    operation: { label: '接口', icon: 'braces' },
  };
  const STATUS = { indexed: '已索引', indexing: '索引中', failed: '索引失败' };

  const releaseOf = (site, id) => site.releases.find((r) => r.id === id);
  const currentRelease = (site) => releaseOf(site, site.current);
  /** 搜索里能查到的文档数：当前版本索引失败时，索引里保留的是上一版本的文档。 */
  const searchableDocs = (site) => {
    const cur = currentRelease(site);
    if (cur.indexStatus === 'indexed') return cur.docs;
    const prev = site.releases.find((r) => r !== cur && r.indexStatus === 'indexed');
    return prev ? prev.docs : 0;
  };
  const sectionOf = (doc) => {
    const site = sitesByName.get(doc.site);
    return site.sections.find((s) => s.path === doc.section) || site.sections[0];
  };

  /*
   * Agent 可读地址（design.md 第 4、6 节）：都在站点子域名下，由 sitehub 的生成内容叠加层返回。
   * - 站点目录 /llms.txt；分区清单 <分区路径>llms.txt；页面 Markdown <页面路径>.md，
   *   目录式地址（以 / 结尾）加 index.html.md，与 llms.txt 规范「同址加 .md」一致。
   * - 根分区 "/" 没有独立清单：它的页面列表内联在站点目录 /llms.txt 里，其他分区只给链接（2026-10-14 定稿）。
   * - 组件、Storybook 文档页与接口没有可加 .md 的文件路径，Markdown 用 <分区路径>components/<id>.md、<分区路径>docs/<id>.md
   *   与 <分区路径>operations/<operationId 或 method-path>.md（2026-10-14 定稿）。
   */
  const TYPE_LIST = { starlight: '页面列表', html: '页面列表', storybook: '组件清单', openapi: '接口清单' };

  /** 分区清单地址；只有一个分区、或根分区（内联在站点目录里）时就是站点目录 /llms.txt。 */
  function sectionLlmsPath(site, sec) {
    if (site.sections.length === 1 || sec.path === '/') return '/llms.txt';
    return `${sec.path}llms.txt`;
  }

  function markdownPath(doc) {
    // Storybook 的条目（组件与 MDX 文档页）地址是 ?path=/docs/<id>，没有可加 .md 的文件路径
    if (doc.path.includes('?path=/docs/')) {
      const id = doc.path.split('/docs/')[1].replace('--docs', '');
      return `${doc.section}${doc.kind === 'component' ? 'components' : 'docs'}/${id}.md`;
    }
    if (doc.kind === 'operation') {
      return `${doc.section}operations/${doc.method.toLowerCase()}${doc.title.replace(/[{}]/g, '').replace(/\//g, '-')}.md`;
    }
    const file = doc.path.endsWith('/') ? `${doc.path}index.html` : doc.path;
    return `${file}.md${doc.anchor ? `#${doc.anchor}` : ''}`;
  }

  const markdownUrl = (doc) => siteUrl(doc.site, markdownPath(doc));

  const firstSentence = (text) => (text.match(/^[^。；]+[。；]?/) || [text])[0].replace(/；$/, '。');

  /** 站点目录（②）：多分区时只列分区；单分区时直接输出分区清单（③）。 */
  function siteDirectoryText(site) {
    if (site.sections.length === 1) return sectionListText(site, site.sections[0]);
    return [
      `# ${site.title}`,
      '',
      `> ${site.description}`,
      '',
      `本站有 ${site.sections.length} 个分区；根分区的页面直接列在下方，其他分区各有清单。页面的 Markdown 在页面地址后加 .md。`,
      '',
      '## 分区',
      '',
      ...site.sections
        .filter((sec) => sec.path !== '/')
        .map(
          (sec) =>
            `- [${sec.title}](${siteUrl(site.name, sectionLlmsPath(site, sec))}): ${TYPES[sec.type].label}，${TYPE_LIST[sec.type]}。${sec.description || ''}`,
        ),
      // 根分区没有独立清单地址：页面列表直接内联在站点目录里（去掉清单自己的 H1）
      ...site.sections
        .filter((sec) => sec.path === '/')
        .flatMap((sec) => ['', `## ${sec.title}`, '', ...sectionListText(site, sec).split('\n').slice(2).map((l) => (l.startsWith('## ') ? `#${l}` : l))]),
    ].join('\n');
  }

  /** 分区清单（③）：按类型生成；条目按层级首项分组。 */
  function sectionListText(site, sec) {
    const docs = D.documents.filter((d) => d.site === site.name && d.section === sec.path && d.kind !== 'heading');
    const groups = new Map();
    for (const d of docs) {
      const g = d.hierarchy[0];
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(d);
    }
    const out = [`# ${site.title}：${sec.title}`, ''];
    if (sec.type === 'openapi') {
      out.push(`OpenAPI 规范：${siteUrl(site.name, sec.spec)}`, '', `> ${sec.description}。每个接口的 Markdown 含参数、请求体与响应摘要。`, '');
    } else if (sec.type === 'storybook') {
      out.push(`> ${sec.description}。选组件前先读这份清单；每个组件的 Markdown 含 props 表与 story 列表。`, '');
    } else {
      out.push(`> ${sec.description}。`, '');
    }
    for (const [g, ds] of groups) {
      out.push(`## ${g}`, '');
      for (const d of ds) {
        if (d.kind === 'operation') out.push(`- [${d.method} ${d.title}](${markdownUrl(d)}): ${d.hierarchy.at(-1)}`);
        else if (d.kind === 'component') out.push(`- [${d.title}](${markdownUrl(d)}): ${d.when || firstSentence(d.content)}`);
        else out.push(`- [${d.title}](${markdownUrl(d)}): ${firstSentence(d.content)}`);
      }
      out.push('');
    }
    out.push(`（示例只列出原型数据里的条目；实际清单包含该分区全部 ${sec.docs} 篇。）`);
    return out.join('\n');
  }

  const docUrl = (doc) => siteUrl(doc.site, doc.path + (doc.anchor ? `#${doc.anchor}` : ''));

  /* ---------- 图标 ---------- */

  const SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
  <symbol id="i-logo" viewBox="0 0 20 20"><rect x="1.5" y="1.5" width="7" height="7" rx="1.5" fill="currentColor" stroke="none"/><rect x="11.5" y="1.5" width="7" height="7" rx="1.5"/><rect x="1.5" y="11.5" width="7" height="7" rx="1.5"/><rect x="11.5" y="11.5" width="7" height="7" rx="1.5"/></symbol>
  <symbol id="i-search" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.75"/><path d="M10.5 10.5 14 14"/></symbol>
  <symbol id="i-book" viewBox="0 0 16 16"><path d="M1.75 3.25c2-.9 4.1-.8 6.25.6 2.15-1.4 4.25-1.5 6.25-.6v9.5c-2-.9-4.1-.8-6.25.6-2.15-1.4-4.25-1.5-6.25-.6z"/><path d="M8 3.85v9.5"/></symbol>
  <symbol id="i-grid" viewBox="0 0 16 16"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></symbol>
  <symbol id="i-braces" viewBox="0 0 16 16"><path d="M5.5 2.25c-1.4 0-2 .6-2 1.9v1.6c0 1.1-.5 1.8-1.75 2.25C3 8.45 3.5 9.15 3.5 10.25v1.6c0 1.3.6 1.9 2 1.9"/><path d="M10.5 2.25c1.4 0 2 .6 2 1.9v1.6c0 1.1.5 1.8 1.75 2.25-1.25.45-1.75 1.15-1.75 2.25v1.6c0 1.3-.6 1.9-2 1.9"/></symbol>
  <symbol id="i-window" viewBox="0 0 16 16"><rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.5"/><path d="M1.75 5.75h12.5"/></symbol>
  <symbol id="i-doc" viewBox="0 0 16 16"><path d="M3.75 1.75h5.5l3 3v9.5h-8.5z"/><path d="M9.25 1.75v3h3M6 8.25h4M6 10.75h4"/></symbol>
  <symbol id="i-hash" viewBox="0 0 16 16"><path d="M6.25 2.5 5 13.5M11 2.5 9.75 13.5M2.75 5.75h11M2.25 10.25h11"/></symbol>
  <symbol id="i-copy" viewBox="0 0 16 16"><rect x="5.25" y="5.25" width="8.5" height="8.5" rx="1.5"/><path d="M10.75 5.25v-2a1 1 0 0 0-1-1h-6.5a1 1 0 0 0-1 1v6.5a1 1 0 0 0 1 1h2"/></symbol>
  <symbol id="i-check" viewBox="0 0 16 16"><path d="m3 8.5 3.25 3.25L13 5"/></symbol>
  <symbol id="i-contrast" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25"/><path d="M8 1.75v12.5a6.25 6.25 0 0 0 0-12.5z" fill="currentColor"/></symbol>
  <symbol id="i-alert" viewBox="0 0 16 16"><path d="M8 1.75 14.5 13.5h-13z"/><path d="M8 6.25v3.25M8 11.6v.05"/></symbol>
  <symbol id="i-filter" viewBox="0 0 16 16"><path d="M2 3.5h12M4.5 8h7M7 12.5h2"/></symbol>
  <symbol id="i-external" viewBox="0 0 16 16"><path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M11.5 9.5v3.25a.75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75v-7.5a.75.75 0 0 1 .75-.75H6.5"/></symbol>
</svg>`;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- 外观：预设与明暗 ---------- */

  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const presetNames = D.presets.map((p) => p.name);

  function storedPreset() {
    const p = localStorage.getItem(KEY_PRESET);
    return presetNames.includes(p) ? p : root.dataset.defaultPreset || D.defaultPreset;
  }

  function storedMode() {
    const m = localStorage.getItem(KEY_MODE);
    return m === 'light' || m === 'dark' ? m : 'system';
  }

  /** 与 head 里首帧脚本同一套规则；切换只改 html 上的两个属性，页面不重新渲染。 */
  function applyTheme() {
    const mode = storedMode();
    root.dataset.themePreset = storedPreset();
    root.dataset.theme = mode === 'system' ? (mql.matches ? 'dark' : 'light') : mode;
  }

  mql.addEventListener('change', () => {
    if (storedMode() === 'system') applyTheme();
  });

  /**
   * 单选分段控件：role=radiogroup 内的 role=radio 按钮，左右键移动并选中（WAI-ARIA radio group 模式）。
   * onChange 收到按钮的 data-value。
   */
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

  function segmentedHtml(label, options, value) {
    return `<div class="segmented" role="radiogroup" aria-label="${esc(label)}">${options
      .map(
        ([v, l]) =>
          `<button type="button" role="radio" data-value="${esc(v)}" aria-checked="${v === value}" tabindex="${v === value ? 0 : -1}">${esc(l)}</button>`,
      )
      .join('')}</div>`;
  }

  function initThemeMenu() {
    const menu = $('[data-theme-menu]');
    if (!menu) return;
    const btn = $('button', menu);
    const panel = $('.theme-panel', menu);
    const preset = storedPreset();
    panel.innerHTML = `
      <fieldset>
        <legend>主题预设</legend>
        ${D.presets
          .map(
            (p) => `<label class="preset-opt"><input type="radio" name="theme-preset" value="${p.name}" ${p.name === preset ? 'checked' : ''}>
              <span>${esc(p.label)}${p.name === D.defaultPreset ? '（默认）' : ''}<small>${esc(p.note)}</small></span></label>`,
          )
          .join('')}
      </fieldset>
      <fieldset>
        <legend>明暗</legend>
        ${segmentedHtml('明暗', [['light', '浅色'], ['dark', '深色'], ['system', '跟随系统']], storedMode())}
      </fieldset>
      <p class="theme-panel__note">只保存在这个浏览器里。</p>`;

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

    const open = (focus) => {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      if (focus) $('input:checked', panel)?.focus();
    };
    const close = (focusBtn) => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => (panel.hidden ? open(true) : close(false)));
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

  /* ---------- 快捷键：/ 与 Ctrl+K（⌘K）聚焦搜索 ---------- */

  function isEditable(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  document.addEventListener('keydown', (e) => {
    const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditable(e.target);
    const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
    if (!slash && !ctrlK) return;
    const input = $$('[data-search-input]').find((el) => el.offsetParent !== null);
    e.preventDefault();
    if (input) {
      input.focus();
      input.select();
    } else {
      location.href = 'search.html';
    }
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
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  /** 复制按钮：data-copy 直接给值，或 data-copy-target 指向一个元素取其文本。 */
  const copyBtn = (value, label = '复制') =>
    `<button type="button" class="btn btn--quiet copy-btn" data-copy="${esc(value)}" aria-label="${esc(label)}">${icon('copy')}<span>复制</span></button>`;

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy], [data-copy-target]');
    if (!b) return;
    const text = b.dataset.copy ?? $(b.dataset.copyTarget)?.textContent ?? '';
    const ok = await copyText(text);
    if (!ok) return;
    const span = $('span', b);
    b.dataset.copied = 'true';
    $('use', b)?.setAttribute('href', '#i-check');
    if (span) span.textContent = '已复制';
    live.textContent = '已复制到剪贴板';
    clearTimeout(b._t);
    b._t = setTimeout(() => {
      b.dataset.copied = 'false';
      $('use', b)?.setAttribute('href', '#i-copy');
      if (span) span.textContent = '复制';
    }, 1600);
  });

  /** 一行可复制的地址；display 可省略协议等前缀，复制的始终是完整 value。 */
  const copyLine = (value, label, display = value) =>
    `<div class="copyline"><code title="${esc(value)}">${esc(display)}</code>${copyBtn(value, label)}</div>`;

  /* ---------- 共用片段 ---------- */

  const statusHtml = (status, extra = '') =>
    `<span class="status status--${status}">${STATUS[status]}${extra}</span>`;

  const tagsHtml = (tags) => `<span class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</span>`;

  function sectionChips(site) {
    return `<ul class="sections" aria-label="分区">${site.sections
      .map(
        (s) =>
          `<li><a class="secchip" href="${siteUrl(site.name, s.path)}" title="内容来源：${TYPES[s.type].label}">${icon(TYPES[s.type].icon)}<span>${esc(s.title)}</span><span class="visually-hidden">（${TYPES[s.type].label}）</span><code>${esc(s.path)}</code></a></li>`,
      )
      .join('')}</ul>`;
  }

  function siteErrorCallout(site) {
    if (site.indexStatus !== 'failed') return '';
    const prev = releaseOf(site, site.fallbackRelease);
    return `<div class="callout siterow__error" role="note">${icon('alert')}<div><strong>最新版本索引失败。</strong>站点照常访问，搜索结果暂用上一版本 <code>${esc(prev.revision)}</code>。<br><span class="muted">${esc(site.indexError)}</span></div></div>`;
  }

  /* ---------- 页面：门户 ---------- */

  function portalPage() {
    const params = new URLSearchParams(location.search);
    const allTags = [...new Set(D.sites.flatMap((s) => s.tags))];
    let tag = allTags.includes(params.get('tag')) ? params.get('tag') : '';
    let view = params.get('view') === 'tags' ? 'tags' : 'list';

    $('[data-stat="sites"]').textContent = D.sites.length;
    $('[data-stat="docs"]').textContent = fmtNum(D.sites.reduce((n, s) => n + searchableDocs(s), 0));

    const tools = $('[data-dir-tools]');
    tools.innerHTML = `
      ${segmentedHtml('按标签筛选', [['', '全部'], ...allTags.map((t) => [t, t])], tag)}
      ${segmentedHtml('排列方式', [['list', '列表'], ['tags', '按标签分组']], view)}`;
    const [tagGroup, viewGroup] = $$('.segmented', tools);
    /* 分区名称由站点自定，图标固定对应 type（决定 sitehub 用哪个提取器），图例只说明图标。 */
    $('[data-dir-legend]').innerHTML = `分区名称由各站点在 sitehub.json 里自定，图标表示内容来源：${Object.values(TYPES)
      .map((t) => `<span class="dirlegend__item">${icon(t.icon)}${t.label}</span>`)
      .join('')}`;

    const sync = () => {
      const p = new URLSearchParams();
      if (tag) p.set('tag', tag);
      if (view === 'tags') p.set('view', 'tags');
      history.replaceState(null, '', `${location.pathname}${p.size ? `?${p}` : ''}`);
      render();
    };
    bindSegmented(tagGroup, (v) => {
      tag = v;
      sync();
    });
    bindSegmented(viewGroup, (v) => {
      view = v;
      sync();
    });

    function row(site) {
      const cur = currentRelease(site);
      return `<article class="siterow" aria-labelledby="t-${site.name}">
        <div class="siterow__name"><a href="site.html?site=${site.name}" tabindex="-1" aria-hidden="true">${esc(site.name)}</a></div>
        <div class="siterow__main">
          <div class="siterow__title"><h3 id="t-${site.name}"><a href="site.html?site=${site.name}">${esc(site.title)}</a></h3>${tagsHtml(site.tags)}</div>
          <p class="siterow__desc">${esc(site.description)}</p>
          ${sectionChips(site)}
          ${siteErrorCallout(site)}
        </div>
        <div class="siterow__release">
          <span class="rev-line"><span class="visually-hidden">当前版本</span><span class="rev">${esc(cur.revision)}</span>${cur.dirty ? '<span class="flag flag--dirty" title="含未提交的改动">dirty</span>' : ''}</span>
          ${timeEl(cur.publishedAt, 'meta')}
          ${statusHtml(site.indexStatus)}
        </div>
      </article>`;
    }

    const cols = `<div class="dirlist__cols" aria-hidden="true"><span><code>站点名</code></span><span><code>.${esc(D.baseDomain)}</code></span><span>当前版本</span></div>`;

    function render() {
      const list = $('[data-directory]');
      const sites = D.sites.filter((s) => !tag || s.tags.includes(tag));
      $('[data-stat="shown"]').textContent = tag ? `${sites.length} / ${D.sites.length}` : String(D.sites.length);
      if (view === 'list') {
        list.innerHTML = `<div class="dirlist panel">${cols}${sites.map(row).join('') || '<p class="empty">没有带这个标签的站点。</p>'}</div>`;
        return;
      }
      const groups = (tag ? [tag] : allTags).map((t) => [t, sites.filter((s) => s.tags.includes(t))]);
      list.innerHTML = groups
        .map(
          ([t, ss]) => `<section class="dirlist panel taggroup" aria-labelledby="g-${esc(t)}">
            <h3 class="taggroup__title" id="g-${esc(t)}">${esc(t)}<span>${ss.length} 个站点</span></h3>${ss.map(row).join('')}</section>`,
        )
        .join('');
    }
    render();

    // 侧栏：Agent 入口与最近发布
    const short = (u) => u.replace(/^https?:\/\//, '');
    $('[data-agent-quick]').innerHTML = `${copyLine(apiUrl('/mcp'), '复制 MCP 地址', short(apiUrl('/mcp')))}${copyLine(apiUrl('/llms.txt'), '复制 llms.txt 地址', short(apiUrl('/llms.txt')))}`;
    const recent = D.sites
      .flatMap((s) => s.releases.map((r) => ({ site: s, r })))
      .sort((a, b) => new Date(b.r.publishedAt) - new Date(a.r.publishedAt))
      .slice(0, 6);
    $('[data-feed]').innerHTML = recent
      .map(
        ({ site, r }) => `<li data-status="${r.indexStatus}">
          <div class="feed__top"><a class="feed__site" href="site.html?site=${site.name}">${esc(site.name)}</a><span class="rev">${esc(r.revision)}</span>${timeEl(r.publishedAt)}</div>
          <span class="feed__msg">${esc(r.message)}${r.indexStatus === 'failed' ? '，索引失败' : r.indexStatus === 'indexing' ? '，索引中' : ''}</span>
        </li>`,
      )
      .join('');
  }

  /* ---------- 页面：搜索 ---------- */

  function searchPage() {
    const params = new URLSearchParams(location.search);
    const state = {
      q: params.get('q') || '',
      site: new Set(params.getAll('site')),
      type: new Set(params.getAll('type')),
      kind: new Set(params.getAll('kind')),
      view: params.get('view') === 'mixed' ? 'mixed' : 'group',
    };

    const input = $('#q');
    input.value = state.q;
    const filtersEl = $('#filters');
    const resultsEl = $('[data-results]');
    const countEl = $('[data-count]');

    const viewHost = $('[data-view]');
    viewHost.innerHTML = segmentedHtml('结果排列', [['group', '按站点分组'], ['mixed', '混排']], state.view);
    bindSegmented($('.segmented', viewHost), (v) => {
      state.view = v;
      update();
    });

    const toggle = $('.filters-toggle');
    toggle.addEventListener('click', () => {
      const collapsed = filtersEl.dataset.collapsed === 'true';
      filtersEl.dataset.collapsed = String(!collapsed);
      toggle.setAttribute('aria-expanded', String(collapsed));
    });

    const terms = () => state.q.toLowerCase().split(/\s+/).filter(Boolean);

    /** 简化的打分：标题命中权重最高，其次层级，再次正文；全部词都要命中。 */
    function match(doc, ts) {
      const site = sitesByName.get(doc.site);
      const title = `${doc.method || ''} ${doc.title}`.toLowerCase();
      const hier = doc.hierarchy.join(' ').toLowerCase();
      const body = doc.content.toLowerCase();
      const all = `${title} ${hier} ${body} ${site.title.toLowerCase()} ${doc.site}`;
      if (!ts.every((t) => all.includes(t))) return 0;
      let score = 0;
      for (const t of ts) score += (title.includes(t) ? 10 : 0) + (hier.includes(t) ? 4 : 0) + (body.includes(t) ? 1 : 0);
      return score;
    }

    function highlight(text, ts) {
      if (!ts.length) return esc(text);
      const lower = text.toLowerCase();
      const marks = new Array(text.length).fill(false);
      for (const t of ts) {
        let i = lower.indexOf(t);
        while (i !== -1) {
          for (let k = i; k < i + t.length; k++) marks[k] = true;
          i = lower.indexOf(t, i + t.length);
        }
      }
      let out = '';
      let open = false;
      for (let i = 0; i < text.length; i++) {
        if (marks[i] && !open) {
          out += '<mark>';
          open = true;
        }
        if (!marks[i] && open) {
          out += '</mark>';
          open = false;
        }
        out += esc(text[i]);
      }
      return open ? `${out}</mark>` : out;
    }

    function snippet(text, ts) {
      const lower = text.toLowerCase();
      const idx = Math.min(...ts.map((t) => lower.indexOf(t)).filter((i) => i >= 0), Infinity);
      if (idx === Infinity || text.length <= 110) return highlight(text, ts);
      const start = Math.max(0, idx - 36);
      const part = text.slice(start, start + 110);
      return `${start > 0 ? '…' : ''}${highlight(part, ts)}${start + 110 < text.length ? '…' : ''}`;
    }

    const passes = (doc, skip) =>
      (skip === 'site' || !state.site.size || state.site.has(doc.site)) &&
      (skip === 'type' || !state.type.size || state.type.has(sectionOf(doc).type)) &&
      (skip === 'kind' || !state.kind.size || state.kind.has(doc.kind));

    function facet(name, legend, entries, matched) {
      const counts = new Map();
      for (const { doc } of matched.filter((m) => passes(m.doc, name))) {
        const key = name === 'site' ? doc.site : name === 'type' ? sectionOf(doc).type : doc.kind;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      return `<fieldset><legend>${legend}</legend>${entries
        .map(([value, label, ic]) => {
          const n = counts.get(value) || 0;
          return `<label class="facet" data-zero="${n === 0}"><input type="checkbox" name="${name}" value="${esc(value)}" ${state[name].has(value) ? 'checked' : ''}>${ic ? icon(ic) : ''}<span class="facet__label">${esc(label)}</span><span class="facet__count">${n}</span></label>`;
        })
        .join('')}</fieldset>`;
    }

    function renderFilters(matched) {
      const active = state.site.size + state.type.size + state.kind.size;
      const focused = document.activeElement?.closest?.('#filters') ? document.activeElement : null;
      const focusKey = focused ? `${focused.name}=${focused.value}` : null;
      filtersEl.innerHTML = `
        ${facet('site', '站点', D.sites.map((s) => [s.name, s.name]), matched)}
        ${facet('type', '内容来源', Object.entries(TYPES).map(([k, v]) => [k, v.label, v.icon]), matched)}
        ${facet('kind', '结果类型', Object.entries(KINDS).map(([k, v]) => [k, v.label, v.icon]), matched)}
        ${active ? `<button type="button" class="btn btn--quiet filters__clear" data-clear>清除 ${active} 个筛选</button>` : ''}`;
      if (focusKey) $$('input', filtersEl).find((i) => `${i.name}=${i.value}` === focusKey)?.focus();
      toggle.querySelector('[data-active]').textContent = active ? `（${active}）` : '';
    }

    filtersEl.addEventListener('change', (e) => {
      const i = e.target;
      if (i.checked) state[i.name].add(i.value);
      else state[i.name].delete(i.value);
      update();
    });
    filtersEl.addEventListener('click', (e) => {
      if (!e.target.closest('[data-clear]')) return;
      state.site.clear();
      state.type.clear();
      state.kind.clear();
      update();
      input.focus();
    });

    function hitHtml(doc, ts, withSite) {
      const site = sitesByName.get(doc.site);
      const sec = sectionOf(doc);
      const crumbs = [];
      if (withSite) crumbs.push(`<li><span class="crumbs__site">${esc(site.title)}</span></li>`);
      if (site.sections.length > 1 || !withSite) crumbs.push(`<li>${esc(sec.title)}</li>`);
      // 层级末项就是标题本身（接口的末项是摘要，显示在标题行），不重复；与分区同名的首项也跳过
      const trail = doc.hierarchy.slice(0, -1).filter((h, i) => !(i === 0 && h === sec.title));
      for (const h of trail) crumbs.push(`<li>${highlight(h, ts)}</li>`);
      const methodBadge = (cls) => `<span class="method ${cls}" data-method="${doc.method}">${doc.method}</span>`;
      const kindCell =
        doc.kind === 'operation'
          ? `${methodBadge('')}${icon('braces', 'hit__kind-alt')}`
          : icon(KINDS[doc.kind].icon);
      const title =
        doc.kind === 'operation'
          ? `${methodBadge('hit__method-inline')}<code>${highlight(doc.title, ts)}</code><span class="hit__summary">${highlight(doc.hierarchy.at(-1), ts)}</span>`
          : `<span class="hit__name">${highlight(doc.title, ts)}</span>`;
      return `<li class="hit">
        <div class="hit__kind" title="${KINDS[doc.kind].label}">${kindCell}</div>
        <div class="hit__body">
          <a class="hit__title" href="${esc(docUrl(doc))}" data-hit>${title}</a>
          <ol class="crumbs" aria-label="位置">${crumbs.join('')}</ol>
          <p class="hit__snippet">${snippet(doc.content, ts)}</p>
          <p class="hit__foot"><span>${KINDS[doc.kind].label}</span><a href="${esc(markdownUrl(doc))}">Markdown</a>${doc.stale && withSite ? '<span>来自上一版本的索引</span>' : ''}</p>
        </div>
      </li>`;
    }

    const hrefWith = (patch) => {
      const p = new URLSearchParams({ q: state.q });
      for (const [k, v] of Object.entries(patch)) p.append(k, v);
      return `search.html?${p}`;
    };

    function renderResults(matched) {
      const ts = terms();
      const hits = matched.filter((m) => passes(m.doc));
      if (!state.q.trim()) {
        countEl.innerHTML = '输入关键词，搜索全部站点的页面、标题、组件和接口。';
        resultsEl.innerHTML = `<div class="noresult"><p>常用的查法：</p><ul class="reasons">
          <li>找组件：<a href="search.html?q=Button&kind=component">Button</a>，先看别的项目有没有现成的</li>
          <li>找接口：<a href="search.html?q=releases&kind=operation">releases</a>，看它在哪个服务</li>
          <li>找设计决定：<a href="search.html?q=主题">主题</a></li></ul></div>`;
        return;
      }
      const siteCount = new Set(hits.map((h) => h.doc.site)).size;
      countEl.innerHTML = `「<strong>${esc(state.q)}</strong>」共 <strong>${hits.length}</strong> 条结果${hits.length ? `，来自 ${siteCount} 个站点` : ''}`;
      if (!hits.length) {
        const filtered = state.site.size + state.type.size + state.kind.size;
        resultsEl.innerHTML = `<div class="noresult"><p>没有匹配「${esc(state.q)}」的内容。</p><ul class="reasons">
          ${filtered ? `<li>当前有筛选条件，<button type="button" class="btn btn--quiet" data-clear-inline>清除筛选</button>后再看。</li>` : ''}
          <li>换一个更短的词，或用组件名、接口路径里的一段。</li>
          <li>站点刚发布时索引需要几秒；索引失败的站点在<a href="index.html">站点目录</a>里有标记。</li></ul></div>`;
        $('[data-clear-inline]', resultsEl)?.addEventListener('click', () => {
          state.site.clear();
          state.type.clear();
          state.kind.clear();
          update();
        });
        return;
      }
      if (state.view === 'mixed') {
        resultsEl.innerHTML = `<ol class="hits">${hits.map((h) => hitHtml(h.doc, ts, true)).join('')}</ol>`;
        return;
      }
      const groups = new Map();
      for (const h of hits) {
        if (!groups.has(h.doc.site)) groups.set(h.doc.site, []);
        groups.get(h.doc.site).push(h);
      }
      resultsEl.innerHTML = [...groups]
        .map(([name, hs]) => {
          const site = sitesByName.get(name);
          const prev = site.fallbackRelease && releaseOf(site, site.fallbackRelease);
          const cur = currentRelease(site);
          return `<section class="hitgroup" aria-labelledby="hg-${name}">
            <div class="hitgroup__head"><h2 id="hg-${name}"><a href="site.html?site=${name}">${esc(site.title)}</a></h2><code>${esc(name)}</code>
              <span class="meta">${hs.length} 条</span>${state.site.size === 1 && state.site.has(name) ? '' : `<a class="meta" href="${hrefWith({ site: name })}">只看这个站点</a>`}</div>
            ${prev ? `<div class="callout" role="note">${icon('alert')}<span>最新版本 <code>${esc(cur.revision)}</code> 索引失败，下面的结果来自上一版本 <code>${esc(prev.revision)}</code>。</span></div>` : ''}
            <ol class="hits">${hs.map((h) => hitHtml(h.doc, ts, false)).join('')}</ol></section>`;
        })
        .join('');
    }

    function update(push = false) {
      const p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      for (const k of ['site', 'type', 'kind']) for (const v of state[k]) p.append(k, v);
      if (state.view === 'mixed') p.set('view', 'mixed');
      history[push ? 'pushState' : 'replaceState'](null, '', `${location.pathname}${p.size ? `?${p}` : ''}`);
      document.title = state.q ? `${state.q} 的搜索结果 - sitehub` : '搜索 - sitehub';
      const ts = terms();
      const matched = ts.length
        ? D.documents
            .map((doc) => ({ doc, score: match(doc, ts) }))
            .filter((m) => m.score > 0)
            .sort((a, b) => b.score - a.score)
        : [];
      renderFilters(matched);
      renderResults(matched);
    }

    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.q = input.value;
        update();
      }, 80);
    });
    $('[data-search-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      state.q = input.value;
      update(true);
      $('[data-hit]')?.focus();
    });

    // 键盘：搜索框 ↓ 进入结果，结果间 ↑↓ 移动，Esc 回到搜索框
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        const first = $('[data-hit]');
        if (first) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    resultsEl.addEventListener('keydown', (e) => {
      const hits = $$('[data-hit]', resultsEl);
      const i = hits.indexOf(document.activeElement);
      if (i === -1) return;
      if (e.key === 'ArrowDown' && hits[i + 1]) {
        e.preventDefault();
        hits[i + 1].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        (hits[i - 1] || input).focus();
      } else if (e.key === 'Escape') {
        input.focus();
      }
    });

    update();
  }

  /* ---------- 页面：站点详情 ---------- */

  function sitePage() {
    const name = new URLSearchParams(location.search).get('site') || 'lifeops-dev';
    const site = sitesByName.get(name);
    if (!site) {
      location.replace(`404.html?host=${encodeURIComponent(name)}`);
      return;
    }
    document.title = `${site.title} - sitehub`;
    const cur = currentRelease(site);
    const rollbackTarget = site.releases.find((r) => r !== cur && new Date(r.publishedAt) < new Date(cur.publishedAt));
    const totalDocs = site.sections.reduce((n, s) => n + s.docs, 0);

    $('[data-site-crumb]').textContent = site.name;
    $('[data-site-head]').innerHTML = `
      <div class="sitehead__text">
        <h1 class="h-page">${esc(site.title)}</h1>
        <p class="sitehead__host"><strong>${esc(site.name)}</strong>.${esc(D.baseDomain)}</p>
        <p class="muted">${esc(site.description)}</p>
        ${tagsHtml(site.tags)}
      </div>
      <div class="sitehead__actions">
        <a class="btn btn--primary" href="${siteUrl(site.name)}">${icon('external')}打开站点</a>
        <a class="btn" href="search.html?site=${site.name}">${icon('search')}在本站搜索</a>
      </div>`;

    $('[data-facts]').innerHTML = `
      <div><dt>当前版本</dt><dd><span class="rev">${esc(cur.revision)}</span>${cur.dirty ? '<span class="flag flag--dirty">dirty</span>' : ''}</dd></div>
      <div><dt>发布时间</dt><dd>${timeEl(cur.publishedAt)}</dd></div>
      <div><dt>搜索索引</dt><dd>${statusHtml(site.indexStatus)}<span class="meta">${fmtNum(searchableDocs(site))} 篇</span></dd></div>
      <div><dt>产物</dt><dd>${fmtNum(cur.files)} 个文件<span class="meta">${fmtBytes(cur.bytes)}</span></dd></div>`;

    $('[data-site-error]').innerHTML = siteErrorCallout(site);

    $('[data-sections-note]').textContent =
      site.manifest === false ? '产物里没有 sitehub.json，整站按通用 HTML 提取。' : '由产物根目录的 sitehub.json 声明：路径与名称由站点自定，内容来源决定 sitehub 怎样提取与生成清单。';
    $('[data-sections]').innerHTML = `<table class="table table--stack">
      <thead><tr><th scope="col">路径</th><th scope="col">名称</th><th scope="col">内容来源</th><th scope="col" class="num">文档</th></tr></thead>
      <tbody>${site.sections
        .map(
          (s) => `<tr>
          <td><a href="${siteUrl(site.name, s.path)}"><code>${esc(s.path)}</code></a></td>
          <td>${esc(s.title)}</td>
          <td><span class="typecell">${icon(TYPES[s.type].icon)}${TYPES[s.type].label}</span></td>
          <td class="num">${s.docs ? fmtNum(s.docs) : '<span class="muted">未提取</span>'}</td></tr>`,
        )
        .join('')}</tbody>
      <tfoot class="visually-hidden"><tr><td colspan="4">共 ${totalDocs} 篇</td></tr></tfoot></table>`;

    $('[data-history]').innerHTML = site.releases
      .map((r) => {
        const isCur = r === cur;
        return `<li data-current="${isCur}" data-status="${r.indexStatus}">
          <div class="history__top"><span class="rev">${esc(r.revision)}</span>
            ${r.dirty ? '<span class="flag flag--dirty" title="构建时工作区有未提交的改动">dirty</span>' : ''}
            ${isCur ? '<span class="flag flag--current">当前</span>' : ''}
            ${r === rollbackTarget ? '<span class="flag flag--outline" title="sitehub release rollback 会激活这个版本">回滚目标</span>' : ''}
            ${statusHtml(r.indexStatus)}</div>
          ${timeEl(r.publishedAt)}
          <p class="history__msg">${esc(r.message)}</p>
          <p class="history__meta"><span>${r.docs ? `${fmtNum(r.docs)} 篇文档` : '无索引文档'}</span><span>${fmtNum(r.files)} 个文件，${fmtBytes(r.bytes)}</span><span>由 ${esc(r.by)} 发布</span></p>
          ${r.indexStatus === 'failed' ? `<div class="callout" role="note">${icon('alert')}<span>${esc(r.indexError)}</span></div>` : ''}
        </li>`;
      })
      .join('');
    $('[data-cli]').innerHTML = `回滚与激活用 CLI：<code>sitehub release rollback ${esc(site.name)}</code>`;

    const multi = site.sections.length > 1;
    const sample = D.documents.find((d) => d.site === site.name && d.kind === 'page') || D.documents.find((d) => d.site === site.name);
    const listSec = site.sections.find((x) => x.type === 'storybook') || site.sections.find((x) => x.path !== '/') || site.sections[0];
    const mcp = multi
      ? `{\n  "name": "section_overview",\n  "arguments": {\n    "site": "${site.name}",\n    "section": "${listSec.path}"\n  }\n}`
      : `{\n  "name": "site_overview",\n  "arguments": {\n    "site": "${site.name}"\n  }\n}`;
    $('[data-site-agent]').innerHTML = `
      <div><h3>站点 llms.txt</h3><p>${
        multi
          ? `站点目录，只列 ${site.sections.length} 个分区；每个分区有自己的清单。`
          : `只有一个分区，站点目录直接给出${TYPE_LIST[site.sections[0].type]}。`
      }下面的地址都在 <code>${esc(host(site.name))}</code> 下，复制得到完整地址。</p></div>
      ${copyLine(siteUrl(site.name, '/llms.txt'), '复制站点 llms.txt 地址', '/llms.txt')}
      ${
        multi
          ? `<div><h3>分区清单</h3><p>按类型生成：页面列表、组件清单或接口清单。</p></div>
             <ul class="endpoints">${site.sections
               .map(
                 (sec) =>
                   `<li><span class="meta">${esc(sec.title)}，${TYPE_LIST[sec.type]}</span>${copyLine(siteUrl(site.name, sectionLlmsPath(site, sec)), `复制${sec.title}清单地址`, sectionLlmsPath(site, sec))}</li>`,
               )
               .join('')}</ul>`
          : ''
      }
      ${site.indexStatus === 'failed' ? '<p>最新版本内容处理失败，新分区的清单还没有生成；修正后重新发布即可。</p>' : ''}
      ${
        sample
          ? `<div><h3>页面 Markdown</h3><p>在页面地址后加 <code>.md</code>，以 <code>/</code> 结尾的地址加 <code>index.html.md</code>。</p></div>
             ${copyLine(markdownUrl({ ...sample, anchor: undefined }), '复制 Markdown 地址示例', markdownPath({ ...sample, anchor: undefined }))}`
          : ''
      }
      <div><h3>MCP</h3><p>在已接入 sitehub 的 Agent 里读${multi ? '一个分区的清单' : '本站目录'}：</p></div>
      <div class="snippet"><div class="snippet__head"><span>调用 <code>${multi ? 'section_overview' : 'site_overview'}</code></span>${copyBtn(mcp, '复制 MCP 调用示例')}</div><pre><code>${esc(mcp)}</code></pre></div>
      <p><a href="agents.html">还没接入？查看各客户端的配置方法</a></p>`;
  }

  /* ---------- 页面：Agent 接入 ---------- */

  function agentsPage() {
    for (const el of $$('[data-mcp-url]')) el.innerHTML = copyLine(apiUrl('/mcp'), '复制 MCP 地址');

    // 代码片段统一加复制按钮
    for (const s of $$('.snippet[data-copyable]')) {
      const code = $('pre code', s).textContent;
      $('.snippet__head', s).insertAdjacentHTML('beforeend', copyBtn(code, `复制 ${$('.snippet__head', s).textContent.trim()}`));
    }

    // 往下一层的示例：lifeops-dev 的站点目录与两个分区清单（标签页，先生成再统一绑定）
    const ex = sitesByName.get('lifeops-dev');
    const exItems = [
      ['site', '站点目录', '/llms.txt', siteDirectoryText(ex)],
      ...ex.sections
        .filter((sec) => sec.path !== '/')
        .map((sec) => [sec.type, `${sec.title}清单`, sectionLlmsPath(ex, sec), sectionListText(ex, sec)]),
    ];
    $('[data-llms-examples]').innerHTML = `
      <div class="tablist" role="tablist" aria-label="lifeops-dev 的 llms.txt 示例">${exItems
        .map(
          ([id, label, path], i) =>
            `<button type="button" role="tab" id="ex-tab-${id}" aria-controls="ex-panel-${id}" aria-selected="${i === 0}" ${i ? 'tabindex="-1"' : ''}>${label} <code>${esc(path)}</code></button>`,
        )
        .join('')}</div>
      ${exItems
        .map(
          ([id, , path, text], i) => `<div class="tabpanel" role="tabpanel" id="ex-panel-${id}" aria-labelledby="ex-tab-${id}" ${i ? 'hidden' : ''}>
            <div class="snippet snippet--wrap"><div class="snippet__head"><code>${esc(host(ex.name) + path)}</code>${copyBtn(siteUrl(ex.name, path), `复制 ${path} 地址`)}</div><pre><code>${esc(text)}</code></pre></div></div>`,
        )
        .join('')}`;

    // Tabs（WAI-ARIA tabs：左右键切换，自动激活）
    for (const tabs of $$('[data-tabs]')) {
      const list = $('[role="tablist"]', tabs);
      const btns = $$('[role="tab"]', list);
      const activate = (b, focus) => {
        for (const x of btns) {
          const on = x === b;
          x.setAttribute('aria-selected', String(on));
          x.tabIndex = on ? 0 : -1;
          $(`#${x.getAttribute('aria-controls')}`).hidden = !on;
        }
        if (focus) b.focus();
      };
      btns.forEach((b, i) => {
        b.addEventListener('click', () => activate(b, false));
        b.addEventListener('keydown', (e) => {
          const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (n) {
            e.preventDefault();
            activate(btns[(i + n + btns.length) % btns.length], true);
          }
        });
      });
    }

    // 总目录（①）预览：只列站点，不出现任何页面
    const preview = [
      '# sitehub',
      '',
      `> ${D.baseDomain} 上的 ${D.sites.length} 个文档站点。这里只是目录：站点的 llms.txt 列出分区，分区的 llms.txt 列出页面、组件或接口。`,
      '',
      `MCP：${apiUrl('/mcp')}（只读，无需 token）。先 list_sites，再 site_overview、section_overview，或直接 search_docs。`,
      '',
      '## 站点',
      '',
      ...D.sites.map((s) => `- [${s.title}](${siteUrl(s.name, '/llms.txt')}): ${s.description} 站点地址：${siteUrl(s.name)}`),
    ].join('\n');
    $('[data-llms-preview]').textContent = preview;
    $('[data-llms-global]').innerHTML = copyLine(apiUrl('/llms.txt'), '复制总目录地址');
  }

  /* ---------- 页面：404 ---------- */

  function notFoundPage() {
    const wanted = (new URLSearchParams(location.search).get('host') || 'lifeops-docs').toLowerCase();
    $('[data-host]').innerHTML = `<del>${esc(wanted)}</del>.${esc(D.baseDomain)}`;
    document.title = `没有 ${wanted} 这个站点 - sitehub`;

    // 相近的站点：共同前缀 + 编辑距离的粗略排序，只为给出可点的去处
    const dist = (a, b) => {
      const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
      for (let j = 1; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++)
        for (let j = 1; j <= b.length; j++)
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return dp[a.length][b.length];
    };
    const near = D.sites
      .map((s) => ({ s, d: dist(wanted, s.name) - (s.name.split('-')[0] === wanted.split('-')[0] ? 4 : 0) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    $('[data-near]').innerHTML = near
      .map(
        ({ s }) =>
          `<li><a href="site.html?site=${s.name}"><code>${esc(s.name)}</code><span>${esc(s.title)}</span></a></li>`,
      )
      .join('');
  }

  /* ---------- 启动 ---------- */

  initThemeMenu();
  const pages = { portal: portalPage, search: searchPage, site: sitePage, agents: agentsPage, notfound: notFoundPage };
  /* 视觉稿 v2（search-ui.js）：复用这里的工具函数，替换搜索页、增强首页与站点页 */
  const api = {
    D, $, $$, esc, icon, timeEl, sitesByName, TYPES, KINDS, sectionOf, docUrl, markdownUrl, siteUrl, host,
    copyBtn, copyLine, segmentedHtml, bindSegmented, searchableDocs, releaseOf, currentRelease, fmtNum, live,
  };
  if (window.SITEHUB_V2) Object.assign(pages, window.SITEHUB_V2(api, { ...pages }));
  pages[document.body.dataset.page]?.();
})();
