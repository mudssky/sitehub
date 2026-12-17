#!/usr/bin/env node
/*
 * 原型数据生成器：把样本 Markdown 预渲染成 assets/data.js。
 *
 * 用法（在仓库任意位置）：node tools/gen-data.cjs
 * 无依赖；原型本身不需要构建，只有改了样本内容时才需要重跑。
 *
 * 目标是模拟后端 adapter/markdown 的输出（MarkdownPage：Path、Title、BodyHTML、TOC、Backlinks、Children、Directory），
 * 而不是实现一个完整的 CommonMark 解析器。与后端一致的地方：
 * - 页面地址是目录式 canonical URL（foo.md → /wiki/foo/），无 index 的目录只有 Children。
 * - 标题 anchor 用后端 slug 规则（小写，保留字母、数字、_、-，空白变 -，重复加 -1、-2）。
 * - 普通 .md 链接与 [[双链]] 都解析；目标缺失、标题不存在都记为诊断。
 * - 目录按 order（样本里没有）再按标题字节序排序。
 * - 原始 HTML 按 goldmark 默认行为省略（块级整块省略，行内只去掉标签保留文字）。
 * 原型新增（后端当前没有，design-notes 列为数据缺口）：
 * - BodyHTML 里的断链输出成 <span class="md-broken" data-reason data-target>，后端现在只输出纯文本。
 * - 页面带 type（front matter）、summary（首段）、links（出链），分区带 graph（节点与边）。
 * 样本清理（样本由 MDX 转换而来，不属于后端行为）：去掉 JSX 的 style={{…}}，
 * 卡片组件留下的 4 空格缩进段落取消缩进，<h2 id="x">标题</h2> 转成带固定 anchor 的二级标题。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const PROTO = path.resolve(__dirname, '..');
const SAMPLE = path.resolve(PROTO, '..', 'sample-wiki');
const EXTRA = path.resolve(PROTO, 'content');
const OUT = path.resolve(PROTO, 'assets', 'data.js');
const PREFIX = '/wiki/';

/* ---------- 读取源文件 ---------- */

function walk(dir, base = '') {
  const out = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    if (fs.statSync(full).isDirectory()) out.push(...walk(full, rel));
    else if (name.endsWith('.md')) out.push({ rel, text: fs.readFileSync(full, 'utf8') });
  }
  return out;
}

const sources = [...walk(SAMPLE), ...walk(EXTRA)];

/* ---------- 工具 ---------- */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 后端 slug：extract.go slug() 的同一规则。 */
function slug(s) {
  let b = '';
  for (const ch of s.toLowerCase()) {
    if (/[\p{L}\p{N}_-]/u.test(ch)) b += ch;
    else if (/\s/u.test(ch)) b += '-';
  }
  return b || 'heading';
}

const fold = (s) => s.toLowerCase();

function stripFront(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m) return { front: {}, body: text };
  const front = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z_]+):\s*(.*)$/.exec(line);
    if (kv) front[kv[1]] = kv[2].trim();
  }
  return { front, body: text.slice(m[0].length) };
}

/** 样本清理：只处理 MDX 转换留下的残渣，见文件头说明。 */
function cleanSample(body) {
  const lines = body.split('\n').map((l) => (/^\s+$/.test(l) ? '' : l));
  const out = [];
  let inFence = false;
  let prevBlank = true;
  let inList = false;
  for (let line of lines) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (!inFence) {
      line = line.replace(/\s+style=\{\{[^}]*\}\}/g, '');
      if (/^ {4,}\S/.test(line) && prevBlank && !inList) line = line.trim();
      const h = /^<h([1-6]) id="([^"]+)">(.*)<\/h\1>\s*$/.exec(line);
      if (h) line = `${'#'.repeat(Number(h[1]))} ${h[3]} {#${h[2]}}`;
    }
    if (line.trim() !== '') inList = /^\s*([-*]|\d+\.)\s/.test(line) || (inList && /^\s+/.test(line));
    prevBlank = line.trim() === '';
    out.push(line);
  }
  return out.join('\n');
}

/* ---------- 第一遍：页面身份与标题 ---------- */

