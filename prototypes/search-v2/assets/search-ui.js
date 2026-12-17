/*
 * 视觉稿 v2：门户搜索新组件。在 app.js 之前加载，只定义 window.SITEHUB_V2；app.js 启动时传入工具函数，返回要替换的页面函数。
 *
 * 组件对应 @sitehub/ui 规格（10-17-sitehub-ui-library/research/component-specs.md 第三节）：
 * - tokenizeQuery / serializeQuery：客户端只识别语法、不校验（服务端是唯一权威）
 * - QueryInput：大搜索框里的标签（type / kind）+ 输入框；输入 `type:组件 ` 这类写法会转成标签
 * - SlashMenu：词首输入 / 弹出命令；没有命令匹配时自动关闭、原样保留（搜索词可能是 /api/v1/...）
 * - ScopeBar：项目（tag）/ 站点（site）范围，与输入框里的同类写法是同一份状态；写进 URL，可存为「范围方案」一键切换
 * - SyntaxHelpCard、SearchOptions、HitGroup（按页面合并）、AgentPromptPanel
 *
 * 原型的取舍：输入框是普通 <input>，框内文字里的 "短语"、-排除、in:title 不做行内高亮（正式实现可用叠层高亮，非必需）。
 */
window.SITEHUB_V2 = function (api, basePages) {
  'use strict';

  const { D, $, $$, esc, icon, sitesByName, TYPES, KINDS, sectionOf, docUrl, markdownUrl, siteUrl, host } = api;
  const { segmentedHtml, bindSegmented, searchableDocs, fmtNum, live } = api;

  /* ---------- 额外图标 ---------- */

  document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
      <symbol id="i-x" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></symbol>
      <symbol id="i-plus" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></symbol>
      <symbol id="i-chevron" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></symbol>
      <symbol id="i-tag" viewBox="0 0 16 16"><path d="M2.25 2.25h5.5l6 6-5.5 5.5-6-6z"/><path d="M5.25 5.25v.05"/></symbol>
      <symbol id="i-quote" viewBox="0 0 16 16"><path d="M3 4.5h3.5v3.5c0 2-1 3.25-3 3.5M9.5 4.5H13v3.5c0 2-1 3.25-3 3.5"/></symbol>
      <symbol id="i-minus" viewBox="0 0 16 16"><path d="M3.5 8h9"/></symbol>
      <symbol id="i-heading" viewBox="0 0 16 16"><path d="M3.5 3v10M10.5 3v10M3.5 8h7M12.5 13h1"/></symbol>
      <symbol id="i-stack" viewBox="0 0 16 16"><rect x="2.25" y="2.25" width="11.5" height="4" rx="1"/><path d="M2.25 9.5h11.5M2.25 12.75h11.5"/></symbol>
    </svg>`,
  );

  /* ---------- 语法：分词与回写 ---------- */

  const FIELDS = {
    tag: { label: '项目', scope: true },
    site: { label: '站点', scope: true },
    type: { label: '类型' },
    kind: { label: '种类' },
    section: { label: '分区' },
  };

  /**
   * 只识别、不校验：已知前缀 + 非空值才算筛选；未知前缀（foo:bar、http://x）与未闭合引号都按文本。
   * 返回 [{kind:'filter',field,value,raw}|{kind:'phrase',value,raw}|{kind:'exclude',value,raw}|{kind:'inTitle',raw}|{kind:'text',value}]
   */
  function tokenizeQuery(q) {
    const out = [];
    const re = /"([^"]*)"|(\S+)/g;
    let m;
    while ((m = re.exec(q))) {
      const raw = m[0];
      if (m[1] !== undefined) {
        if (m[1].trim()) out.push({ kind: 'phrase', value: m[1], raw });
        continue;
      }
      const w = m[2];
      const f = /^([a-z]+):(.+)$/i.exec(w);
      if (f && FIELDS[f[1].toLowerCase()] && !f[2].startsWith('//')) {
        out.push({ kind: 'filter', field: f[1].toLowerCase(), value: f[2].replace(/^"|"$/g, ''), raw });
      } else if (/^in:title$/i.test(w)) out.push({ kind: 'inTitle', raw });
      else if (w.length > 1 && w.startsWith('-')) out.push({ kind: 'exclude', value: w.slice(1), raw });
      else out.push({ kind: 'text', value: w });
    }
    return out;
  }

  const quoteIfNeeded = (v) => (/\s/.test(v) ? `"${v}"` : v);

  function serializeQuery(tokens) {
    return tokens
      .map((t) =>
        t.kind === 'filter' ? `${t.field}:${quoteIfNeeded(t.value)}` : t.kind === 'phrase' ? `"${t.value}"` : t.kind === 'exclude' ? `-${t.value}` : t.kind === 'inTitle' ? 'in:title' : t.value,
      )
      .join(' ');
  }

  /* ---------- 取值与命令 ---------- */

  const allTags = [...new Set(D.sites.flatMap((s) => s.tags))];
  const sitesOfTag = (t) => D.sites.filter((s) => s.tags.includes(t));

  function valuesOf(field) {
    if (field === 'tag') return allTags.map((t) => ({ value: t, label: t, hint: `${sitesOfTag(t).length} 个站点`, icon: 'tag' }));
    if (field === 'site') return D.sites.map((s) => ({ value: s.name, label: s.name, mono: true, hint: s.title, icon: 'window' }));
    if (field === 'type') return Object.entries(TYPES).map(([k, v]) => ({ value: k, label: v.label, hint: k, icon: v.icon }));
    if (field === 'kind') return Object.entries(KINDS).map(([k, v]) => ({ value: k, label: v.label, hint: k, icon: v.icon }));
    return [];
  }

  const labelOf = (field, value) => {
    if (field === 'type') return TYPES[value]?.label ?? value;
    if (field === 'kind') return KINDS[value]?.label ?? value;
    return value;
  };

  /** 默认命令集（defaultSlashCommands）：别名里写拼音首字母，不引入拼音库。 */
  const COMMANDS = [
    { id: 'tag', label: '项目', aliases: ['xm', 'tag'], desc: '限定到某个项目的全部站点', hint: 'tag:', kind: 'pick', icon: 'tag' },
    { id: 'site', label: '站点', aliases: ['zd', 'site'], desc: '限定到一个或几个站点', hint: 'site:', kind: 'pick', icon: 'window' },
    { id: 'type', label: '类型', aliases: ['lx', 'type'], desc: '文档 / 组件目录 / 接口文档 / 通用 HTML', hint: 'type:', kind: 'pick', icon: 'book' },
    { id: 'kind', label: '种类', aliases: ['zl', 'kind'], desc: '页面 / 标题 / 组件 / 接口', hint: 'kind:', kind: 'pick', icon: 'doc' },
    { id: 'phrase', label: '短语', aliases: ['dy', 'phrase'], desc: '按整句精确匹配', hint: '"…"', kind: 'insert', insert: '""', caret: 1, icon: 'quote' },
    { id: 'exclude', label: '排除', aliases: ['pc', 'exclude'], desc: '结果里不能出现这个词', hint: '-词', kind: 'insert', insert: '-', icon: 'minus' },
    { id: 'title', label: '标题', aliases: ['bt', 'title'], desc: '只在标题和层级里找', hint: 'in:title', kind: 'insert', insert: 'in:title ', icon: 'heading' },
    { id: 'group', label: '合并', aliases: ['hb', 'group'], desc: '同一页面的多处命中合成一条', hint: '开关', kind: 'action', icon: 'stack' },
  ];

  const matchCommand = (c, f) => {
    const s = f.toLowerCase();
    return !s || c.label.startsWith(f) || c.aliases.some((a) => a.startsWith(s));
  };

  const SYNTAX_ROWS = [
    ['tag:lifeops', '只搜这个项目的站点', '/项目'],
    ['site:xdl-docs', '只搜这个站点', '/站点'],
    ['type:openapi', '只看某种内容来源', '/类型'],
    ['kind:component', '只看页面、标题、组件或接口', '/种类'],
    ['section:/storybook/', '只看某个分区（路径前缀）', ''],
    ['"深色模式"', '整句精确匹配', '/短语'],
    ['-deprecated', '排除含这个词的结果', '/排除'],
    ['in:title', '只在标题和层级里找', '/标题'],
  ];

  /* ---------- 弹出列表（命令菜单、取值补全、范围选择共用） ---------- */

  let uid = 0;

  /**
   * OptionList：listbox + option，aria-activedescendant 由宿主输入框（或按钮）持有。
   * items: [{group?} | {id?, label, mono?, desc?, hint?, icon?, data}]
   */
  function optionList(host, owner) {
    const id = `ol-${++uid}`;
    const el = document.createElement('div');
    el.className = 'qmenu';
    el.hidden = true;
    host.append(el);
    let items = [];
    let active = -1;
    let onPick = () => {};

    function render(head, list, foot) {
      items = list.filter((x) => !x.group);
      active = items.length ? 0 : -1;
      let n = 0;
      el.innerHTML = `${head ? `<div class="qmenu__head">${head}</div>` : ''}
        <ul class="qmenu__list" role="listbox" id="${id}" aria-label="${esc(list.ariaLabel || '可选项')}">${list
          .map((x) => {
            if (x.group) return `<li role="presentation" class="qmenu__group">${esc(x.group)}</li>`;
            const i = n++;
            return `<li role="option" id="${id}-${i}" class="qmenu__item${x.icon ? ' qmenu__item--value' : ''}" aria-selected="${i === active}" data-i="${i}">
              ${x.icon ? icon(x.icon) : ''}<span class="qmenu__label">${x.mono ? `<code>${esc(x.label)}</code>` : esc(x.label)}</span>
              <span class="qmenu__desc">${esc(x.desc || '')}</span><span class="qmenu__hint">${x.hintMono ? `<code>${esc(x.hint)}</code>` : esc(x.hint || '')}</span></li>`;
          })
          .join('')}</ul>${foot ? `<div class="qmenu__foot">${foot}</div>` : ''}`;
      el.hidden = false;
      owner.setAttribute('aria-expanded', 'true');
      owner.setAttribute('aria-controls', id);
      sync();
    }

    function sync() {
      $$('[role="option"]', el).forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
      const cur = $(`#${id}-${active}`, el);
      if (cur) {
        owner.setAttribute('aria-activedescendant', cur.id);
        cur.scrollIntoView({ block: 'nearest' });
      } else owner.removeAttribute('aria-activedescendant');
    }

    function close() {
      el.hidden = true;
      owner.setAttribute('aria-expanded', 'false');
      owner.removeAttribute('aria-activedescendant');
    }

    el.addEventListener('mousedown', (e) => e.preventDefault()); // 不让输入框失焦
    el.addEventListener('click', (e) => {
      const o = e.target.closest('[role="option"]');
      if (o) onPick(items[Number(o.dataset.i)]);
    });

    return {
      el,
      open(head, list, foot, pick) {
        onPick = pick;
        render(head, list, foot);
      },
      close,
      get isOpen() {
        return !el.hidden;
      },
      /** 返回 true 表示按键已处理 */
      key(e) {
        if (el.hidden) return false;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (!items.length) return true;
          active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          sync();
          return true;
        }
        if (e.key === 'Enter' && active >= 0) {
          onPick(items[active]);
          return true;
        }
        return false;
      },
    };
  }

  const KEY_FOOT = '<span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 确认</span><span><kbd>Esc</kbd> 关闭</span>';

  /* ---------- QueryInput + SlashMenu + SyntaxHelpCard ---------- */

  /**
   * 把页面上原有的 .searchbox--lg 升级为 QueryInput。
   * state: { text, filters:[{field,value}], scope:[{field,value}] }，组件只改 state 并回调 onChange；URL 由页面负责。
   * hideScope：页面显示 ScopeBar 时，tag / site 不在输入框里显示成标签（同一份状态，避免重复）。
   */
  function queryInput(box, state, { onChange, onScope, onSubmit, onCommand, hideScope = true, docsHref }) {
    box.classList.add('qinput');
    const input = $('input', box);
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.value = state.text;
    const kbd = $('kbd', box);
    if (kbd) kbd.title = '按 / 快速搜索';

    const chips = document.createElement('ul');
    chips.className = 'qchips';
    chips.setAttribute('aria-label', '已加的条件');
    input.before(chips);

    const slashBtn = document.createElement('button');
    slashBtn.type = 'button';
    slashBtn.className = 'qinput__btn qinput__slash';
    slashBtn.setAttribute('aria-label', '打开筛选命令');
    slashBtn.textContent = '/';
    const helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'qinput__btn qinput__help';
    helpBtn.setAttribute('aria-label', '搜索语法帮助');
    helpBtn.setAttribute('aria-expanded', 'false');
    helpBtn.textContent = '?';
    (kbd || input).after(slashBtn, helpBtn);
    if (kbd) helpBtn.after(kbd);

    const help = document.createElement('div');
    help.className = 'qhelp';
    help.id = `qhelp-${++uid}`;
    help.hidden = true;
    help.setAttribute('role', 'region');
    help.setAttribute('aria-label', '搜索语法');
    helpBtn.setAttribute('aria-controls', help.id);
    help.innerHTML = `<h2>搜索语法</h2>
      <table><thead><tr><th>写法</th><th>含义</th><th>命令</th></tr></thead><tbody>${SYNTAX_ROWS.map(
        ([s, m, c]) => `<tr><td><code>${esc(s)}</code></td><td>${esc(m)}</td><td>${esc(c)}</td></tr>`,
      ).join('')}</tbody></table>
      <p>记不住也没关系：在搜索框里输入 <kbd>/</kbd> 打开命令菜单，选好的条件会变成标签。多个条件同时生效；同一种条件写多个时，满足其一即可。</p>
      <p><a href="${esc(docsHref)}">完整说明：sitehub-dev 的「搜索」指南</a></p>`;
    box.append(help);

    const menu = optionList(box, input);
    let fromSlash = false;

    function renderChips() {
      const shown = state.filters.concat(hideScope ? [] : state.scope);
      chips.innerHTML = shown
        .map(
          (f, i) => `<li class="qchip" data-i="${i}"><span class="qchip__field">${FIELDS[f.field].label}</span>
            <span class="qchip__value">${f.field === 'site' ? `<code>${esc(f.value)}</code>` : esc(labelOf(f.field, f.value))}</span>
            <button type="button" class="qchip__remove" aria-label="移除 ${FIELDS[f.field].label} ${esc(labelOf(f.field, f.value))}">${icon('x')}</button></li>`,
        )
        .join('');
    }

    chips.addEventListener('click', (e) => {
      const li = e.target.closest('.qchip');
      if (!li || !e.target.closest('.qchip__remove')) return;
      removeChip(Number(li.dataset.i));
      input.focus();
    });

    function removeChip(i) {
      const f = state.filters[i];
      if (!f) return;
      state.filters.splice(i, 1);
      live.textContent = `已移除 ${FIELDS[f.field].label} ${labelOf(f.field, f.value)}`;
      renderChips();
      onChange();
    }

    function addCondition(field, value) {
      const list = FIELDS[field].scope ? state.scope : state.filters;
      if (!list.some((f) => f.field === field && f.value === value)) list.push({ field, value });
      live.textContent = `已加入 ${FIELDS[field].label} ${labelOf(field, value)}`;
      renderChips();
      if (FIELDS[field].scope) onScope?.();
      onChange();
    }

    /** 光标所在的词：[start, end, word]，只看光标之前到上一个空白 */
    function wordAtCaret() {
      const pos = input.selectionStart ?? input.value.length;
      const before = input.value.slice(0, pos);
      const start = before.search(/\S*$/);
      return [start, pos, before.slice(start)];
    }

    function replaceWord(text, caretOffset = text.length) {
      const [start, end] = wordAtCaret();
      input.value = input.value.slice(0, start) + text + input.value.slice(end);
      const c = start + caretOffset;
      input.setSelectionRange(c, c);
      state.text = input.value;
    }

    function openCommands(filter) {
      const list = COMMANDS.filter((c) => matchCommand(c, filter)).map((c) => ({
        label: `/${c.label}`,
        desc: c.desc,
        hint: c.hint,
        hintMono: c.kind !== 'action',
        icon: c.icon,
        cmd: c,
      }));
      if (!list.length) {
        // 没有命令匹配：关闭菜单，/ 与已输入的字符原样留在文本里
        menu.close();
        return;
      }
      list.ariaLabel = '搜索命令';
      menu.open(`<strong>命令</strong><span>继续输入可过滤，如 xm、zd</span>`, list, KEY_FOOT, pickCommand);
    }

    function openValues(field, filter) {
      const f = filter.toLowerCase();
      const list = valuesOf(field)
        .filter((v) => !f || v.value.toLowerCase().includes(f) || v.label.toLowerCase().includes(f))
        .map((v) => ({ label: v.label, mono: v.mono, desc: v.hint, icon: v.icon, value: v.value, field }));
      list.ariaLabel = `选择${FIELDS[field].label}`;
      if (!list.length) {
        menu.open(`<strong>选择${FIELDS[field].label}</strong>`, [], `<span>没有匹配「${esc(filter)}」的${FIELDS[field].label}</span>`, () => {});
        return;
      }
      menu.open(
        `<strong>选择${FIELDS[field].label}</strong><span><code>${field}:</code></span>`,
        list,
        fromSlash ? KEY_FOOT.replace('<kbd>Esc</kbd> 关闭', '<kbd>Esc</kbd> 返回命令') : KEY_FOOT,
        (it) => {
          replaceWord('');
          fromSlash = false;
          menu.close();
          addCondition(it.field, it.value);
        },
      );
    }

    function pickCommand(it) {
      const c = it.cmd;
      if (c.kind === 'pick') {
        fromSlash = true;
        replaceWord(`${c.id}:`);
        openValues(c.id, '');
      } else if (c.kind === 'insert') {
        replaceWord(c.insert, c.caret ?? c.insert.length);
        menu.close();
        onChange();
      } else {
        replaceWord('');
        menu.close();
        onCommand?.(c.id);
      }
    }

    function refreshMenu() {
      const [start, , word] = wordAtCaret();
      const atWordStart = start === 0 || /\s/.test(input.value[start - 1]);
      if (atWordStart && word.startsWith('/')) {
        openCommands(word.slice(1));
        return;
      }
      const m = /^(tag|site|type|kind):(.*)$/i.exec(word);
      if (m) {
        openValues(m[1].toLowerCase(), m[2]);
        return;
      }
      fromSlash = false;
      menu.close();
    }

    /** 输入完整的 field:value 后接空格：转成标签 */
    function absorbFilters() {
      const toks = tokenizeQuery(input.value);
      const keep = [];
      let changed = false;
      let scopeChanged = false;
      const trailingSpace = /\s$/.test(input.value);
      toks.forEach((t, i) => {
        const complete = i < toks.length - 1 || trailingSpace;
        if (t.kind === 'filter' && ['tag', 'site', 'type', 'kind'].includes(t.field) && complete) {
          const list = FIELDS[t.field].scope ? state.scope : state.filters;
          if (!list.some((f) => f.field === t.field && f.value === t.value)) list.push({ field: t.field, value: t.value });
          changed = true;
          if (FIELDS[t.field].scope) scopeChanged = true;
        } else keep.push(t);
      });
      if (!changed) return false;
      input.value = serializeQuery(keep) + (keep.length ? ' ' : '');
      state.text = input.value;
      renderChips();
      if (scopeChanged) onScope?.();
      return true;
    }

    input.addEventListener('input', () => {
      state.text = input.value;
      if (absorbFilters()) menu.close();
      else refreshMenu();
      onChange();
    });

    let selectedChip = -1;
    input.addEventListener('keydown', (e) => {
      if (menu.key(e)) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape' && menu.isOpen) {
        e.preventDefault();
        if (fromSlash) {
          // 第二级 Esc 回到命令列表
          fromSlash = false;
          replaceWord('/');
          openCommands('');
        } else menu.close();
        return;
      }
      if (e.key === 'Tab' && menu.isOpen) menu.close();
      if (e.key === 'Backspace' && input.selectionStart === 0 && input.selectionEnd === 0) {
        const chipEls = $$('.qchip', chips);
        if (!chipEls.length) return;
        e.preventDefault();
        if (selectedChip === -1) {
          selectedChip = chipEls.length - 1;
          chipEls[selectedChip].dataset.selected = 'true';
          live.textContent = `再按一次退格移除 ${chipEls[selectedChip].textContent.trim()}`;
        } else {
          removeChip(selectedChip);
          selectedChip = -1;
        }
        return;
      }
      if (selectedChip !== -1) {
        $$('.qchip', chips).forEach((c) => delete c.dataset.selected);
        selectedChip = -1;
      }
      if (e.key === 'Enter' && !menu.isOpen) {
        e.preventDefault();
        onSubmit?.();
      }
    });
    input.addEventListener('blur', () => setTimeout(() => menu.close(), 0));

    slashBtn.addEventListener('click', () => {
      input.focus();
      const v = input.value;
      if (v && !/\s$/.test(v)) input.value = `${v} `;
      input.value += '/';
      input.setSelectionRange(input.value.length, input.value.length);
      state.text = input.value;
      openCommands('');
    });

    function closeHelp(focusBack) {
      help.hidden = true;
      helpBtn.setAttribute('aria-expanded', 'false');
      if (focusBack) helpBtn.focus();
    }
    helpBtn.addEventListener('click', () => {
      const open = help.hidden;
      help.hidden = !open;
      helpBtn.setAttribute('aria-expanded', String(open));
      if (open) menu.close();
    });
    help.addEventListener('keydown', (e) => e.key === 'Escape' && closeHelp(true));
    helpBtn.addEventListener('keydown', (e) => e.key === 'Escape' && !help.hidden && closeHelp(true));
    document.addEventListener('click', (e) => {
      if (!help.hidden && !help.contains(e.target) && e.target !== helpBtn) closeHelp(false);
    });

    renderChips();
    return { input, renderChips, refresh: renderChips };
  }

  /* ---------- ScopeBar + 范围方案 ---------- */

  const KEY_PLANS = 'sitehub:scope-plans';
  const QUICK_PLANS = 3;

  function scopeSites(scope) {
    if (!scope.length) return D.sites;
    const tags = scope.filter((s) => s.field === 'tag').map((s) => s.value);
    const sites = scope.filter((s) => s.field === 'site').map((s) => s.value);
    return D.sites.filter((s) => (tags.length && s.tags.some((t) => tags.includes(t))) || sites.includes(s.name));
  }

  function scopeSummary(scope) {
    const ss = scopeSites(scope);
    const docs = fmtNum(ss.reduce((n, s) => n + searchableDocs(s), 0));
    if (!scope.length) return `在全部 <strong>${ss.length}</strong> 个站点、<strong>${docs}</strong> 篇文档里搜索`;
    const tags = scope.filter((s) => s.field === 'tag').map((s) => `<strong>${esc(s.value)}</strong>`);
    const who = tags.length && tags.length === scope.length ? `${tags.join('、')} 的 ` : '';
    return `在 ${who}<strong>${ss.length}</strong> 个站点、<strong>${docs}</strong> 篇文档里搜索`;
  }

  const scopeKey = (scope) => JSON.stringify([...scope].map((s) => `${s.field}:${s.value}`).sort());
  const scopeText = (scope) => scope.map((s) => `${FIELDS[s.field].label} ${s.value}`).join('、');

  /**
   * 范围方案：把一组范围存成有名字的方案，下次一键切换（负责人 2026-10-17 评审：取代「记住此范围」）。
   * 原型存 localStorage；正式实现同样先存浏览器本地（门户没有登录），导出 / 同步留作后续。
   * 首次打开时放两个示例方案，便于评审。
   */
  function loadPlans() {
    try {
      const raw = localStorage.getItem(KEY_PLANS);
      if (raw === null) {
        const seed = [
          { name: 'lifeops 全部', scope: [{ field: 'tag', value: 'lifeops' }] },
          { name: '组件参考', scope: [{ field: 'tag', value: '组件库' }, { field: 'site', value: 'lifeops-dev' }] },
        ];
        localStorage.setItem(KEY_PLANS, JSON.stringify(seed));
        return seed;
      }
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.filter((p) => p && typeof p.name === 'string' && Array.isArray(p.scope)) : [];
    } catch {
      return [];
    }
  }
  const savePlans = (plans) => localStorage.setItem(KEY_PLANS, JSON.stringify(plans));

  /**
   * ScopeBar：显示并调整持久范围。state.scope 与 QueryInput 共用。
   * 右侧是范围方案：前 3 个方案直接显示为切换按钮，其余与保存、删除在「管理」面板里。
   */
  function scopeBar(hostEl, state, { onChange, labelEl }) {
    const el = document.createElement('div');
    el.className = 'scopebar';
    // 顺序：范围说明（finder__label）→ 范围条 → 搜索框
    if (labelEl && hostEl.contains(labelEl)) labelEl.after(el);
    else hostEl.prepend(el);
    let menu;
    let panelOpen = false;

    function apply(scope) {
      state.scope.splice(0, state.scope.length, ...scope.map((s) => ({ ...s })));
      onChange();
      render();
    }

    function render() {
      const plans = loadPlans();
      const cur = scopeKey(state.scope);
      const active = plans.find((p) => scopeKey(p.scope) === cur);
      el.innerHTML = `<span class="scopebar__label" id="scope-label">范围</span>
        <ul class="scopebar__chips" aria-labelledby="scope-label">${
          state.scope.length
            ? state.scope
                .map(
                  (s, i) => `<li class="qchip" data-i="${i}"><span class="qchip__field">${FIELDS[s.field].label}</span>
                  <span class="qchip__value">${s.field === 'site' ? `<code>${esc(s.value)}</code>` : esc(s.value)}</span>
                  <button type="button" class="qchip__remove" aria-label="从范围移除 ${FIELDS[s.field].label} ${esc(s.value)}">${icon('x')}</button></li>`,
                )
                .join('')
            : '<li class="scopebar__all">全部站点</li>'
        }</ul>
        <button type="button" class="btn btn--quiet scopebar__add" aria-haspopup="listbox" aria-expanded="false">${icon('plus')}<span>范围</span></button>
        ${state.scope.length ? '<button type="button" class="btn btn--quiet scopebar__add" data-scope-clear>全部站点</button>' : ''}
        <div class="scopeplans" role="group" aria-label="范围方案">
          <span class="scopeplans__label">方案</span>
          ${plans
            .slice(0, QUICK_PLANS)
            .map(
              (p, i) => `<button type="button" class="scopeplans__plan" aria-pressed="${p === active}" data-plan="${i}" title="${esc(scopeText(p.scope))}">${esc(p.name)}</button>`,
            )
            .join('')}
          <button type="button" class="btn btn--quiet scopeplans__manage" aria-expanded="${panelOpen}" aria-controls="scope-plans-panel">${
            plans.length > QUICK_PLANS ? `更多 ${plans.length - QUICK_PLANS} 个` : plans.length ? '管理' : '保存为方案'
          }${icon('chevron')}</button>
          <div class="popover scopeplans__panel" id="scope-plans-panel" role="region" aria-label="管理范围方案" ${panelOpen ? '' : 'hidden'}>
            <h2>范围方案</h2>
            ${
              plans.length
                ? `<ul class="planlist">${plans
                    .map(
                      (p, i) => `<li><button type="button" class="planlist__apply" aria-pressed="${p === active}" data-plan="${i}"><strong>${esc(p.name)}</strong><span>${esc(scopeText(p.scope))}</span></button>
                      <button type="button" class="qchip__remove" data-plan-del="${i}" aria-label="删除方案 ${esc(p.name)}">${icon('x')}</button></li>`,
                    )
                    .join('')}</ul>`
                : '<p>还没有方案。设好范围后在下面起个名字保存，下次一键切换。</p>'
            }
            <div class="planform" role="group" aria-labelledby="plan-name-label">
              <label for="plan-name" id="plan-name-label">把当前范围存为方案</label>
              <div class="planform__row"><input id="plan-name" class="planform__input" autocomplete="off" placeholder="${state.scope.length ? '方案名，如 前端组件' : '先在左侧选好范围'}" ${state.scope.length ? '' : 'disabled'} value="${active ? esc(active.name) : ''}">
              <button type="button" class="btn btn--primary" data-plan-save ${state.scope.length ? '' : 'disabled'}>保存</button></div>
              <p>${state.scope.length ? `当前范围：${esc(scopeText(state.scope))}。同名方案会被覆盖。` : '当前是全部站点，不需要保存。'}</p>
            </div>
          </div>
        </div>`;
      if (labelEl) labelEl.innerHTML = scopeSummary(state.scope);
      const add = $('.scopebar__add', el);
      menu = optionList(el, add);
      add.addEventListener('click', () => {
        if (menu.isOpen) return menu.close();
        const list = [
          { group: '项目' },
          ...valuesOf('tag').filter((v) => !state.scope.some((s) => s.field === 'tag' && s.value === v.value)).map((v) => ({ ...v, desc: v.hint, hint: '', field: 'tag' })),
          { group: '站点' },
          ...valuesOf('site').filter((v) => !state.scope.some((s) => s.field === 'site' && s.value === v.value)).map((v) => ({ ...v, desc: v.hint, hint: '', field: 'site' })),
        ];
        list.ariaLabel = '添加范围';
        menu.open('', list, KEY_FOOT, (it) => {
          state.scope.push({ field: it.field, value: it.value });
          menu.close();
          onChange();
          render();
          $('.scopebar__add', el).focus();
        });
        add.focus();
      });
      add.addEventListener('keydown', (e) => {
        if (menu.key(e)) e.preventDefault();
        else if (e.key === 'Escape') menu.close();
      });
      add.addEventListener('blur', () => setTimeout(() => menu.close(), 0));
    }

    function setPanel(open, focusBack) {
      panelOpen = open;
      $('#scope-plans-panel', el).hidden = !open;
      $('.scopeplans__manage', el).setAttribute('aria-expanded', String(open));
      if (open) ($('#plan-name:not([disabled])', el) || $('.planlist__apply', el))?.focus();
      if (!open && focusBack) $('.scopeplans__manage', el).focus();
    }

    el.addEventListener('click', (e) => {
      const rm = e.target.closest('.scopebar__chips .qchip__remove');
      const plan = e.target.closest('[data-plan]');
      const del = e.target.closest('[data-plan-del]');
      if (rm) {
        state.scope.splice(Number(rm.closest('.qchip').dataset.i), 1);
        onChange();
        render();
        $('.scopebar__add', el).focus();
      } else if (e.target.closest('[data-scope-clear]')) {
        apply([]);
      } else if (plan) {
        const p = loadPlans()[Number(plan.dataset.plan)];
        const fromPanel = plan.classList.contains('planlist__apply');
        // 再点一次当前方案 = 回到全部站点
        apply(plan.getAttribute('aria-pressed') === 'true' ? [] : p.scope);
        live.textContent = plan.getAttribute('aria-pressed') === 'true' ? '已回到全部站点' : `已切换到方案 ${p.name}`;
        if (fromPanel) setPanel(false, true);
        else $(`.scopeplans__plan[data-plan="${plan.dataset.plan}"]`, el)?.focus();
      } else if (del) {
        const plans = loadPlans();
        const [gone] = plans.splice(Number(del.dataset.planDel), 1);
        savePlans(plans);
        live.textContent = `已删除方案 ${gone.name}`;
        render();
        setPanel(true);
      } else if (e.target.closest('.scopeplans__manage')) {
        setPanel(!panelOpen);
      }
    });
    // 范围条可能在搜索 <form> 里（表单不能嵌套），保存用按钮与回车各自处理，不用 submit
    function savePlan() {
      const name = $('#plan-name', el).value.trim();
      if (!name || !state.scope.length) return;
      const plans = loadPlans().filter((p) => p.name !== name);
      plans.unshift({ name, scope: state.scope.map((s) => ({ ...s })) });
      savePlans(plans);
      live.textContent = `已保存方案 ${name}`;
      render();
      setPanel(false, true);
    }
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-plan-save]')) savePlan();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'plan-name') {
        e.preventDefault();
        e.stopPropagation();
        savePlan();
        return;
      }
      if (e.key === 'Escape' && panelOpen) {
        e.stopPropagation();
        setPanel(false, true);
      }
    });
    document.addEventListener('click', (e) => {
      if (panelOpen && !e.target.closest('.scopeplans')) setPanel(false);
    });

    render();
    return { render };
  }

  const DOCS_HREF = siteUrl('sitehub-dev', '/guide/search/');

  /* ---------- 页面：首页（在原页面上增强） ---------- */

  function portalV2() {
    basePages.portal();
    const form = $('.finder form');
    const label = $('.finder__label');
    const params = new URLSearchParams(location.search);
    const state = {
      text: '',
      filters: [],
      scope: params.get('tag') ? [{ field: 'tag', value: params.get('tag') }] : [],
    };
    const box = $('.searchbox--lg', form);
    const tagGroup = $('[data-dir-tools] .segmented');

    const clickDirTag = (t) => $$('[role="radio"]', tagGroup).find((b) => b.dataset.value === t)?.click();
    const syncDirectory = () => {
      // 目录标签筛选与范围联动：范围恰好是一个项目时目录跟着筛，否则目录回到全部
      const only = state.scope.length === 1 && state.scope[0].field === 'tag' ? state.scope[0].value : '';
      const cur = $('[role="radio"][aria-checked="true"]', tagGroup)?.dataset.value ?? '';
      if (cur !== only) clickDirTag(only);
    };
    const bar = scopeBar(form, state, { onChange: syncDirectory, labelEl: label });
    // 目录里点标签 → 范围改为该项目
    tagGroup.addEventListener('click', (e) => {
      const b = e.target.closest('[role="radio"]');
      if (!b) return;
      const t = b.dataset.value;
      const only = state.scope.length === 1 && state.scope[0].field === 'tag' ? state.scope[0].value : '';
      if (t === only) return;
      state.scope.splice(0, state.scope.length, ...(t ? [{ field: 'tag', value: t }] : []));
      bar.render();
    });
    syncDirectory();

    const submit = () => {
      const p = new URLSearchParams();
      if (state.text.trim()) p.set('q', state.text.trim());
      for (const s of state.scope) p.append(s.field, s.value);
      for (const f of state.filters) p.append(f.field, f.value);
      location.href = `search.html?${p}`;
    };
    queryInput(box, state, {
      onChange() {},
      onScope: () => {
        bar.render();
        syncDirectory();
      },
      onSubmit: submit,
      docsHref: DOCS_HREF,
      onCommand() {},
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submit();
    });
  }

  /* ---------- 页面：搜索（重写） ---------- */

  function searchV2() {
    const params = new URLSearchParams(location.search);
    const scopeFromUrl = [...params.getAll('tag').map((v) => ({ field: 'tag', value: v })), ...params.getAll('site').map((v) => ({ field: 'site', value: v }))];
    const state = {
      text: params.get('q') || '',
      filters: [...params.getAll('type').map((v) => ({ field: 'type', value: v })), ...params.getAll('kind').map((v) => ({ field: 'kind', value: v }))],
      scope: scopeFromUrl,
      view: params.get('view') === 'mixed' ? 'mixed' : 'group',
      match: params.get('match') === 'all' ? 'all' : 'last',
      group: params.get('group') === 'page' ? 'page' : 'none',
    };

    const form = $('[data-search-form]');
    const drawer = $('#filters');
    // 筛选栏分两块：结果选项（窄屏时从结果栏移进来）+ 分面；分面每次重渲染，选项不受影响
    drawer.innerHTML = '<div class="drawer-opts" data-drawer-opts></div><div data-facets></div>';
    const filtersEl = $('[data-facets]', drawer);
    const resultsEl = $('[data-results]');
    const countEl = $('[data-count]');
    const label = document.createElement('p');
    label.className = 'finder__label';
    form.prepend(label);
    const bar = scopeBar(form, state, { onChange: () => update(), labelEl: label });

    const qi = queryInput($('.searchbox--lg', form), state, {
      onChange: () => schedule(),
      onScope: () => bar.render(),
      onSubmit: () => {
        update(true);
        $('[data-hit]')?.focus();
      },
      onCommand: (id) => {
        if (id === 'group') {
          state.group = state.group === 'page' ? 'none' : 'page';
          renderOptions();
          update();
        }
      },
      docsHref: DOCS_HREF,
    });
    form.addEventListener('submit', (e) => e.preventDefault());

    // SearchOptions：匹配策略、按页面合并（切换按钮，aria-pressed）、结果排列
    const viewHost = $('[data-view]');
    let renderOptions = function () {
      viewHost.innerHTML = `<div class="searchopts">
        ${segmentedHtml('匹配方式', [['last', '尽量多命中'], ['all', '全部词']], state.match)}
        <div class="segmented"><button type="button" aria-pressed="${state.group === 'page'}" data-group title="同一页面的多处标题命中合成一条">按页面合并</button></div>
        ${segmentedHtml('结果排列', [['group', '按站点分组'], ['mixed', '混排']], state.view)}</div>`;
      const [matchG, , viewG] = $$('.segmented', viewHost);
      bindSegmented(matchG, (v) => {
        state.match = v;
        update();
      });
      bindSegmented(viewG, (v) => {
        state.view = v;
        update();
      });
      $('[data-group]', viewHost).addEventListener('click', () => {
        state.group = state.group === 'page' ? 'none' : 'page';
        renderOptions();
        update();
        $('[data-group]').focus();
      });
    }
    renderOptions();

    /* 窄屏：结果选项收进「筛选」抽屉（负责人 2026-10-17 评审），宽屏放回结果栏 */
    const narrow = matchMedia('(max-width: 720px)');
    function placeOptions() {
      const opts = $('.searchopts', viewHost) || $('.searchopts', drawer);
      if (!opts) return;
      if (narrow.matches) {
        const slot = $('[data-drawer-opts]', drawer);
        if (!slot.contains(opts)) {
          slot.innerHTML = '<p class="drawer-opts__legend">结果选项</p>';
          slot.append(opts);
        }
      } else if (!viewHost.contains(opts)) {
        viewHost.append(opts);
        $('[data-drawer-opts]', drawer).innerHTML = '';
      }
    }
    const renderOptionsBase = renderOptions;
    renderOptions = () => {
      $('.searchopts', drawer)?.remove();
      renderOptionsBase();
      placeOptions();
    };
    placeOptions();
    narrow.addEventListener('change', placeOptions);

    const toggle = $('.filters-toggle');
    toggle.addEventListener('click', () => {
      const collapsed = drawer.dataset.collapsed === 'true';
      drawer.dataset.collapsed = String(!collapsed);
      toggle.setAttribute('aria-expanded', String(collapsed));
    });

    /* 查询解析（原型内的简化匹配，只为演示语义） */
    function parsed() {
      const toks = tokenizeQuery(state.text);
      return {
        words: toks.filter((t) => t.kind === 'text').map((t) => t.value.toLowerCase()),
        phrases: toks.filter((t) => t.kind === 'phrase').map((t) => t.value.toLowerCase()),
        excludes: toks.filter((t) => t.kind === 'exclude').map((t) => t.value.toLowerCase()),
        inTitle: toks.some((t) => t.kind === 'inTitle'),
        sections: toks.filter((t) => t.kind === 'filter' && t.field === 'section').map((t) => t.value),
      };
    }
    const hlTerms = (p) => [...p.words, ...p.phrases];

    function score(doc, p) {
      const site = sitesByName.get(doc.site);
      const title = `${doc.method || ''} ${doc.title}`.toLowerCase();
      const hier = doc.hierarchy.join(' ').toLowerCase();
      const body = doc.content.toLowerCase();
      const hay = p.inTitle ? `${title} ${hier}` : `${title} ${hier} ${body} ${site.title.toLowerCase()} ${doc.site}`;
      if (p.excludes.some((x) => hay.includes(x))) return 0;
      if (!p.phrases.every((x) => hay.includes(x))) return 0;
      if (p.sections.length && !p.sections.some((s) => doc.section.startsWith(s))) return 0;
      const hit = p.words.filter((t) => hay.includes(t));
      // 全部词：每个词都要命中；尽量多命中：允许缺词，按命中数排序（对应 Meilisearch matchingStrategy all / last 的直观效果）
      if (state.match === 'all' ? hit.length < p.words.length : hit.length === 0 && !p.phrases.length) return 0;
      let sc = hit.length * 100;
      for (const t of [...hit, ...p.phrases]) sc += (title.includes(t) ? 10 : 0) + (hier.includes(t) ? 4 : 0) + (body.includes(t) ? 1 : 0);
      return sc;
    }

    function highlight(text, ts) {
      if (!ts.length) return esc(text);
      const lower = text.toLowerCase();
      const marks = new Array(text.length).fill(false);
      for (const t of ts) {
        let i = lower.indexOf(t);
        while (i !== -1 && t) {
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

    const inScope = (doc) => scopeSites(state.scope).some((s) => s.name === doc.site);
    const filterVals = (field) => state.filters.filter((f) => f.field === field).map((f) => f.value);
    const passes = (doc, skip) =>
      (skip === 'tag' || inScope(doc)) &&
      (skip === 'type' || !filterVals('type').length || filterVals('type').includes(sectionOf(doc).type)) &&
      (skip === 'kind' || !filterVals('kind').length || filterVals('kind').includes(doc.kind));

    function facet(name, legend, entries, matched, countKey) {
      const counts = new Map();
      for (const { doc } of matched.filter((m) => passes(m.doc, name === 'tag' ? 'tag' : name))) {
        const keys = countKey(doc);
        for (const k of keys) counts.set(k, (counts.get(k) || 0) + 1);
      }
      const checked = (v) =>
        name === 'tag' ? state.scope.some((s) => s.field === 'tag' && s.value === v) : state.filters.some((f) => f.field === name && f.value === v);
      return `<fieldset><legend>${legend}</legend>${entries
        .map(([value, lab, ic]) => {
          const n = counts.get(value) || 0;
          return `<label class="facet" data-zero="${n === 0}"><input type="checkbox" name="${name}" value="${esc(value)}" ${checked(value) ? 'checked' : ''}>${ic ? icon(ic) : ''}<span class="facet__label">${esc(lab)}</span><span class="facet__count">${n}</span></label>`;
        })
        .join('')}</fieldset>`;
    }

    function renderFilters(matched) {
      const active = state.filters.length;
      filtersEl.innerHTML = `
        ${facet('tag', '项目', allTags.map((t) => [t, t, 'tag']), matched, (doc) => sitesByName.get(doc.site).tags)}
        ${facet('type', '内容来源', Object.entries(TYPES).map(([k, v]) => [k, v.label, v.icon]), matched, (doc) => [sectionOf(doc).type])}
        ${facet('kind', '结果类型', Object.entries(KINDS).map(([k, v]) => [k, v.label, v.icon]), matched, (doc) => [doc.kind])}
        ${active ? `<button type="button" class="btn btn--quiet filters__clear" data-clear>清除 ${active} 个筛选</button>` : ''}`;
      toggle.querySelector('[data-active]').textContent = active ? `（${active}）` : '';
    }

    filtersEl.addEventListener('change', (e) => {
      const i = e.target;
      if (i.name === 'tag') {
        if (i.checked) state.scope.push({ field: 'tag', value: i.value });
        else state.scope.splice(state.scope.findIndex((s) => s.field === 'tag' && s.value === i.value), 1);
        bar.render();
      } else {
        if (i.checked) state.filters.push({ field: i.name, value: i.value });
        else state.filters.splice(state.filters.findIndex((f) => f.field === i.name && f.value === i.value), 1);
        qi.renderChips();
      }
      update();
    });
    filtersEl.addEventListener('click', (e) => {
      if (!e.target.closest('[data-clear]')) return;
      state.filters.length = 0;
      qi.renderChips();
      update();
      qi.input.focus();
    });

    function hitHtml(doc, ts, withSite) {
      const site = sitesByName.get(doc.site);
      const sec = sectionOf(doc);
      const crumbs = [];
      if (withSite) crumbs.push(`<li><span class="crumbs__site">${esc(site.title)}</span></li>`);
      if (site.sections.length > 1 || !withSite) crumbs.push(`<li>${esc(sec.title)}</li>`);
      const trail = doc.hierarchy.slice(0, -1).filter((h, i) => !(i === 0 && h === sec.title));
      for (const h of trail) crumbs.push(`<li>${highlight(h, ts)}</li>`);
      const methodBadge = (cls) => `<span class="method ${cls}" data-method="${doc.method}">${doc.method}</span>`;
      const kindCell = doc.kind === 'operation' ? `${methodBadge('')}${icon('braces', 'hit__kind-alt')}` : icon(KINDS[doc.kind].icon);
      const title =
        doc.kind === 'operation'
          ? `${methodBadge('hit__method-inline')}<code>${highlight(doc.title, ts)}</code><span class="hit__summary">${highlight(doc.hierarchy.at(-1), ts)}</span>`
          : `<span class="hit__name">${highlight(doc.title, ts)}</span>`;
      return `<div class="hit__kind" title="${KINDS[doc.kind].label}">${kindCell}</div>
        <div class="hit__body">
          <a class="hit__title" href="${esc(docUrl(doc))}" data-hit>${title}</a>
          <ol class="crumbs" aria-label="位置">${crumbs.join('')}</ol>
          <p class="hit__snippet">${snippet(doc.content, ts)}</p>
          <p class="hit__foot"><span>${KINDS[doc.kind].label}</span><a href="${esc(markdownUrl(doc))}">Markdown</a></p>`;
    }

    /** 按页面合并：同一页面（site + path）的命中合成一条，页面命中优先作代表，其余标题折叠在下面 */
    function hitsHtml(hs, ts, withSite) {
      if (state.group !== 'page') return `<ol class="hits">${hs.map((h) => `<li class="hit">${hitHtml(h.doc, ts, withSite)}</div></li>`).join('')}</ol>`;
      const pages = new Map();
      for (const h of hs) {
        const k = `${h.doc.site}${h.doc.path}`;
        if (!pages.has(k)) pages.set(k, []);
        pages.get(k).push(h);
      }
      let n = 0;
      return `<ol class="hits">${[...pages.values()]
        .map((list) => {
          const lead = list.find((h) => h.doc.kind === 'page') || list[0];
          const rest = list.filter((h) => h !== lead);
          const id = `more-${++n}`;
          return `<li class="hit">${hitHtml(lead.doc, ts, withSite)}${
            rest.length
              ? `<button type="button" class="hitmore" aria-expanded="false" aria-controls="${id}">${icon('chevron')}本页另有 ${rest.length} 处标题命中</button>
                 <ol class="hits hits--nested" id="${id}" hidden>${rest.map((h) => `<li class="hit">${hitHtml(h.doc, ts, false)}</div></li>`).join('')}</ol>`
              : ''
          }</div></li>`;
        })
        .join('')}</ol>`;
    }

    resultsEl.addEventListener('click', (e) => {
      const b = e.target.closest('.hitmore');
      if (!b) return;
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      $(`#${b.getAttribute('aria-controls')}`).hidden = !open;
    });

    function renderResults(matched) {
      const p = parsed();
      const ts = hlTerms(p);
      const hits = matched.filter((m) => passes(m.doc));
      if (!ts.length && !state.filters.length) {
        countEl.innerHTML = '输入关键词开始搜索；输入 <kbd>/</kbd> 可以加条件。';
        resultsEl.innerHTML = `<div class="noresult"><p>常用的查法：</p><ul class="reasons">
          <li>只看一个项目：输入 <kbd>/</kbd> 选「项目」，或直接写 <code>tag:lifeops 主题</code></li>
          <li>找组件：<a href="search.html?q=Button&kind=component">Button</a>，先看别的项目有没有现成的</li>
          <li>找接口：<a href="search.html?q=checkins&type=openapi">checkins</a>，看它在哪个服务</li>
          <li>精确短语：<a href="search.html?q=%22%E6%B7%B1%E8%89%B2%E6%A8%A1%E5%BC%8F%22">"深色模式"</a></li></ul></div>`;
        return;
      }
      const siteCount = new Set(hits.map((h) => h.doc.site)).size;
      const pageCount = new Set(hits.map((h) => h.doc.site + h.doc.path)).size;
      countEl.innerHTML = `共 <strong>${hits.length}</strong> 条结果${state.group === 'page' && hits.length ? `（${pageCount} 个页面）` : ''}${hits.length ? `，来自 ${siteCount} 个站点` : ''}`;
      if (!hits.length) {
        const outOfScope = matched.filter((m) => !inScope(m.doc) && passes(m.doc, 'tag')).length;
        resultsEl.innerHTML = `<div class="noresult"><p>当前范围里没有匹配的内容。</p><ul class="reasons">
          ${state.scope.length && outOfScope ? `<li>范围外还有 <strong>${outOfScope}</strong> 条结果，<button type="button" class="btn btn--quiet" data-widen>改为搜索全部站点</button></li>` : ''}
          ${state.filters.length ? '<li>输入框里有条件标签，删掉一些再看。</li>' : ''}
          ${state.match === 'all' ? '<li>匹配方式是「全部词」，换成「尽量多命中」会放宽。</li>' : ''}
          <li>换一个更短的词，或用组件名、接口路径里的一段。</li></ul></div>`;
        $('[data-widen]', resultsEl)?.addEventListener('click', () => {
          state.scope.length = 0;
          bar.render();
          update();
        });
        return;
      }
      if (state.view === 'mixed') {
        resultsEl.innerHTML = hitsHtml(hits, ts, true);
        return;
      }
      const groups = new Map();
      for (const h of hits) {
        if (!groups.has(h.doc.site)) groups.set(h.doc.site, []);
        groups.get(h.doc.site).push(h);
      }
      const onlySite = state.scope.length === 1 && state.scope[0].field === 'site';
      resultsEl.innerHTML = [...groups]
        .map(([name, hs]) => {
          const site = sitesByName.get(name);
          return `<section class="hitgroup" aria-labelledby="hg-${name}">
            <div class="hitgroup__head"><h2 id="hg-${name}"><a href="site.html?site=${name}">${esc(site.title)}</a></h2><code>${esc(name)}</code>
              <span class="meta">${hs.length} 条</span>${onlySite ? '' : `<button type="button" class="btn btn--quiet meta" data-only="${esc(name)}">只看这个站点</button>`}</div>
            ${hitsHtml(hs, ts, false)}</section>`;
        })
        .join('');
    }

    resultsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-only]');
      if (!b) return;
      state.scope.splice(0, state.scope.length, { field: 'site', value: b.dataset.only });
      bar.render();
      update();
    });

    function update(push = false) {
      const p = new URLSearchParams();
      if (state.text.trim()) p.set('q', state.text.trim());
      for (const s of state.scope) p.append(s.field, s.value);
      for (const f of state.filters) p.append(f.field, f.value);
      if (state.match === 'all') p.set('match', 'all');
      if (state.group === 'page') p.set('group', 'page');
      if (state.view === 'mixed') p.set('view', 'mixed');
      history[push ? 'pushState' : 'replaceState'](null, '', `${location.pathname}${p.size ? `?${p}` : ''}`);
      document.title = state.text.trim() ? `${state.text.trim()} 的搜索结果 - sitehub` : '搜索 - sitehub';
      const pq = parsed();
      const any = pq.words.length || pq.phrases.length || state.filters.length;
      const matched = any
        ? D.documents
            .map((doc) => ({ doc, score: pq.words.length || pq.phrases.length ? score(doc, pq) : 1 }))
            .filter((m) => m.score > 0)
            .sort((a, b) => b.score - a.score)
        : [];
      renderFilters(matched);
      renderResults(matched);
    }

    let timer;
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(() => update(), 80);
    }

    // 键盘：搜索框 ↓ 进入结果（菜单关闭时），结果间 ↑↓，Esc 回搜索框
    qi.input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && qi.input.getAttribute('aria-expanded') !== 'true') {
        const first = $('[data-hit]');
        if (first) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    resultsEl.addEventListener('keydown', (e) => {
      const hits = $$('[data-hit]', resultsEl).filter((h) => h.offsetParent !== null);
      const i = hits.indexOf(document.activeElement);
      if (i === -1) return;
      if (e.key === 'ArrowDown' && hits[i + 1]) {
        e.preventDefault();
        hits[i + 1].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        (hits[i - 1] || qi.input).focus();
      } else if (e.key === 'Escape') qi.input.focus();
    });

    update();
  }

  /* ---------- 页面：站点详情（For Agents 面板） ---------- */

  function agentPrompt(site) {
    const project = site.tags[0];
    return `请用 sitehub 查阅「${site.title}」（站点 ${site.name}${project ? `，项目 ${project}` : ''}）。

1. 优先用 sitehub CLI：没有的话先安装 sitehub skill，按 skill 里的说明装好 CLI。
   搜索：sitehub search "<关键词>" --site ${site.name}
   读取：sitehub read ${site.name} <页面路径>
2. 宿主已配置 sitehub MCP 时，也可以用 search_docs（site: "${site.name}"）找页面，再用 read_page 读全文。
3. 两者都没有时，读 ${siteUrl(site.name, '/llms.txt')}，按需读单页的 .md 地址；不要整份读取 llms-full.txt。

先限定站点或项目再搜索，不要下载整站文档；回答时注明引用的页面地址。`;
  }

  async function copy(text) {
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

  function siteV2() {
    basePages.site();
    const box = $('[data-site-agent]');
    if (!box) return;
    const name = new URLSearchParams(location.search).get('site') || 'lifeops-dev';
    const site = sitesByName.get(name);
    if (!site) return;
    $('#agent-title').textContent = '给 Agent 用';
    const prompt = agentPrompt(site);
    const panel = document.createElement('div');
    panel.className = 'panel agentprompt';
    panel.innerHTML = `<p>把这段提示词交给 Agent：它会用 sitehub 的 CLI 或 MCP 在本站搜索、按页读取，不用下载整站文档。</p>
      <div class="agentprompt__actions">
        <button type="button" class="btn btn--primary" data-agent-copy>${icon('copy')}<span>复制给 Agent</span></button>
        <button type="button" class="btn btn--quiet" aria-expanded="false" aria-controls="agent-prompt">查看提示词</button>
      </div>
      <pre id="agent-prompt" hidden>${esc(prompt)}</pre>
      <details class="agentprompt__more"><summary>${icon('chevron')}更多入口：llms.txt、分区清单、页面 Markdown、MCP 调用</summary></details>`;
    box.replaceWith(panel);
    box.classList.remove('panel');
    $('details', panel).append(box);

    const btn = $('[data-agent-copy]', panel);
    btn.addEventListener('click', async () => {
      if (!(await copy(prompt))) return;
      btn.dataset.copied = 'true';
      $('use', btn).setAttribute('href', '#i-check');
      $('span', btn).textContent = '已复制';
      live.textContent = '提示词已复制到剪贴板';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.dataset.copied = 'false';
        $('use', btn).setAttribute('href', '#i-copy');
        $('span', btn).textContent = '复制给 Agent';
      }, 1600);
    });
    const view = $('[aria-controls="agent-prompt"]', panel);
    view.addEventListener('click', () => {
      const open = view.getAttribute('aria-expanded') !== 'true';
      view.setAttribute('aria-expanded', String(open));
      view.textContent = open ? '收起提示词' : '查看提示词';
      $('#agent-prompt', panel).hidden = !open;
    });
  }

  return { portal: portalV2, search: searchV2, site: siteV2 };
};
