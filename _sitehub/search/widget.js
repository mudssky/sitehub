(() => {
  if (window.__sitehubStaticSearchLoaded) return;
  window.__sitehubStaticSearchLoaded = true;
  const script = document.currentScript || document.querySelector('script[data-sitehub-static-search]');
  const base = (script && script.getAttribute('data-sitehub-base')) || '';
  const searchBase = base + '/_sitehub/search/';

  const host = document.createElement('div');
  host.id = 'sitehub-static-search-host';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host { all: initial; font-family: system-ui, -apple-system, "Segoe UI", "PingFang SC", sans-serif; }
      .fab {
        position: fixed; right: 18px; bottom: 18px; z-index: 2147483000;
        display: inline-flex; align-items: center; gap: 6px;
        height: 36px; padding: 0 12px; border-radius: 999px;
        border: 1px solid #D1D9E0; background: #FFFFFF; color: #1F2328;
        font-size: 13px; font-weight: 500; cursor: pointer;
        box-shadow: 0 4px 14px rgba(31, 35, 40, 0.12);
      }
      .fab:hover { border-color: #1F6FEB; color: #1F6FEB; }
      .fab kbd {
        font: 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace;
        color: #59636E; background: #F4F5F7; border: 1px solid #E6EAEF;
        border-radius: 4px; padding: 2px 5px;
      }
      .backdrop {
        position: fixed; inset: 0; z-index: 2147483001;
        background: rgba(31, 35, 40, 0.45);
        display: none; align-items: flex-start; justify-content: center;
        padding: 8vh 16px 24px;
      }
      .backdrop.open { display: flex; }
      .dialog {
        width: min(680px, 100%); max-height: 78vh; display: flex; flex-direction: column;
        background: #FFFFFF; border: 1px solid #D1D9E0; border-radius: 10px;
        box-shadow: 0 18px 48px rgba(31, 35, 40, 0.24); overflow: hidden;
      }
      .head {
        display: flex; align-items: center; gap: 8px;
        padding: 12px 14px; border-bottom: 1px solid #E6EAEF;
      }
      .head input {
        flex: 1; border: 0; outline: 0; font-size: 15px; color: #1F2328; background: transparent;
      }
      .head button {
        border: 1px solid #D1D9E0; background: #F4F5F7; color: #59636E;
        border-radius: 6px; padding: 4px 8px; font-size: 12px; cursor: pointer;
      }
      .filters {
        display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 14px;
        border-bottom: 1px solid #E6EAEF; background: #FAFBFC;
      }
      .chip {
        border: 1px solid #D1D9E0; background: #FFFFFF; color: #59636E;
        border-radius: 999px; padding: 2px 9px; font-size: 12px; cursor: pointer;
      }
      .chip[aria-pressed="true"] { border-color: #1F6FEB; background: #1F6FEB; color: #FFFFFF; }
      .list { overflow: auto; list-style: none; margin: 0; padding: 0; }
      .item { padding: 11px 14px; border-bottom: 1px solid #E6EAEF; }
      .item:last-child { border-bottom: 0; }
      .item a { color: #1F6FEB; font-weight: 600; font-size: 14px; text-decoration: none; }
      .item a:hover { text-decoration: underline; }
      .meta { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
      .badge {
        font: 11px/1.3 ui-monospace, SFMono-Regular, Consolas, monospace;
        color: #59636E; background: #F4F5F7; border-radius: 4px; padding: 1px 6px;
      }
      .excerpt { margin: 4px 0 0; font-size: 12px; color: #59636E; line-height: 1.5; }
      .excerpt mark { background: #FFF2C2; color: #1F2328; padding: 0 2px; border-radius: 2px; }
      .foot {
        display: flex; justify-content: space-between; align-items: center;
        padding: 8px 14px; border-top: 1px solid #E6EAEF; background: #FAFBFC;
        font-size: 12px; color: #818B98;
      }
      .foot a { color: #1F6FEB; text-decoration: none; }
      .empty { padding: 20px 14px; text-align: center; color: #59636E; font-size: 13px; }
    </style>
    <button type="button" class="fab" aria-label="打开全站搜索"><span>全站搜索</span><kbd>Alt+K</kbd></button>
    <div class="backdrop" role="dialog" aria-modal="true" aria-label="全站搜索">
      <div class="dialog">
        <div class="head">
          <input type="search" placeholder="搜索全站所有分区（文档 / API / 组件 / Wiki）…" autocomplete="off" />
          <button type="button" class="close">Esc</button>
        </div>
        <div class="filters" hidden></div>
        <ul class="list"><li class="empty">输入关键词开始搜索</li></ul>
        <div class="foot">
          <span class="status">全站静态搜索</span>
          <a class="full-link" href="#">打开独立搜索页 ↗</a>
        </div>
      </div>
    </div>
  `;

  const fab = shadow.querySelector('.fab');
  const backdrop = shadow.querySelector('.backdrop');
  const input = shadow.querySelector('input');
  const closeBtn = shadow.querySelector('.close');
  const filtersEl = shadow.querySelector('.filters');
  const listEl = shadow.querySelector('.list');
  const statusEl = shadow.querySelector('.status');
  const fullLink = shadow.querySelector('.full-link');
  fullLink.href = searchBase;

  let loaded = false;
  let manifest = null;
  let pagefind = null;
  let jsonRecords = null;
  let activeSection = '';

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  async function ensureLoaded() {
    if (loaded) return;
    loaded = true;
    statusEl.textContent = '正在加载全站索引…';
    const res = await fetch(searchBase + 'manifest.json');
    manifest = await res.json();
    const sections = manifest.sections || [];
    if (sections.length > 1) {
      filtersEl.hidden = false;
      const items = [{ label: '全部', value: '' }, ...sections.map((s) => ({ label: s.title || s.path, value: s.title || s.path }))];
      for (const item of items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip';
        btn.textContent = item.label;
        btn.setAttribute('aria-pressed', String(activeSection === item.value));
        btn.addEventListener('click', () => {
          activeSection = item.value;
          for (const child of filtersEl.children) child.setAttribute('aria-pressed', String(child === btn));
          void run();
        });
        filtersEl.appendChild(btn);
      }
    }
    if (manifest.engine === 'pagefind') {
      pagefind = await import(searchBase + 'pagefind/pagefind.js');
      if (typeof pagefind.options === 'function') await pagefind.options({ baseUrl: '/' });
      if (typeof pagefind.init === 'function') await pagefind.init();
    } else if (manifest.engine === 'json') {
      const idx = await fetch(searchBase + 'index.json');
      jsonRecords = await idx.json();
    }
    statusEl.textContent = '已就绪 · ' + (manifest.document_count || 0) + ' 条文档';
  }

  async function run() {
    const q = input.value.trim();
    fullLink.href = q ? searchBase + '?q=' + encodeURIComponent(q) : searchBase;
    if (!q) {
      listEl.innerHTML = '<li class="empty">输入关键词开始搜索</li>';
      return;
    }
    try {
      await ensureLoaded();
      let items = [];
      if (pagefind) {
        const opts = activeSection ? { filters: { section: [activeSection] } } : {};
        const res = await pagefind.search(q, opts);
        const loadedRows = await Promise.all(res.results.slice(0, 20).map((r) => r.data()));
        items = loadedRows.map((d) => ({
          url: d.url,
          title: (d.meta && d.meta.title) || d.url,
          section: (d.meta && (d.meta.section_title || d.meta.section)) || '',
          excerptHtml: d.excerpt || '',
        }));
      } else if (jsonRecords) {
        const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
        for (const rec of jsonRecords) {
          const sec = rec.section_title || rec.section || '';
          if (activeSection && sec !== activeSection) continue;
          const hay = ((rec.title || '') + ' ' + (rec.summary || '') + ' ' + (rec.content || '')).toLowerCase();
          if (!terms.every((t) => hay.includes(t))) continue;
          items.push({ url: rec.url, title: rec.title || rec.url, section: sec, excerpt: (rec.summary || rec.content || '').slice(0, 150) });
          if (items.length >= 20) break;
        }
      }
      statusEl.textContent = '找到 ' + items.length + ' 条结果';
      if (items.length === 0) {
        listEl.innerHTML = '<li class="empty">无匹配结果</li>';
        return;
      }
      listEl.innerHTML = items.map((item) =>
        '<li class="item">' +
          '<div class="meta">' +
            '<a href="' + esc(item.url) + '">' + esc(item.title) + '</a>' +
            (item.section ? '<span class="badge">' + esc(item.section) + '</span>' : '') +
          '</div>' +
          '<p class="excerpt">' + (item.excerptHtml || esc(item.excerpt || '')) + '</p>' +
        '</li>'
      ).join('');
    } catch (err) {
      statusEl.textContent = '检索失败：' + (err && err.message ? err.message : String(err));
    }
  }

  function open() {
    backdrop.classList.add('open');
    void ensureLoaded().catch((err) => {
      statusEl.textContent = '加载失败：' + (err && err.message ? err.message : String(err));
    });
    setTimeout(() => input.focus(), 0);
  }
  function close() { backdrop.classList.remove('open'); }

  fab.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { void run(); }, 120); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      close();
      return;
    }
    if ((e.altKey || (e.shiftKey && (e.ctrlKey || e.metaKey))) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) close();
      else open();
    }
  });
  document.body.appendChild(host);
})();