const pages = sources.map(({ rel, text }) => {
  const { front, body } = stripFront(text);
  const stem = rel.replace(/\.md$/i, '');
  const isIndex = path.posix.basename(stem) === 'index';
  const dirPart = isIndex ? path.posix.dirname(stem) : stem;
  const canonical = PREFIX + (dirPart === '.' ? '' : `${dirPart}/`);
  return { rel, stem, front, md: cleanSample(body), canonical, headings: [], links: new Set(), backlinks: new Set(), broken: [] };
});

const byStem = new Map();
for (const p of pages) {
  for (const key of [p.stem, path.posix.basename(p.stem)]) {
    const k = fold(key);
    if (!byStem.has(k)) byStem.set(k, []);
    if (!byStem.get(k).includes(p)) byStem.get(k).push(p);
  }
}

// 先扫一遍标题，链接解析需要目标页的 anchor。
for (const p of pages) {
  const used = new Map();
  let inFence = false;
  for (const line of p.md.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.*?)\s*(?:\{#([^}]+)\})?\s*$/.exec(line);
    if (!m) continue;
    const title = plainInline(m[2]);
    let anchor = m[3] || slug(title);
    const base = anchor;
    let n = 0;
    while (used.has(anchor)) anchor = `${base}-${++n}`;
    used.set(anchor, true);
    p.headings.push({ level: m[1].length, title, anchor });
  }
  p.title = p.front.title || (p.headings.find((h) => h.level === 1) || {}).title || path.posix.basename(p.stem);
}

function plainInline(s) {
  return s
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[\[([^\]|#]*)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (_, t, l) => l || t)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

/* ---------- 链接解析（index.go resolve 的简化版） ---------- */

const REASON_TEXT = {
  missing: '找不到目标页面',
  heading: '目标页面里没有这个标题',
  ambiguous: '有多个同名页面',
  outside_section: '目标在分区之外',
};

function resolve(from, target, wiki) {
  let [raw, heading = ''] = target.split('#');
  raw = raw.replace(/\.md$/i, '');
  let candidates;
  if (!raw) candidates = [from];
  else if (!wiki || raw.startsWith('./') || raw.startsWith('../')) {
    const joined = path.posix.normalize(path.posix.join(path.posix.dirname(from.rel), raw));
    if (joined.startsWith('..')) return { reason: 'outside_section' };
    candidates = pages.filter((p) => fold(p.stem) === fold(joined));
  } else {
    candidates = byStem.get(fold(raw)) || [];
  }
  if (candidates.length === 0) return { reason: 'missing' };
  if (candidates.length > 1) return { reason: 'ambiguous', suggestions: candidates.map((c) => c.canonical) };
  const to = candidates[0];
  let anchor = '';
  if (heading) {
    const h = to.headings.find((x) => x.title === heading || x.anchor === heading) ||
      to.headings.find((x) => fold(x.title) === fold(heading) || fold(x.anchor) === fold(heading));
    if (!h) return { reason: 'heading', to };
    anchor = h.anchor;
  }
  return { to, anchor };
}

/* ---------- 行内渲染 ---------- */

function renderInline(src, page) {
  const slots = [];
  const keep = (html) => `\u0000${slots.push(html) - 1}\u0000`;
  let s = src;
  s = s.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`));
  s = s.replace(/\[\[([^\]]+)\]\]/g, (_, inner) => {
    const [target, label] = inner.split('|');
    return keep(linkHtml(page, target.trim(), (label || target).trim(), true));
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const isPage = !/^[a-z]+:/i.test(href) && !href.startsWith('/') && /(^|\/)[^/#]*\.md(#|$)/i.test(href);
    if (isPage) return keep(linkHtml(page, href, label, false));
    return keep(`<a href="${esc(href)}">${renderInline(label, page)}</a>`);
  });
  // goldmark 默认省略原始 HTML：行内只去掉标签，文字保留。
  s = s.replace(/<\/?[A-Za-z][^>]*>/g, '');
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[Number(i)]);
}

function linkHtml(page, target, label, wiki) {
  const r = resolve(page, target, wiki);
  const labelHtml = renderInline(label, page);
  if (r.reason) {
    const shown = wiki ? target : target.replace(/^\.\//, '');
    page.broken.push({ target: shown, reason: r.reason, suggestions: r.suggestions || [], wiki });
    return `<span class="md-broken" data-reason="${r.reason}" data-target="${esc(shown)}">${labelHtml}</span>`;
  }
  if (r.to !== page) {
    page.links.add(r.to);
    r.to.backlinks.add(page);
  }
  const href = r.to.canonical + (r.anchor ? `#${encodeURIComponent(r.anchor)}` : '');
  return `<a href="${esc(href)}">${labelHtml}</a>`;
}

/* ---------- 块级渲染 ---------- */

function isTableRow(l) {
  return /^\s*\|.*\|\s*$/.test(l);
}
function splitRow(l) {
  return l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
}

function renderBlocks(lines, page) {
  const out = [];
  let i = 0;
  const headingQueue = page.headingQueue;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i++; continue; }

    const fence = /^(\s*)(```|~~~)\s*([\w-]*)/.exec(line);
    if (fence) {
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[2])) body.push(lines[i++]);
      i++;
      const cls = fence[3] ? ` class="language-${fence[3]}"` : '';
      out.push(`<pre><code${cls}>${esc(body.join('\n'))}\n</code></pre>`);
      continue;
    }

    const h = /^(#{1,6})\s+(.*?)\s*(?:\{#[^}]+\})?\s*$/.exec(line);
    if (h) {
      const meta = headingQueue.shift();
      out.push(`<h${h[1].length} id="${esc(meta.anchor)}">${renderInline(h[2], page)}</h${h[1].length}>`);
      i++;
      continue;
    }

    if (/^\s*(---|\*\*\*)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    // 块级原始 HTML：goldmark 默认整块省略，到空行为止（CommonMark HTML 块 6/7）。
    if (/^\s*<\/?[A-Za-z]/.test(line)) {
      while (i < lines.length && lines[i].trim() !== '') i++;
      out.push('<!-- raw HTML omitted -->');
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''));
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(splitRow(lines[i++]));
      const cell = (tag, c, k) => `<${tag}${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${renderInline(c, page)}</${tag}>`;
      out.push(
        `<table>\n<thead>\n<tr>\n${head.map((c, k) => cell('th', c, k)).join('\n')}\n</tr>\n</thead>\n<tbody>\n${rows
          .map((r) => `<tr>\n${head.map((_, k) => cell('td', r[k] || '', k)).join('\n')}\n</tr>`)
          .join('\n')}\n</tbody>\n</table>`,
      );
      continue;
    }

    if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>\n${renderBlocks(body, page)}\n</blockquote>`);
      continue;
    }

    const li = /^(\s*)([-*+]|\d+\.)\s+/.exec(line);
    if (li) {
      const indent = li[1].length;
      const ordered = /\d/.test(li[2]);
      const items = [];
      while (i < lines.length) {
        const m = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (m && m[1].length === indent && /\d/.test(m[2]) === ordered) {
          const width = m[1].length + m[2].length + 1;
          const item = [m[3]];
          i++;
          while (i < lines.length) {
            const next = lines[i];
            if (next.trim() === '') {
              const after = lines[i + 1] || '';
              if (/^\s+/.test(after) && after.search(/\S/) >= width) { item.push(''); i++; continue; }
              break;
            }
            const nm = /^(\s*)([-*+]|\d+\.)\s+/.exec(next);
            if (nm && nm[1].length <= indent) break;
            if (/^(#{1,6}\s|```|\|)/.test(next.trim()) && next.search(/\S/) < width) break;
            item.push(next.search(/\S/) >= width ? next.slice(width) : next.trim());
            i++;
          }
          items.push(item);
        } else break;
      }
      const html = items.map((item) => {
        let first = item[0];
        let task = '';
        const t = /^\[( |x|X)\]\s+/.exec(first);
        if (t) {
          task = `<input${t[1] === ' ' ? '' : ' checked=""'} disabled="" type="checkbox"> `;
          first = first.slice(t[0].length);
        }
        const inner = renderBlocks([first, ...item.slice(1)], page);
        const tight = inner.replace(/^<p>([\s\S]*?)<\/p>/, '$1');
        return `<li>${task}${tight}</li>`;
      });
      out.push(`<${ordered ? 'ol' : 'ul'}>\n${html.join('\n')}\n</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s|```|~~~|>|\s*([-*+]|\d+\.)\s)/.test(lines[i]) &&
      !(isTableRow(lines[i]) && para.length === 0)
    ) para.push(lines[i++].trim());
    if (para.length === 0) { out.push(`<p>${renderInline(lines[i++].trim(), page)}</p>`); continue; }
    out.push(`<p>${renderInline(para.join('\n'), page)}</p>`);
  }
  return out.join('\n');
}

for (const p of pages) {
  p.headingQueue = p.headings.slice();
  p.bodyHTML = renderBlocks(p.md.split('\n'), p);
  const firstPara = /<p>([\s\S]*?)<\/p>/.exec(p.bodyHTML);
  const text = firstPara ? firstPara[1].replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, (e) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' })[e] || e) : '';
  p.summary = text.length > 90 ? `${text.slice(0, 88)}…` : text;
}

/* ---------- 目录图（navigation.go 的同一排序规则） ---------- */

function buildNav() {
  const root = { title: '代码 wiki', url: PREFIX, children: new Map(), page: null };
  for (const p of pages) {
    let cur = root;
    const rel = p.canonical.slice(PREFIX.length).replace(/\/$/, '');
    if (rel) {
      for (const seg of rel.split('/')) {
        if (!cur.children.has(seg)) cur.children.set(seg, { title: seg, url: `${cur.url}${seg}/`, children: new Map(), page: null });
        cur = cur.children.get(seg);
      }
    }
    cur.title = p.title;
    cur.page = p;
  }
  const dirs = [];
  const byteLess = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
  function build(d) {
    const kids = [...d.children.values()].sort((a, b) => byteLess(a.title, b.title) || byteLess(a.url, b.url));
    const out = kids.map((k) => ({ title: k.title, url: k.url, ...(k.children.size ? { children: build(k) } : {}) }));
    if (!d.page) dirs.push({ path: d.url, title: d.title, children: out, directory: true });
    else d.page.children = out;
    return out;
  }
  const nav = build(root);
  return { nav, dirs };
}

const { nav, dirs } = buildNav();

/* ---------- 输出 ---------- */

const pageOut = pages.map((p) => ({
  source: p.rel,
  path: p.canonical,
  title: p.title,
  type: p.front.type || '',
  summary: p.summary,
  body_html: p.bodyHTML,
  toc: p.headings,
  backlinks: [...p.backlinks].sort((a, b) => (a.canonical < b.canonical ? -1 : 1)).map((s) => ({ title: s.title, url: s.canonical })),
  links: [...p.links].sort((a, b) => (a.canonical < b.canonical ? -1 : 1)).map((s) => ({ title: s.title, url: s.canonical })),
  broken: p.broken,
  ...(p.children && p.children.length ? { children: p.children } : {}),
}));

const diagnostics = { total: 0, count_by_reason: {}, details: [], truncated: false };
for (const p of pages) {
  for (const b of p.broken) {
    diagnostics.total++;
    diagnostics.count_by_reason[b.reason] = (diagnostics.count_by_reason[b.reason] || 0) + 1;
    diagnostics.details.push({ path: p.canonical, target: b.target, reason: b.reason, ...(b.suggestions.length ? { suggestions: b.suggestions } : {}) });
  }
}

const graph = {
  nodes: pages.map((p) => ({ path: p.canonical, title: p.title, type: p.front.type || '' })),
  edges: pages.flatMap((p) => [...p.links].map((t) => [p.canonical, t.canonical])),
};

const data = {
  generatedFrom: 'sample-wiki/ 与 prototype/content/（tools/gen-data.cjs 生成，勿手改）',
  section: { path: PREFIX, title: '代码 wiki', type: 'markdown', graphExport: '/openwiki/' },
  navigation: nav,
  pages: [...pageOut, ...dirs],
  diagnostics,
  graph,
  reasonText: REASON_TEXT,
};

fs.writeFileSync(
  OUT,
  `/* 由 tools/gen-data.cjs 生成，勿手改。字段说明见 design-notes.md「数据」。 */\nwindow.WIKI_DATA = ${JSON.stringify(data, null, 1)};\n`,
);
console.log(`pages ${pageOut.length}, directories ${dirs.length}, edges ${graph.edges.length}, broken ${diagnostics.total} -> ${path.relative(process.cwd(), OUT)}`);
for (const d of diagnostics.details) console.log(`  broken ${d.path} -> ${d.target} (${d.reason})`);
