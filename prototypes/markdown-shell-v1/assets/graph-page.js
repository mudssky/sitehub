/*
 * 分区关系图页（原型 graph.html，正式地址建议 /wiki/?view=graph&focus=<页面>，见 design-notes）。
 * 头部：标题、规模、OpenWiki 原样导出入口；工具条：查找、类型图例兼筛选、缩放；
 * 主体：图（graph.js）+ 侧栏（选中页面的摘要与相邻页、全部页面列表——同时是键盘与读屏可用的「表格视图」）。
 * 选中状态写进地址栏 ?focus=，可以直接分享「图里看某一页」。
 */
(function () {
  'use strict';

  if (document.body.dataset.page !== 'graph') return;
  const S = window.WikiShell;
  const { D, esc, icon, typeInfo, typeDot, typeTag, pageHref, siteUrl, pagesByPath } = S;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  const pages = D.pages.filter((p) => !p.directory);
  const outDeg = new Map();
  const inDeg = new Map();
  for (const [a, b] of D.graph.edges) {
    outDeg.set(a, (outDeg.get(a) || 0) + 1);
    inDeg.set(b, (inDeg.get(b) || 0) + 1);
  }
  const deg = (id) => (outDeg.get(id) || 0) + (inDeg.get(id) || 0);

  const params = new URLSearchParams(location.search);
  const focus = params.get('focus');

  /* ---------- 头部与工具条 ---------- */

  const typesPresent = S.TYPE_ORDER.filter((t) => pages.some((p) => p.type === t)).concat(
    [...new Set(pages.map((p) => p.type))].filter((t) => !S.TYPE_ORDER.includes(t)),
  );
  const hiddenTypes = new Set();

  const main = $('#main');
  main.innerHTML = `
    <header class="graphhead">
      <nav aria-label="位置"><ol class="crumbs"><li><a href="${esc(pageHref(D.section.path))}">${esc(D.section.title)}</a></li><li aria-current="page">关系图</li></ol></nav>
      <div class="graphhead__row">
        <h1 class="h-page">${esc(D.section.title)} 关系图</h1>
        <a class="meta" href="${esc(siteUrl(D.section.graphExport))}">${icon('external')} OpenWiki 原样导出的图谱</a>
      </div>
      <p class="meta">${pages.length} 个页面、${D.graph.edges.length} 条链接（含 <code>[[双链]]</code> 与普通 <code>.md</code> 链接）。颜色和形状表示页面类型（front matter 的 <code>type</code>）。</p>
    </header>
    <div class="graphtools">
      <div class="searchbox" role="search">
        ${icon('search')}
        <label class="visually-hidden" for="graph-q">在图中查找页面</label>
        <input id="graph-q" type="search" autocomplete="off" placeholder="在图中查找页面" data-search-input>
      </div>
      <div class="legend" role="group" aria-label="页面类型（点按隐藏或显示）">
        ${typesPresent
          .map((t) => {
            const n = pages.filter((p) => p.type === t).length;
            return `<button type="button" class="legend__item" aria-pressed="true" data-type="${esc(t)}">${typeDot(t)}${esc(typeInfo(t).label)}<span class="legend__count">${n}</span></button>`;
          })
          .join('')}
      </div>
      <div class="graphtools__end">
        <div class="btngroup" role="group" aria-label="缩放">
          <button type="button" class="btn btn--icon" data-zoom="out" aria-label="缩小">${icon('minus')}</button>
          <button type="button" class="btn btn--icon" data-zoom="in" aria-label="放大">${icon('plus')}</button>
          <button type="button" class="btn" data-zoom="fit">${icon('fit')}<span>适应窗口</span></button>
        </div>
      </div>
    </div>
    <div class="graphbody">
      <div class="graphstage panel">
        <div class="graphstage__canvas" data-graph></div>
        <p class="graphstage__hint meta" aria-hidden="true">悬停看相邻页，点击节点进入页面；拖动空白处平移，滚轮缩放</p>
      </div>
      <aside class="graphside" aria-label="选中的页面与页面列表">
        <section class="nodecard panel" aria-live="polite" data-nodecard></section>
        <section class="pagelist panel" aria-labelledby="pagelist-title">
          <div class="pagelist__head"><h2 class="caption-head" id="pagelist-title">全部页面（按链接数）</h2></div>
          <ul role="list" data-pagelist></ul>
        </section>
      </aside>
    </div>`;

  /* ---------- 图 ---------- */

  const graph = window.WikiGraph.create($('[data-graph]'), {
    mode: 'full',
    label: `${D.section.title} 的页面关系图，共 ${pages.length} 个页面；侧栏的页面列表给出同样的信息`,
    nodes: pages.map((p) => ({ id: p.path, title: p.title, type: p.type, summary: p.summary, deg: deg(p.path) })),
    edges: D.graph.edges,
    typeInfo,
    onSelect: renderCard,
    onOpen: (id) => {
      location.href = pageHref(id);
    },
  });

  /* ---------- 侧栏 ---------- */

  function renderCard(id) {
    const card = $('[data-nodecard]');
    for (const b of $$('[data-pick]')) b.setAttribute('aria-pressed', String(b.dataset.pick === id));
    const url = new URL(location.href);
    if (id) url.searchParams.set('focus', id);
    else url.searchParams.delete('focus');
    history.replaceState(null, '', url);
    if (!id) {
      card.innerHTML = `
        <h2 class="caption-head">选中的页面</h2>
        <p>从下面的列表选一页，图里会高亮它和相邻页面，这里显示摘要。</p>
        <p class="meta">在图里悬停节点看相邻关系，点击节点直接进入页面；触屏上第一次点按选中，再点一次进入。</p>`;
      return;
    }
    const p = pagesByPath.get(id);
    const out = new Set(D.graph.edges.filter(([a]) => a === id).map(([, b]) => b));
    const inn = new Set(D.graph.edges.filter(([, b]) => b === id).map(([a]) => a));
    const near = [...new Set([...out, ...inn])].sort((a, b) => deg(b) - deg(a));
    const dir = (n) => (out.has(n) && inn.has(n) ? '互相链接' : out.has(n) ? '链接到' : '被引用');
    card.innerHTML = `
      <div>${typeTag(p.type)}</div>
      <h2 class="nodecard__title">${esc(p.title)}</h2>
      <p class="nodecard__path">${esc(p.path)}</p>
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
      <p class="nodecard__counts meta"><span>链接到 ${out.size} 页</span><span>被 ${inn.size} 页引用</span>${(p.broken || []).length ? `<span>${p.broken.length} 处断链</span>` : ''}</p>
      <div class="nodecard__actions">
        <a class="btn btn--primary" href="${esc(pageHref(id))}">打开页面</a>
        <button type="button" class="btn" data-clear>取消选中</button>
      </div>
      ${
        near.length
          ? `<div class="nodecard__neighbors"><h3 class="caption-head">相邻页面</h3><ul role="list">${near
              .map((n) => {
                const q = pagesByPath.get(n);
                return `<li><button type="button" data-near="${esc(n)}">${typeDot(q.type)}<span>${esc(q.title)}</span><span class="nodecard__dir">${dir(n)}</span></button></li>`;
              })
              .join('')}</ul></div>`
          : '<p class="meta">这一页没有链接，也没有被引用。</p>'
      }`;
    $('[data-clear]', card).addEventListener('click', () => graph.select(null));
    for (const b of $$('[data-near]', card)) b.addEventListener('click', () => graph.select(b.dataset.near, { center: true }));
  }

  function renderList() {
    const q = $('#graph-q').value.trim().toLowerCase();
    const list = pages
      .filter((p) => !hiddenTypes.has(p.type))
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.path.toLowerCase().includes(q))
      .sort((a, b) => deg(b.path) - deg(a.path) || (a.title < b.title ? -1 : 1));
    $('[data-pagelist]').innerHTML = list.length
      ? list
          .map(
            (p) =>
              `<li><button type="button" data-pick="${esc(p.path)}" aria-pressed="${graph.selected === p.path}">${typeDot(p.type)}<span>${esc(p.title)}</span><span class="pagelist__deg">${deg(p.path)}</span></button></li>`,
          )
          .join('')
      : '<li><p class="rel__empty meta">没有匹配的页面。</p></li>';
    for (const b of $$('[data-pick]')) b.addEventListener('click', () => graph.select(b.dataset.pick, { center: true }));
    return list;
  }

  function applyFilter() {
    const q = $('#graph-q').value.trim().toLowerCase();
    graph.setVisible((n) => !hiddenTypes.has(n.type) && (!q || n.title.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)));
    return renderList();
  }

  $('#graph-q').addEventListener('input', applyFilter);
  $('#graph-q').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const list = applyFilter();
      if (list[0]) {
        graph.select(list[0].path, { center: true });
        $(`[data-pick="${CSS.escape(list[0].path)}"]`)?.focus();
      }
    }
  });
  for (const b of $$('.legend__item')) {
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      if (on) hiddenTypes.delete(b.dataset.type);
      else hiddenTypes.add(b.dataset.type);
      applyFilter();
    });
  }
  for (const b of $$('[data-zoom]')) {
    b.addEventListener('click', () => {
      if (b.dataset.zoom === 'in') graph.zoomBy(1.25);
      else if (b.dataset.zoom === 'out') graph.zoomBy(0.8);
      else graph.fit();
    });
  }

  renderList();
  graph.select(focus && pagesByPath.has(focus) ? focus : null, { center: Boolean(focus) });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && graph.selected && !e.target.closest('input')) graph.select(null);
  });
  document.title = `关系图 - ${D.section.title} - ${S.SITE.title}`;
})();
