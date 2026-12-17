import{a as e,i as t,n,o as r,r as i}from"./page.BVI4ZzVK.js";import{n as a,t as o}from"./engine.DnQwnShP.js";import{DIRECTION_LABEL as s,byDegree as c,degree as l,direction as u,indexGraph as d,matchesQuery as f,neighbors as p,typesPresent as m}from"./model.BviK6W8U.js";function h(h,g,_){let v=d(_),y=e=>a(g.types,e),b=[...v.nodes.values()],x=new URLSearchParams(location.search).get(`focus`),S=new Set,C=g.section.title;h.innerHTML=`
    <header class="graphhead">
      <nav aria-label="位置"><ol class="crumbs"><li><a href="${t(g.section.path)}">${t(C)}</a></li><li aria-current="page">关系图</li></ol></nav>
      <h1 class="h-page">${t(C)} 关系图</h1>
      <p class="meta">${b.length} 个页面、${v.edges.length} 条链接（含 <code>[[双链]]</code> 与普通 <code>.md</code> 链接）。颜色和形状表示页面类型（front matter 的 <code>type</code>）。</p>
    </header>
    <div class="graphtools">
      <div class="searchbox" role="search">
        ${e(`search`)}
        <label class="visually-hidden" for="graph-q">在图中查找页面</label>
        <input id="graph-q" type="search" autocomplete="off" placeholder="在图中查找页面" data-search-input>
      </div>
      <div class="legend" role="group" aria-label="页面类型（点按隐藏或显示）">
        ${m(b,g.typeOrder).map(e=>{let n=b.filter(t=>t.type===e).length;return`<button type="button" class="legend__item" aria-pressed="true" data-type="${t(e)}">${r(y(e))}${t(y(e).label)}<span class="legend__count">${n}</span></button>`}).join(``)}
      </div>
      <div class="graphtools__end">
        <div class="btngroup" role="group" aria-label="缩放">
          <button type="button" class="btn btn--icon" data-zoom="out" aria-label="缩小">${e(`minus`)}</button>
          <button type="button" class="btn btn--icon" data-zoom="in" aria-label="放大">${e(`plus`)}</button>
          <button type="button" class="btn" data-zoom="fit">${e(`fit`)}<span>适应窗口</span></button>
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
    </div>`;let w=n(`#graph-q`,h),T=o(n(`[data-graph]`,h),{mode:`full`,label:`${C} 的页面关系图，共 ${b.length} 个页面；侧栏的页面列表给出同样的信息`,nodes:b,edges:v.edges,typeInfo:y,degree:e=>l(v,e),onSelect:E,onOpen:e=>{location.href=e}});function E(e){let a=n(`[data-nodecard]`,h);for(let t of i(`[data-pick]`,h))t.setAttribute(`aria-pressed`,String(t.dataset.pick===e));let o=new URL(location.href);e?o.searchParams.set(`focus`,e):o.searchParams.delete(`focus`),history.replaceState(null,``,o);let l=e?v.nodes.get(e):void 0;if(!e||!l){a.innerHTML=`
        <h2 class="caption-head">选中的页面</h2>
        <p>从下面的列表选一页，图里会高亮它和相邻页面，这里显示摘要。</p>
        <p class="meta">在图里悬停节点看相邻关系，点击节点直接进入页面；触屏上第一次点按选中，再点一次进入。</p>`;return}let d=c(v,[...p(v,e)].map(e=>v.nodes.get(e))),f=y(l.type);a.innerHTML=`
      <div><span class="typetag" title="front matter type: ${t(l.type||`（无）`)}">${r(f)}${t(f.label)}</span></div>
      <h2 class="nodecard__title">${t(l.title)}</h2>
      <p class="nodecard__path">${t(l.path)}</p>
      ${l.summary?`<p>${t(l.summary)}</p>`:``}
      <p class="nodecard__counts meta"><span>链接到 ${v.out.get(e)?.size??0} 页</span><span>被 ${v.in.get(e)?.size??0} 页引用</span></p>
      <div class="nodecard__actions">
        <a class="btn btn--primary" href="${t(e)}">打开页面</a>
        <button type="button" class="btn" data-clear>取消选中</button>
      </div>
      ${d.length?`<div class="nodecard__neighbors"><h3 class="caption-head">相邻页面</h3><ul role="list">${d.map(n=>`<li><button type="button" data-near="${t(n.path)}">${r(y(n.type))}<span>${t(n.title)}</span><span class="nodecard__dir">${s[u(v,e,n.path)]}</span></button></li>`).join(``)}</ul></div>`:`<p class="meta">这一页没有链接，也没有被引用。</p>`}`,n(`[data-clear]`,a)?.addEventListener(`click`,()=>T.select(null));for(let e of i(`[data-near]`,a))e.addEventListener(`click`,()=>T.select(e.dataset.near??null,{center:!0}))}function D(){return c(v,b.filter(e=>!S.has(e.type)&&f(e,w.value)))}function O(e){let a=n(`[data-pagelist]`,h);a.innerHTML=e.length?e.map(e=>`<li><button type="button" data-pick="${t(e.path)}" aria-pressed="${T.selected===e.path}">${r(y(e.type))}<span>${t(e.title)}</span><span class="pagelist__deg">${l(v,e.path)}</span></button></li>`).join(``):`<li><p class="rel__empty meta">没有匹配的页面。</p></li>`;for(let e of i(`[data-pick]`,a))e.addEventListener(`click`,()=>T.select(e.dataset.pick??null,{center:!0}))}function k(){T.setVisible(e=>!S.has(e.type)&&f(e,w.value));let e=D();return O(e),e}w.addEventListener(`input`,k),w.addEventListener(`keydown`,e=>{if(e.key!==`Enter`)return;let t=k()[0];t&&(T.select(t.path,{center:!0}),n(`[data-pick="${CSS.escape(t.path)}"]`,h)?.focus())});for(let e of i(`.legend__item`,h))e.addEventListener(`click`,()=>{let t=e.getAttribute(`aria-pressed`)!==`true`;e.setAttribute(`aria-pressed`,String(t));let n=e.dataset.type??``;t?S.delete(n):S.add(n),k()});for(let e of i(`[data-zoom]`,h))e.addEventListener(`click`,()=>{e.dataset.zoom===`in`?T.zoomBy(1.25):e.dataset.zoom===`out`?T.zoomBy(.8):T.fit()});O(D());let A=x&&v.nodes.has(x)?x:null;T.select(A,{center:A!==null}),document.addEventListener(`keydown`,e=>{let t=e.target;e.key===`Escape`&&T.selected&&!t?.closest(`input`)&&T.select(null)}),document.title=`关系图 - ${C} - ${g.site.title}`}export{h as mountView};