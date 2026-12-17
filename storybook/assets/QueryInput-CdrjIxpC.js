import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{n as s,r as c}from"./LiveRegion-DgeyEjML.js";import{n as l,t as u}from"./Icon-CwBtfD3Q.js";import{n as d,t as f}from"./OptionList-B3P2emGq.js";import{n as p,t as m}from"./SyntaxHelpCard-Ztky17Av.js";function h(e){if(!e)return!1;let t=e.charCodeAt(0);return t>=9&&t<=13||t===32||t===133||t===160||t===5760||t>=8192&&t<=8202||t===8232||t===8233||t===8239||t===8287||t===12288}function g(e){let t=[],n=0;for(;n<e.length;){if(h(e[n])){n++;continue}let r=n,i=!1;for(;r<e.length;){let t=e[r];if(i&&t===`\\`)r+=2;else{if(t===`"`&&(i=!i),!i&&h(t))break;r++}}t.push({raw:e.slice(n,r),start:n,end:r,closed:!i}),n=r}return t}function _(e){if(!e.startsWith(`"`))return e.includes(`"`)?void 0:e;if(!e.endsWith(`"`)||e.length<2)return;let t=``,n=[];function r(){n.length&&=(t+=new TextDecoder(`utf-8`,{ignoreBOM:!0}).decode(new Uint8Array(n)),0)}let i=e.slice(1,-1);for(let e=0;e<i.length;e++){let a=i[e];if(a===`"`||a===`
`)return;if(a!==`\\`){r(),t+=a;continue}let o=i[++e]??``,s={a:`\x07`,b:`\b`,f:`\f`,n:`
`,r:`\r`,t:`	`,v:`\v`,"\\":`\\`,'"':`"`};if(Object.hasOwn(s,o)){r(),t+=s[o];continue}let c=/^[0-7]$/.test(o),l=c?3:o===`x`?2:o===`u`?4:o===`U`?8:0;if(!l)return;let u=c?e:e+1,d=i.slice(u,u+l);if(d.length!==l||!(c?/^[0-7]+$/:/^[\da-f]+$/i).test(d))return;let f=Number.parseInt(d,c?8:16);if((c||o===`x`)&&f>255||f>1114111||f>=55296&&f<=57343)return;c||o===`x`?n.push(f):(r(),t+=String.fromCodePoint(f)),e=u+l-1}return r(),t}function ee(e){return g(e).map(({raw:e,closed:t})=>{if(!t)return{kind:`text`,value:e};if(e.toLowerCase()===`in:title`)return{kind:`inTitle`,raw:e};let n=e.indexOf(`:`),r=e.slice(0,n).toLowerCase();if(n>0&&Object.hasOwn(v,r)){let t=_(e.slice(n+1));if(t!==void 0&&t!==``)return{kind:`filter`,field:r,value:t,raw:e}}if(e.startsWith(`"`)){let t=_(e);if(t!==void 0)return{kind:`phrase`,value:t,raw:e}}if(e.startsWith(`-`)&&e.length>1){let t=_(e.slice(1));if(t!==void 0)return{kind:`exclude`,value:t,raw:e}}return{kind:`text`,value:e}})}var v;function y(){return(y=e((()=>{v={tag:!0,site:!0,type:!0,kind:!0,section:!0}})))()}function b(e,t){let n=t.replace(/^\//,``).toLowerCase();return e.filter(e=>[e.label.replace(/^\//,``),...e.aliases].some(e=>e.toLowerCase().startsWith(n)))}function x({id:e,commands:t=w,query:n=``,command:i,options:a=[],activeIndex:o,onActiveIndexChange:s,onSelectCommand:c,onSelectOption:l,onBack:u,className:d,...p}){let m=b(t,n);if(!i&&m.length===0)return null;let h=i?r.queryInput.chooseField(i.label.replace(/^\//,``)):r.slashMenu.label;return(0,S.jsxs)(`div`,{...p,className:[`qmenu`,d].filter(Boolean).join(` `),children:[(0,S.jsxs)(`div`,{className:`qmenu__head`,children:[(0,S.jsx)(`strong`,{children:h}),i?.hint&&(0,S.jsx)(`code`,{className:`qmenu__fieldhint`,children:i.hint}),!i&&(0,S.jsx)(`span`,{className:`qmenu__filterhint`,children:r.slashMenu.filterHint}),i?(0,S.jsx)(`button`,{type:`button`,className:`qmenu__back`,onMouseDown:e=>e.preventDefault(),onClick:u,children:r.slashMenu.back}):null]}),(0,S.jsx)(f,{id:e,label:h,options:i?a:m.map(e=>({value:e.id,label:e.label,hint:e.hint})),activeIndex:o,presentation:i?void 0:Object.fromEntries(m.map(e=>[e.id,{icon:e.icon,description:e.description,hint:e.hint}])),onActiveIndexChange:s,onSelect:e=>{if(i)l(e);else{let t=m.find(t=>t.id===e.value);t&&c(t)}}}),(0,S.jsxs)(`div`,{className:`qmenu__foot`,children:[(0,S.jsxs)(`span`,{children:[(0,S.jsx)(`kbd`,{children:`↑`}),(0,S.jsx)(`kbd`,{children:`↓`}),` `,r.slashMenu.choose]}),(0,S.jsxs)(`span`,{children:[(0,S.jsx)(`kbd`,{children:`Enter`}),` `,r.slashMenu.accept]}),(0,S.jsxs)(`span`,{children:[(0,S.jsx)(`kbd`,{children:`Esc`}),` `,i?r.slashMenu.back:r.slashMenu.dismiss]})]})]})}var S,C,w;function T(){return(T=e((()=>{i(),d(),S=n(),C=r.slashMenu.commands,w=[{id:`tag`,...C.tag,aliases:[`xm`,`tag`],kind:`pick`,field:`tag`,icon:`hash`},{id:`site`,...C.site,aliases:[`zd`,`site`],kind:`pick`,field:`site`,icon:`window`},{id:`type`,...C.type,aliases:[`lx`,`type`],kind:`pick`,field:`type`,icon:`book`,options:()=>[`starlight`,`storybook`,`openapi`,`html`].map(e=>({value:e,label:e}))},{id:`kind`,...C.kind,aliases:[`zl`,`kind`],kind:`pick`,field:`kind`,icon:`grid`,options:()=>[`page`,`heading`,`component`,`operation`].map(e=>({value:e,label:r.kinds[e]}))},{id:`phrase`,...C.phrase,aliases:[`dy`,`phrase`],kind:`insert`,insert:`""`,icon:`doc`},{id:`exclude`,...C.exclude,aliases:[`pc`,`exclude`],kind:`insert`,insert:`-`,icon:`filter`},{id:`title`,...C.title,aliases:[`bt`,`title`],kind:`insert`,insert:`in:title `,icon:`search`},{id:`group`,...C.group,aliases:[`hb`,`group`],kind:`action`,icon:`grid`}],x.__docgenInfo={description:`在输入框下展示两级查询命令时使用；不用于全局操作面板（改用对话框）。
@experimental`,methods:[],displayName:`SlashMenu`,props:{id:{required:!0,tsType:{name:`string`},description:`与宿主组合框关联的列表标识。`},commands:{required:!1,tsType:{name:`union`,raw:`readonly SlashCommand[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`命令定义。`,defaultValue:{value:`[
  {
    id: 'tag',
    ...commandMessages.tag,
    aliases: ['xm', 'tag'],
    kind: 'pick',
    field: 'tag',
    icon: 'hash',
  },
  {
    id: 'site',
    ...commandMessages.site,
    aliases: ['zd', 'site'],
    kind: 'pick',
    field: 'site',
    icon: 'window',
  },
  {
    id: 'type',
    ...commandMessages.type,
    aliases: ['lx', 'type'],
    kind: 'pick',
    field: 'type',
    icon: 'book',
    options: () =>
      ['starlight', 'storybook', 'openapi', 'html'].map((value) => ({
        value,
        label: value,
      })),
  },
  {
    id: 'kind',
    ...commandMessages.kind,
    aliases: ['zl', 'kind'],
    kind: 'pick',
    field: 'kind',
    icon: 'grid',
    options: () =>
      ['page', 'heading', 'component', 'operation'].map((value) => ({
        value,
        label: messages.kinds[value as keyof typeof messages.kinds],
      })),
  },
  {
    id: 'phrase',
    ...commandMessages.phrase,
    aliases: ['dy', 'phrase'],
    kind: 'insert',
    insert: '""',
    icon: 'doc',
  },
  {
    id: 'exclude',
    ...commandMessages.exclude,
    aliases: ['pc', 'exclude'],
    kind: 'insert',
    insert: '-',
    icon: 'filter',
  },
  {
    id: 'title',
    ...commandMessages.title,
    aliases: ['bt', 'title'],
    kind: 'insert',
    insert: 'in:title ',
    icon: 'search',
  },
  {
    id: 'group',
    ...commandMessages.group,
    aliases: ['hb', 'group'],
    kind: 'action',
    icon: 'grid',
  },
]`,computed:!1}},query:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`不含触发符的命令前缀。`,defaultValue:{value:`''`,computed:!1}},command:{required:!1,tsType:{name:`union`,raw:`SlashCommand | null | undefined`,elements:[{name:`SlashCommand`},{name:`null`},{name:`undefined`}]},description:`二级菜单命令；null 展示一级命令。`},options:{required:!1,tsType:{name:`union`,raw:`readonly QueryOption[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`宿主提供的二级候选。`,defaultValue:{value:`[]`,computed:!1}},activeIndex:{required:!1,tsType:{name:`union`,raw:`number | undefined`,elements:[{name:`number`},{name:`undefined`}]},description:`输入宿主持有的高亮索引。`},onActiveIndexChange:{required:!1,tsType:{name:`union`,raw:`((index: number) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`指针切换高亮项的通知。`},onSelectCommand:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(command: SlashCommand) => void`,signature:{arguments:[{type:{name:`SlashCommand`},name:`command`}],return:{name:`void`}}},description:`选择一级命令。`},onSelectOption:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(option: QueryOption) => void`,signature:{arguments:[{type:{name:`QueryOption`},name:`option`}],return:{name:`void`}}},description:`选择二级候选。`},onBack:{required:!1,tsType:{name:`union`,raw:`(() => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`返回一级命令。`}},composes:[`Omit`]}})))()}function E({size:e=`lg`,value:t,defaultValue:n=k,onValueChange:i,label:o=r.queryInput.label,hiddenLabel:c=!0,id:l,name:d=`q`,placeholder:p,inputRef:_,onKeyDown:v,shortcutHint:y=`/`,hideFields:S=[],suggestions:C=[],commands:T=w,onCommand:E,showFilterButton:j=!1,help:te,docsHref:M,className:ne,...re}){let[N,P]=a({value:t,defaultValue:n,onChange:i}),F=(0,D.useRef)(null),I=(0,D.useRef)(!1),[L,R]=(0,D.useState)(null),[ie,z]=(0,D.useState)(0),[B,V]=(0,D.useState)(null),H=`${l}-options`,ae=L?.field?C.find(e=>e.field===L.field)?.values??L.command?.options?.()??[]:[],U=L?ae.filter(e=>e.value.toLowerCase().startsWith(L.query.toLowerCase())||e.label.toLowerCase().startsWith(L.query.toLowerCase())).sort((e,t)=>Number(t.value.toLowerCase()===L.query.toLowerCase()||t.label.toLowerCase()===L.query.toLowerCase())-Number(e.value.toLowerCase()===L.query.toLowerCase()||e.label.toLowerCase()===L.query.toLowerCase())):[];function W(e){let t=C.find(t=>t.field===e.field)?.values.find(t=>t.value===e.value);return t?t.label:e.field===`kind`&&Object.hasOwn(r.kinds,e.value)?r.kinds[e.value]:e.value}let G=L?b(T,L.query):[],K=L?.field?U.length:G.length,q=Math.max(0,Math.min(ie,K-1)),J=L!==null&&(L.field!==void 0||K>0);function Y(e){requestAnimationFrame(()=>{F.current?.focus(),F.current?.setSelectionRange(e,e)})}function X(e,t=null,n=e.length){if(!L)return;let r=N.text.slice(0,L.start)+e+N.text.slice(L.end);P({...N,text:r}),R(t),z(0),Y(L.start+n)}function Z(e){if(!L)return;let t=N.text.slice(0,L.start)+N.text.slice(L.end),n=N.filters.some(t=>t.field===e.field&&t.value===e.value);P({text:t,filters:n?N.filters:[...N.filters,e]}),s(r.queryInput.convertedFilters(1)),R(null),V(null),Y(L.start)}function oe(e){if(L){if(e.kind===`pick`){let t=e.field??(Object.hasOwn(A,e.id)?e.id:void 0);if(!t)return;let n=`${t}:`;X(n,{start:L.start,end:L.start+n.length,query:``,command:e,field:t})}else if(e.kind===`insert`){let t=e.insert??``;X(t,null,e.id===`phrase`?1:t.length)}else X(``),E?.(e.id)}}function Q(e,t){let n=g(e),i=[...N.filters],a=``,o=0,c=0;for(let r of n){let n=ee(r.raw)[0];(t||r.end<e.length)&&n?.kind===`filter`&&n.field!==`section`&&(a+=e.slice(o,r.start),o=r.end,h(e[o])&&o++,c++,i.some(e=>e.field===n.field&&e.value===n.value)||i.push({field:n.field,value:n.value}))}return c?(a+=e.slice(o),P({text:a,filters:i}),s(r.queryInput.convertedFilters(c)),R(null),V(null),!0):!1}function $(e,t){let n=g(e).find(e=>e.start<=t&&t<=e.end);if(!n?.closed||n.raw.includes(`"`)){R(null);return}let r=e.slice(n.start,t),{start:i,end:a}=n;if(/^[/、]/.test(r)){let e=r.slice(1);R(b(T,e).length?{start:i,end:a,query:e,command:null}:null)}else{let e=/^(tag|site|type|kind):(.*)$/i.exec(r);if(!e){R(null);return}let t=e[1]?.toLowerCase();R({start:i,end:a,query:e[2]??``,field:t,command:L?.field===t?L.command:null})}z(0)}function se(e){P({...N,filters:N.filters.filter((t,n)=>n!==e)}),V(null),F.current?.focus()}function ce(e){if(v?.(e),!(e.defaultPrevented||I.current||e.nativeEvent.isComposing||e.keyCode===229)){if(J&&L){if(e.key===`Tab`){R(null);return}if(e.key===`Escape`){e.preventDefault(),e.stopPropagation(),L.command?X(`/`,{start:L.start,end:L.start+1,query:``,command:null}):R(null);return}if(e.key===`ArrowDown`||e.key===`ArrowUp`){e.preventDefault(),K&&z((q+(e.key===`ArrowDown`?1:-1)+K)%K);return}if(e.key===`Enter`&&K){if(e.preventDefault(),L.field){let e=U[q];e&&Z({field:L.field,value:e.value})}else{let e=G[q];e&&oe(e)}return}}if(e.key===`Enter`&&Q(N.text,!0))e.preventDefault();else if(e.key===`Backspace`&&N.text===``){let t=N.filters.findLastIndex(e=>!S.includes(e.field));if(t>=0){if(e.preventDefault(),B===t)se(t);else{V(t);let e=N.filters[t];e&&s(r.queryInput.confirmRemove(r.queryInput.fields[e.field],W(e)))}}}else V(null)}}let le=new Map;return(0,O.jsxs)(`div`,{...re,className:[`searchbox`,e===`lg`&&`searchbox--lg`,`qinput`,ne].filter(Boolean).join(` `),onBlur:e=>{re.onBlur?.(e),e.currentTarget.contains(e.relatedTarget)||R(null)},children:[(0,O.jsx)(u,{name:`search`}),c?(0,O.jsx)(`label`,{className:`visually-hidden`,htmlFor:l,children:o}):null,(0,O.jsx)(`ul`,{className:`qchips`,role:`list`,"aria-label":r.queryInput.filters,children:N.filters.map((e,t)=>{let n=JSON.stringify([e.field,e.value]),i=le.get(n)??0;return le.set(n,i+1),S.includes(e.field)?null:(0,O.jsxs)(`li`,{className:`qchip`,"data-selected":B===t,children:[(0,O.jsx)(`span`,{className:`qchip__field`,children:r.queryInput.fields[e.field]}),(0,O.jsx)(`span`,{className:`qchip__value`,children:W(e)}),(0,O.jsx)(`button`,{className:`qchip__remove`,type:`button`,"aria-label":r.queryInput.removeFilter(r.queryInput.fields[e.field],W(e)),onClick:()=>se(t),children:(0,O.jsx)(u,{name:`x`})})]},`${n}-${i}`)})}),(0,O.jsx)(`input`,{ref:e=>{if(F.current=e,typeof _==`function`)return _(e);_&&(_.current=e)},id:l,name:d,type:`text`,autoComplete:`off`,placeholder:p,"aria-label":c?void 0:o,role:`combobox`,"aria-autocomplete":`list`,"aria-haspopup":`listbox`,"aria-expanded":J,"aria-controls":J?H:void 0,"aria-activedescendant":J&&K?`${H}-option-${q}`:void 0,value:N.text,onKeyDown:ce,onCompositionStart:()=>{I.current=!0},onCompositionEnd:e=>{I.current=!1;let t=e.currentTarget.value;Q(t,!1)||(P({...N,text:t}),$(t,e.currentTarget.selectionStart??t.length))},onChange:e=>{let t=e.target.value;V(null),(I.current||!Q(t,!1))&&(P({...N,text:t}),I.current||$(t,e.target.selectionStart??t.length))},onClick:e=>$(N.text,e.currentTarget.selectionStart??N.text.length),"data-search-input":``}),j?(0,O.jsx)(`button`,{className:`qinput__btn qinput__slash`,type:`button`,"aria-label":r.queryInput.filterButton,"aria-expanded":J,"aria-controls":J?H:void 0,onClick:()=>{let e=N.text&&!h(N.text.at(-1))?` `:``,t=`${N.text}${e}/`;P({...N,text:t}),R({start:t.length-1,end:t.length,query:``,command:null}),z(0),Y(t.length)},children:`/`}):null,te??(M?(0,O.jsx)(m,{docsHref:M}):null),y===null?null:(0,O.jsx)(`kbd`,{title:r.search.shortcutTitle,children:y}),J&&L?L.field&&!L.command?(0,O.jsxs)(`div`,{className:`qmenu`,children:[(0,O.jsx)(`div`,{className:`qmenu__head`,children:(0,O.jsx)(`strong`,{children:r.queryInput.chooseField(r.queryInput.fields[L.field])})}),(0,O.jsx)(f,{id:H,label:r.queryInput.chooseField(r.queryInput.fields[L.field]),options:U,emptyMessage:r.queryInput.noOptions,activeIndex:q,onActiveIndexChange:z,onSelect:e=>Z({field:L.field,value:e.value})})]}):(0,O.jsx)(x,{id:H,commands:T,query:L.query,command:L.command,options:U,activeIndex:q,onActiveIndexChange:z,onSelectCommand:oe,onSelectOption:e=>{L.field&&Z({field:L.field,value:e.value})},onBack:()=>X(`/`,{start:L.start,end:L.start+1,query:``,command:null})}):null]})}var D,O,k,A;function j(){return(j=e((()=>{o(),D=t(),i(),d(),y(),l(),c(),T(),p(),O=n(),k={text:``,filters:[]},A={tag:!0,site:!0,type:!0,kind:!0},E.__docgenInfo={description:`需要带语法标签和本地命令补全的大搜索框时使用；不用于紧凑纯文本查询（改用 SearchBox）。
不管理 URL、持久化、网络或服务端验证。
@experimental`,methods:[],displayName:`QueryInput`,props:{size:{required:!1,tsType:{name:`union`,raw:`'lg' | undefined`,elements:[{name:`literal`,value:`'lg'`},{name:`undefined`}]},description:`仅支持带语法的大尺寸输入框。`,defaultValue:{value:`'lg'`,computed:!1}},value:{required:!1,tsType:{name:`union`,raw:`QueryState | undefined`,elements:[{name:`QueryState`},{name:`undefined`}]},description:`受控正文与筛选标签。`},defaultValue:{required:!1,tsType:{name:`union`,raw:`QueryState | undefined`,elements:[{name:`QueryState`},{name:`undefined`}]},description:`非受控初始正文与筛选标签。`,defaultValue:{value:`{ text: '', filters: [] }`,computed:!1}},onValueChange:{required:!1,tsType:{name:`union`,raw:`((value: QueryState) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`报告正文与筛选变化，不操作路由。`},label:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`输入框的无障碍名称。`,defaultValue:{value:`messages.queryInput.label`,computed:!0}},hiddenLabel:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`是否渲染视觉隐藏的内部标签。`,defaultValue:{value:`true`,computed:!1}},id:{required:!0,tsType:{name:`string`},description:`输入框 ID；其余原生属性及 ref 传给根元素。`},name:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`原生输入框名称。`,defaultValue:{value:`'q'`,computed:!1}},placeholder:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`输入占位提示。`},inputRef:{required:!1,tsType:{name:`union`,raw:`Ref<HTMLInputElement> | undefined`,elements:[{name:`Ref`,elements:[{name:`HTMLInputElement`}],raw:`Ref<HTMLInputElement>`},{name:`undefined`}]},description:`输入元素 ref，与根元素 ref 分离。`},onKeyDown:{required:!1,tsType:{name:`union`,raw:`KeyboardEventHandler<HTMLInputElement> | undefined`,elements:[{name:`KeyboardEventHandler`,elements:[{name:`HTMLInputElement`}],raw:`KeyboardEventHandler<HTMLInputElement>`},{name:`undefined`}]},description:`在组件处理之前调用的键盘回调。`},shortcutHint:{required:!1,tsType:{name:`union`,raw:`string | null | undefined`,elements:[{name:`string`},{name:`null`},{name:`undefined`}]},description:`快捷键提示；null 隐藏提示。`,defaultValue:{value:`'/'`,computed:!1}},hideFields:{required:!1,tsType:{name:`union`,raw:`readonly ('tag' | 'site')[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`在其他范围视图显示的字段；状态仍保留。`,defaultValue:{value:`[]`,computed:!1}},suggestions:{required:!1,tsType:{name:`union`,raw:`readonly QuerySuggestions[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`字段补全与选择命令使用的候选值。`,defaultValue:{value:`[]`,computed:!1}},commands:{required:!1,tsType:{name:`union`,raw:`readonly SlashCommand[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`斜杠菜单提供的命令。`,defaultValue:{value:`[
  {
    id: 'tag',
    ...commandMessages.tag,
    aliases: ['xm', 'tag'],
    kind: 'pick',
    field: 'tag',
    icon: 'hash',
  },
  {
    id: 'site',
    ...commandMessages.site,
    aliases: ['zd', 'site'],
    kind: 'pick',
    field: 'site',
    icon: 'window',
  },
  {
    id: 'type',
    ...commandMessages.type,
    aliases: ['lx', 'type'],
    kind: 'pick',
    field: 'type',
    icon: 'book',
    options: () =>
      ['starlight', 'storybook', 'openapi', 'html'].map((value) => ({
        value,
        label: value,
      })),
  },
  {
    id: 'kind',
    ...commandMessages.kind,
    aliases: ['zl', 'kind'],
    kind: 'pick',
    field: 'kind',
    icon: 'grid',
    options: () =>
      ['page', 'heading', 'component', 'operation'].map((value) => ({
        value,
        label: messages.kinds[value as keyof typeof messages.kinds],
      })),
  },
  {
    id: 'phrase',
    ...commandMessages.phrase,
    aliases: ['dy', 'phrase'],
    kind: 'insert',
    insert: '""',
    icon: 'doc',
  },
  {
    id: 'exclude',
    ...commandMessages.exclude,
    aliases: ['pc', 'exclude'],
    kind: 'insert',
    insert: '-',
    icon: 'filter',
  },
  {
    id: 'title',
    ...commandMessages.title,
    aliases: ['bt', 'title'],
    kind: 'insert',
    insert: 'in:title ',
    icon: 'search',
  },
  {
    id: 'group',
    ...commandMessages.group,
    aliases: ['hb', 'group'],
    kind: 'action',
    icon: 'grid',
  },
]`,computed:!1}},onCommand:{required:!1,tsType:{name:`union`,raw:`((id: string) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`交给调用方执行的命令，如分组。`},showFilterButton:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`是否显示窄屏触摸命令入口。`,defaultValue:{value:`false`,computed:!1}},help:{required:!1,tsType:{name:`ReactNode`},description:`输入操作区内的自定义帮助控件。`},docsHref:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`标准语法帮助的文档地址。`}},composes:[`Omit`]}})))()}export{T as a,w as i,j as n,x as r,E as t};