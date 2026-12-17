import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{n as s,r as c}from"./LiveRegion-DgeyEjML.js";import{n as l,t as u}from"./Icon-CwBtfD3Q.js";import{n as d,t as f}from"./OptionList-B3P2emGq.js";function p(e){return JSON.stringify([e.field,e.value])}function m(e,t){let n=new Set(e.map(p)),r=new Set(t.map(p));return n.size===r.size&&[...n].every(e=>r.has(e))}function h({scopes:e,defaultScopes:t=[],onScopesChange:n,options:i,summary:o,onClear:c,plans:l,defaultPlans:d=[],onPlansChange:h,className:v,ref:y,onKeyDown:b,...x}){let[S,C]=a({value:e,defaultValue:t,onChange:n}),w=S.filter((e,t)=>S.findIndex(t=>p(t)===p(e))===t),[T,E]=a({value:l,defaultValue:d,onChange:h}),[D,O]=(0,g.useState)(null),[k,A]=(0,g.useState)(``),j=(0,g.useRef)(null),M=(0,g.useRef)(null),N=(0,g.useRef)(null),P=(0,g.useRef)(null),F=(0,g.useId)(),I=r.scopeBar;function L(){O(null),(D===`scope`?M:N).current?.focus()}(0,g.useEffect)(()=>{if(!D)return;D===`plans`&&(P.current?.disabled?j.current?.querySelector(`.planlist__apply`)?.focus():P.current?.focus());let e=e=>{j.current?.contains(e.target)||O(null)};return document.addEventListener(`pointerdown`,e),()=>document.removeEventListener(`pointerdown`,e)},[D]);function R(e,t){let n=w.some(n=>n.field===e&&n.value===t.value);C(n?w.filter(n=>n.field!==e||n.value!==t.value):[...w,{field:e,value:t.value,label:t.label}]),L()}function z(e){C(m(w,e.scope)?[]:e.scope.map(e=>({...e}))),s(I.switched(e.name))}function B(){let e=k.trim();if(!e||!w.length)return;let t={name:e,scope:w.map(e=>({...e}))};E([t,...T.filter(t=>t.name!==e)]),s(I.saved(e)),A(``),L()}return(0,_.jsxs)(`div`,{...x,className:[`scopebar`,v].filter(Boolean).join(` `),ref:e=>{if(j.current=e,typeof y==`function`)return y(e);y&&(y.current=e)},onKeyDown:e=>{b?.(e),!e.defaultPrevented&&e.key===`Escape`&&D&&(e.preventDefault(),e.stopPropagation(),L())},children:[o!==void 0&&(0,_.jsx)(`div`,{className:`scopebar__summary`,children:o}),(0,_.jsx)(`span`,{className:`scopebar__label`,id:`${F}-label`,children:I.label}),(0,_.jsx)(`ul`,{className:`scopebar__chips`,"aria-labelledby":`${F}-label`,children:w.length?w.map(e=>(0,_.jsxs)(`li`,{className:`scopebar__chip`,children:[(0,_.jsxs)(`span`,{children:[e.field===`tag`?I.tags:I.sites,` `,e.label]}),(0,_.jsx)(`button`,{type:`button`,className:`scopebar__remove`,"aria-label":I.removeScope(e.field===`tag`?I.tags:I.sites,e.label),onClick:()=>{C(w.filter(t=>p(t)!==p(e))),M.current?.focus()},children:(0,_.jsx)(u,{name:`x`})})]},p(e))):(0,_.jsx)(`li`,{className:`scopebar__all`,children:I.all})}),(0,_.jsx)(`button`,{ref:M,type:`button`,className:`btn btn--quiet scopebar__add`,"aria-expanded":D===`scope`,"aria-controls":`${F}-scope`,onClick:()=>D===`scope`?L():O(`scope`),children:I.add}),w.length>0&&(0,_.jsx)(`button`,{type:`button`,className:`btn btn--quiet scopebar__add`,onClick:()=>{C([]),c?.()},children:I.clear}),D===`scope`&&(0,_.jsxs)(`div`,{className:`scopebar__popup scopebar__options`,id:`${F}-scope`,children:[(0,_.jsx)(`div`,{className:`qmenu__group`,children:I.tags}),(0,_.jsx)(f,{id:`${F}-tags`,icon:`hash`,label:I.chooseTag,options:i.tags,selectedValues:w.filter(e=>e.field===`tag`).map(e=>e.value),focusable:!0,autoFocus:!0,onSelect:e=>R(`tag`,e)}),(0,_.jsx)(`div`,{className:`qmenu__group`,children:I.sites}),(0,_.jsx)(f,{id:`${F}-sites`,icon:`window`,label:I.chooseSite,options:i.sites,selectedValues:w.filter(e=>e.field===`site`).map(e=>e.value),focusable:!0,autoFocus:!i.tags.length,onSelect:e=>R(`site`,e)}),(0,_.jsxs)(`div`,{className:`qmenu__foot`,children:[(0,_.jsx)(`span`,{children:I.siteCount(i.sites.length)}),(0,_.jsxs)(`span`,{children:[(0,_.jsx)(`kbd`,{children:`↑`}),(0,_.jsx)(`kbd`,{children:`↓`}),` `,r.slashMenu.choose]}),(0,_.jsxs)(`span`,{children:[(0,_.jsx)(`kbd`,{children:`Enter`}),` `,r.slashMenu.accept]}),(0,_.jsxs)(`span`,{children:[(0,_.jsx)(`kbd`,{children:`Esc`}),` `,r.slashMenu.dismiss]})]})]}),(0,_.jsxs)(`fieldset`,{className:`scopeplans`,"aria-label":I.plans,children:[(0,_.jsx)(`span`,{className:`scopeplans__label`,children:I.plans}),T.slice(0,3).map(e=>(0,_.jsx)(`button`,{type:`button`,className:`scopeplans__plan`,"aria-pressed":m(w,e.scope),onClick:()=>z(e),children:e.name},e.name)),(0,_.jsxs)(`button`,{ref:N,type:`button`,className:`btn btn--quiet scopeplans__manage`,"aria-expanded":D===`plans`,"aria-controls":`${F}-plans`,onClick:()=>D===`plans`?L():O(`plans`),children:[T.length>3?I.more(T.length-3):T.length?I.manage:I.saveCurrent,(0,_.jsx)(u,{name:`chevron-down`})]}),D===`plans`&&(0,_.jsxs)(`section`,{className:`scopebar__popup scopeplans__panel`,id:`${F}-plans`,"aria-label":I.manage,children:[(0,_.jsx)(`h2`,{children:I.plans}),(0,_.jsx)(`p`,{className:`scopeplans__description`,children:I.description}),T.length?(0,_.jsx)(`ul`,{className:`planlist`,children:T.map(e=>(0,_.jsxs)(`li`,{children:[(0,_.jsxs)(`button`,{type:`button`,className:`planlist__apply`,"aria-pressed":m(w,e.scope),onClick:()=>{z(e),L()},children:[(0,_.jsx)(`strong`,{children:e.name}),` `,(0,_.jsx)(`span`,{children:e.scope.map(e=>e.label).join(` · `)})]}),(0,_.jsx)(`button`,{type:`button`,className:`btn btn--quiet`,"aria-label":I.deletePlan(e.name),onClick:()=>{E(T.filter(t=>t.name!==e.name)),s(I.deleted(e.name)),N.current?.focus()},children:(0,_.jsx)(`svg`,{"aria-hidden":`true`,viewBox:`0 0 16 16`,width:`16`,height:`16`,fill:`none`,stroke:`currentColor`,children:(0,_.jsx)(`path`,{d:`m4 4 8 8M12 4l-8 8`})})})]},e.name))}):(0,_.jsx)(`p`,{children:I.emptyPlans}),(0,_.jsxs)(`div`,{className:`planform`,children:[(0,_.jsx)(`label`,{htmlFor:`${F}-name`,children:I.saveCurrent}),(0,_.jsxs)(`div`,{className:`planform__row`,children:[(0,_.jsx)(`input`,{ref:P,id:`${F}-name`,className:`planform__input`,placeholder:I.namePlaceholder,value:k,disabled:!w.length,onChange:e=>A(e.target.value),onKeyDown:e=>{e.nativeEvent.isComposing||e.nativeEvent.keyCode===229||e.key===`Enter`&&(e.preventDefault(),e.stopPropagation(),e.nativeEvent.isComposing||B())}}),(0,_.jsx)(`button`,{type:`button`,className:`btn btn--primary`,disabled:!w.length||!k.trim(),onClick:B,children:I.save})]})]})]})]})]})}var g,_;function v(){return(v=e((()=>{o(),g=t(),i(),d(),l(),c(),_=n(),h.__docgenInfo={description:`在展示共享项目、站点范围及命名方案时使用；不用于查询或持久化（改由调用方管理）。
@experimental`,methods:[],displayName:`ScopeBar`,props:{scopes:{required:!1,tsType:{name:`union`,raw:`Scope[] | undefined`,elements:[{name:`Array`,elements:[{name:`Scope`}],raw:`Scope[]`},{name:`undefined`}]},description:`受控范围。`},defaultScopes:{required:!1,tsType:{name:`union`,raw:`Scope[] | undefined`,elements:[{name:`Array`,elements:[{name:`Scope`}],raw:`Scope[]`},{name:`undefined`}]},description:`非受控初始范围。`,defaultValue:{value:`[]`,computed:!1}},onScopesChange:{required:!1,tsType:{name:`union`,raw:`((scopes: Scope[]) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`范围变化通知，包括应用方案。`},options:{required:!0,tsType:{name:`signature`,type:`object`,raw:`{ tags: readonly QueryOption[]; sites: readonly QueryOption[] }`,signature:{properties:[{key:`tags`,value:{name:`unknown`,required:!0}},{key:`sites`,value:{name:`unknown`,required:!0}}]}},description:`可选项目与站点。`},summary:{required:!1,tsType:{name:`union`,raw:`ReactNode | undefined`,elements:[{name:`ReactNode`},{name:`undefined`}]},description:`调用方计算的范围说明。`},onClear:{required:!1,tsType:{name:`union`,raw:`(() => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`显式清空范围的通知。`},plans:{required:!1,tsType:{name:`union`,raw:`ScopePlan[] | undefined`,elements:[{name:`Array`,elements:[{name:`ScopePlan`}],raw:`ScopePlan[]`},{name:`undefined`}]},description:`受控方案；持久化由调用方处理。`},defaultPlans:{required:!1,tsType:{name:`union`,raw:`ScopePlan[] | undefined`,elements:[{name:`Array`,elements:[{name:`ScopePlan`}],raw:`ScopePlan[]`},{name:`undefined`}]},description:`非受控初始方案。`,defaultValue:{value:`[]`,computed:!1}},onPlansChange:{required:!1,tsType:{name:`union`,raw:`((plans: ScopePlan[]) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`方案保存、覆盖及删除通知。`}},composes:[`Omit`]}})))()}function y(e){let[t,n]=(0,b.useState)([E,D]),[r,i]=(0,b.useState)([]);return(0,x.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),F()},children:[(0,x.jsx)(h,{...e,scopes:t,onScopesChange:n,plans:r,onPlansChange:i}),(0,x.jsx)(`button`,{type:`button`,children:`面板外部`})]})}var b,x,S,C,w,T,E,D,O,k,A,j,M,N,P,F,I,L,R,z,B;function V(){return(V=e((()=>{b=t(),v(),x=n(),{expect:S,fn:C,userEvent:w,within:T}=__STORYBOOK_MODULE_TEST__,E={field:`tag`,value:`lifeops`,label:`lifeops`},D={field:`site`,value:`lifeops`,label:`lifeops 文档`},O=[{name:`常用项目`,scope:[E]},{name:`指定站点`,scope:[D]},{name:`混合范围`,scope:[E,D]},{name:`备用项目`,scope:[{field:`tag`,value:`sitehub`,label:`sitehub`}]}],k={title:`搜索/ScopeBar`,component:h,tags:[`autodocs`],parameters:{docs:{description:{component:`展示项目与站点范围、保存并切换范围方案。与 QueryInput 共用调用方的查询状态；方案持久化、URL 和实际范围统计由调用方负责。可安全放在搜索 form 内，管理区不创建嵌套表单。`}}},args:{options:{tags:[{value:`lifeops`,label:`lifeops`},{value:`sitehub`,label:`sitehub`}],sites:[{value:`lifeops`,label:`lifeops 文档`}]}}},A={play:async({canvasElement:e})=>{let t=T(e);await w.click(t.getByRole(`button`,{name:`把当前范围存为方案`})),await S(t.getByRole(`button`,{name:`保存`})).toBeDisabled(),await w.keyboard(`{Escape}`),await S(t.getByRole(`button`,{name:`把当前范围存为方案`})).toHaveFocus()}},j={args:{defaultScopes:[E],summary:`在 lifeops 项目里搜索`}},M={args:{defaultScopes:[E,D]},play:async({canvasElement:e})=>{let t=T(e);await w.click(t.getByRole(`button`,{name:`+ 范围`})),await S(t.getByRole(`option`,{name:`lifeops`})).toHaveFocus(),await w.click(t.getByRole(`option`,{name:`lifeops`})),await S(t.queryByRole(`button`,{name:`从范围移除 项目 lifeops`})).not.toBeInTheDocument(),await S(t.getByRole(`button`,{name:`从范围移除 站点 lifeops 文档`})).toBeInTheDocument(),await S(t.getByRole(`button`,{name:`+ 范围`})).toHaveFocus(),await w.click(t.getByRole(`button`,{name:`+ 范围`})),await w.keyboard(`{Escape}`),await S(t.getByRole(`button`,{name:`+ 范围`})).toHaveFocus(),await w.click(t.getByRole(`button`,{name:`+ 范围`})),await w.click(t.getByRole(`option`,{name:`lifeops`}))}},N={args:{defaultScopes:[{...D,label:`另一个显示名称`},E],defaultPlans:O}},P={args:{...N.args},play:async({canvasElement:e})=>{let t=T(e),n=t.getByRole(`button`,{name:`混合范围`});await S(n).toHaveAttribute(`aria-pressed`,`true`),await w.click(n),await S(n).toHaveAttribute(`aria-pressed`,`false`),await S(t.getByText(`全部站点`,{exact:!0})).toBeInTheDocument(),await w.click(t.getByRole(`button`,{name:`更多 1 个`})),await w.click(t.getByRole(`button`,{name:`备用项目 sitehub`})),await S(t.getByRole(`button`,{name:`更多 1 个`})).toHaveFocus(),await S(t.getByRole(`button`,{name:`从范围移除 项目 sitehub`})).toBeInTheDocument()}},F=C(),I={args:{defaultScopes:[E,D],defaultPlans:O},play:async({canvasElement:e})=>{let t=T(e);await w.click(t.getByRole(`button`,{name:`更多 1 个`})),await S(t.getByRole(`textbox`,{name:`把当前范围存为方案`})).toHaveFocus()}},L={render:e=>(0,x.jsx)(y,{...e}),play:async({canvasElement:e})=>{F.mockClear();let t=T(e);await w.click(t.getByRole(`button`,{name:`把当前范围存为方案`}));let n=t.getByRole(`textbox`,{name:`把当前范围存为方案`});await S(n).toHaveFocus(),await w.type(n,`我的方案{Enter}`),await S(F).not.toHaveBeenCalled(),await S(t.getByRole(`button`,{name:`我的方案`})).toHaveAttribute(`aria-pressed`,`true`),await w.keyboard(`{Escape}`),await S(t.getByRole(`button`,{name:`管理`})).toHaveFocus(),await w.click(t.getByRole(`button`,{name:`从范围移除 站点 lifeops 文档`})),await w.click(t.getByRole(`button`,{name:`管理`})),await w.type(t.getByRole(`textbox`,{name:`把当前范围存为方案`}),`我的方案`),await w.click(t.getByRole(`button`,{name:`保存`})),await S(t.queryByRole(`textbox`,{name:`把当前范围存为方案`})).not.toBeInTheDocument(),await w.click(t.getByRole(`button`,{name:`管理`})),await S(t.getAllByRole(`button`,{name:`删除方案 我的方案`})).toHaveLength(1),await w.keyboard(`{Escape}`),await w.click(t.getByRole(`button`,{name:`我的方案`})),await S(t.getByText(`全部站点`,{exact:!0})).toBeInTheDocument(),await w.click(t.getByRole(`button`,{name:`我的方案`})),await S(t.queryByRole(`button`,{name:`从范围移除 站点 lifeops 文档`})).not.toBeInTheDocument(),await S(t.getByRole(`button`,{name:`从范围移除 项目 lifeops`})).toBeInTheDocument(),await w.click(t.getByRole(`button`,{name:`管理`})),await w.click(t.getByRole(`button`,{name:`删除方案 我的方案`})),await S(t.queryByRole(`button`,{name:`我的方案`})).not.toBeInTheDocument(),await w.keyboard(`{Escape}`);let r=t.getByRole(`button`,{name:`把当前范围存为方案`});await w.click(r);let i=t.getByRole(`button`,{name:`面板外部`});await w.click(i),await S(r).toHaveAttribute(`aria-expanded`,`false`),await S(i).toHaveFocus(),await S(F).not.toHaveBeenCalled()}},R={args:{defaultScopes:[E,E,D]},play:async({canvasElement:e})=>{let t=T(e);await S(t.getAllByRole(`button`,{name:`从范围移除 项目 lifeops`})).toHaveLength(1)}},z={args:{defaultScopes:[E]},play:async({canvasElement:e})=>{let t=T(e);await w.click(t.getByRole(`button`,{name:`把当前范围存为方案`}));let n=t.getByRole(`textbox`,{name:`把当前范围存为方案`});await w.type(n,`输入中`),n.dispatchEvent(new KeyboardEvent(`keydown`,{key:`Enter`,keyCode:229,bubbles:!0})),await S(n).toBeVisible(),await S(t.queryByRole(`button`,{name:`输入中`})).not.toBeInTheDocument()}},B=[`AllSites`,`OneProject`,`Mixed`,`WithPlans`,`SwitchPlans`,`ManagePanel`,`SaveReplaceDelete`,`DuplicateScopes`,`SafariComposition`],A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '把当前范围存为方案'
    }));
    await expect(canvas.getByRole('button', {
      name: '保存'
    })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', {
      name: '把当前范围存为方案'
    })).toHaveFocus();
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [project],
    summary: '在 lifeops 项目里搜索'
  }
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [project, site]
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '+ 范围'
    }));
    await expect(canvas.getByRole('option', {
      name: 'lifeops'
    })).toHaveFocus();
    await userEvent.click(canvas.getByRole('option', {
      name: 'lifeops'
    }));
    await expect(canvas.queryByRole('button', {
      name: '从范围移除 项目 lifeops'
    })).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', {
      name: '从范围移除 站点 lifeops 文档'
    })).toBeInTheDocument();
    await expect(canvas.getByRole('button', {
      name: '+ 范围'
    })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', {
      name: '+ 范围'
    }));
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', {
      name: '+ 范围'
    })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', {
      name: '+ 范围'
    }));
    await userEvent.click(canvas.getByRole('option', {
      name: 'lifeops'
    }));
  }
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [{
      ...site,
      label: '另一个显示名称'
    }, project],
    defaultPlans: plans
  }
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    ...WithPlans.args
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const mixed = canvas.getByRole('button', {
      name: '混合范围'
    });
    await expect(mixed).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(mixed);
    await expect(mixed).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByText('全部站点', {
      exact: true
    })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', {
      name: '更多 1 个'
    }));
    await userEvent.click(canvas.getByRole('button', {
      name: '备用项目 sitehub'
    }));
    await expect(canvas.getByRole('button', {
      name: '更多 1 个'
    })).toHaveFocus();
    await expect(canvas.getByRole('button', {
      name: '从范围移除 项目 sitehub'
    })).toBeInTheDocument();
  }
}`,...P.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [project, site],
    defaultPlans: plans
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '更多 1 个'
    }));
    await expect(canvas.getByRole('textbox', {
      name: '把当前范围存为方案'
    })).toHaveFocus();
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  render: args => <ManagedForm {...args} />,
  play: async ({
    canvasElement
  }) => {
    submit.mockClear();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '把当前范围存为方案'
    }));
    const input = canvas.getByRole('textbox', {
      name: '把当前范围存为方案'
    });
    await expect(input).toHaveFocus();
    await userEvent.type(input, '我的方案{Enter}');
    await expect(submit).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', {
      name: '我的方案'
    })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', {
      name: '管理'
    })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', {
      name: '从范围移除 站点 lifeops 文档'
    }));
    await userEvent.click(canvas.getByRole('button', {
      name: '管理'
    }));
    await userEvent.type(canvas.getByRole('textbox', {
      name: '把当前范围存为方案'
    }), '我的方案');
    await userEvent.click(canvas.getByRole('button', {
      name: '保存'
    }));
    await expect(canvas.queryByRole('textbox', {
      name: '把当前范围存为方案'
    })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', {
      name: '管理'
    }));
    await expect(canvas.getAllByRole('button', {
      name: '删除方案 我的方案'
    })).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    await userEvent.click(canvas.getByRole('button', {
      name: '我的方案'
    }));
    await expect(canvas.getByText('全部站点', {
      exact: true
    })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', {
      name: '我的方案'
    }));
    await expect(canvas.queryByRole('button', {
      name: '从范围移除 站点 lifeops 文档'
    })).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', {
      name: '从范围移除 项目 lifeops'
    })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', {
      name: '管理'
    }));
    await userEvent.click(canvas.getByRole('button', {
      name: '删除方案 我的方案'
    }));
    await expect(canvas.queryByRole('button', {
      name: '我的方案'
    })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    const manage = canvas.getByRole('button', {
      name: '把当前范围存为方案'
    });
    await userEvent.click(manage);
    const outside = canvas.getByRole('button', {
      name: '面板外部'
    });
    await userEvent.click(outside);
    await expect(manage).toHaveAttribute('aria-expanded', 'false');
    await expect(outside).toHaveFocus();
    await expect(submit).not.toHaveBeenCalled();
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [project, project, site]
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button', {
      name: '从范围移除 项目 lifeops'
    })).toHaveLength(1);
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  args: {
    defaultScopes: [project]
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '把当前范围存为方案'
    }));
    const input = canvas.getByRole('textbox', {
      name: '把当前范围存为方案'
    });
    await userEvent.type(input, '输入中');
    input.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter',
      keyCode: 229,
      bubbles: true
    }));
    await expect(input).toBeVisible();
    await expect(canvas.queryByRole('button', {
      name: '输入中'
    })).not.toBeInTheDocument();
  }
}`,...z.parameters?.docs?.source}}}})))()}V();export{A as AllSites,R as DuplicateScopes,I as ManagePanel,M as Mixed,j as OneProject,z as SafariComposition,L as SaveReplaceDelete,P as SwitchPlans,N as WithPlans,B as __namedExportsOrder,k as default};