import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./Icon-CwBtfD3Q.js";import{n as s,t as c}from"./SegmentedControl-D4X5vHZj.js";import{n as l,t as u}from"./useMenuDisclosure-BBJiEZQT.js";function d({linkTarget:e,onLinkTargetChange:t,open:n,defaultOpen:i=!1,onOpenChange:a,className:s,ref:u,onKeyDown:d,onBlur:m,...h}){let{open:g,panelId:_,containerProps:v,buttonProps:y}=l({open:n,defaultOpen:i,onOpenChange:a,initialFocus:`[role="radio"][aria-checked="true"]`,ref:u,onKeyDown:d,onBlur:m});return(0,f.jsxs)(`div`,{...h,className:[`theme-menu`,s].filter(Boolean).join(` `),...v,children:[(0,f.jsxs)(`button`,{...y,className:`btn btn--quiet`,children:[(0,f.jsx)(o,{name:`settings`}),(0,f.jsx)(`span`,{children:r.settings.label})]}),(0,f.jsxs)(`div`,{className:`theme-panel`,id:_,role:`group`,"aria-label":r.settings.label,hidden:!g,children:[(0,f.jsxs)(`fieldset`,{children:[(0,f.jsx)(`legend`,{children:r.settings.linkTarget}),(0,f.jsx)(c,{label:r.settings.linkTarget,options:p,value:e,onValueChange:e=>t?.(e)})]}),(0,f.jsx)(`p`,{className:`theme-panel__note`,children:r.settings.note})]})]})}var f,p;function m(){return(m=e((()=>{u(),i(),a(),s(),f=n(),p=[{value:`new-tab`,label:r.settings.newTab},{value:`same-tab`,label:r.settings.sameTab}],d.__docgenInfo={description:`在顶栏调整只保存在当前浏览器里的行为偏好时使用；不用于外观（改用 ThemeMenu），也不用于需要登录的实例配置。`,methods:[],displayName:`SettingsMenu`,props:{linkTarget:{required:!0,tsType:{name:`union`,raw:`'new-tab' | 'same-tab'`,elements:[{name:`literal`,value:`'new-tab'`},{name:`literal`,value:`'same-tab'`}]},description:`站点内容链接的打开方式。`},onLinkTargetChange:{required:!1,tsType:{name:`union`,raw:`((target: ContentLinkTarget) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`打开方式变化通知。`},open:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`Controlled disclosure state.`},defaultOpen:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`Initial disclosure state.`,defaultValue:{value:`false`,computed:!1}},onOpenChange:{required:!1,tsType:{name:`union`,raw:`((open: boolean) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`Disclosure change notification.`}},composes:[`ComponentPropsWithRef`]}})))()}var h,g,_,v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{h=t(),m(),g=n(),{expect:_,userEvent:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`导航/SettingsMenu`,component:d,args:{linkTarget:`new-tab`},render:function(e){let[t,n]=(0,h.useState)(e.linkTarget);return(0,g.jsx)(d,{...e,linkTarget:t,onLinkTargetChange:n})}},x={},S={args:{defaultOpen:!0}},C={play:async({canvasElement:e})=>{let t=y(e),n=t.getByRole(`button`,{name:`设置`});await v.click(n),await _(n).toHaveAttribute(`aria-expanded`,`true`),await _(t.getByRole(`radio`,{name:`新标签页`})).toHaveFocus(),await v.keyboard(`{Escape}`),await _(n).toHaveFocus()}},w={args:{defaultOpen:!0},play:async({canvasElement:e})=>{let t=y(e).getByRole(`radiogroup`,{name:`打开站点`}),n=y(t).getByRole(`radio`,{name:`当前页`});await v.click(n),await _(n).toHaveAttribute(`aria-checked`,`true`)}},T=[`Default`,`Open`,`Disclosure`,`ChooseSameTab`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', {
      name: '设置'
    });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('radio', {
      name: '新标签页'
    })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveFocus();
  }
}`,...C.parameters?.docs?.source},description:{story:`打开后焦点落在当前选项上，Esc 关闭并把焦点还给按钮。`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', {
      name: '打开站点'
    });
    const same = within(group).getByRole('radio', {
      name: '当前页'
    });
    await userEvent.click(same);
    await expect(same).toHaveAttribute('aria-checked', 'true');
  }
}`,...w.parameters?.docs?.source}}}})))()}E();export{w as ChooseSameTab,x as Default,C as Disclosure,S as Open,T as __namedExportsOrder,b as default};