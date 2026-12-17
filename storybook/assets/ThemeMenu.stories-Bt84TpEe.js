import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{n as s,t as c}from"./Icon-CwBtfD3Q.js";import{n as l,t as u}from"./SegmentedControl-D4X5vHZj.js";import{n as d,t as f}from"./useMenuDisclosure-BBJiEZQT.js";function p({presets:e,defaultPreset:t,value:n,defaultValue:i,onValueChange:o,open:s,defaultOpen:l=!1,onOpenChange:f,className:p,ref:_,onKeyDown:v,onBlur:y,...b}){let[x,S]=a({value:n,defaultValue:i??{preset:t,mode:`system`},onChange:o}),{open:C,panelId:w,containerProps:T,buttonProps:E}=d({open:s,defaultOpen:l,onOpenChange:f,initialFocus:`input[type="radio"]:checked`,ref:_,onKeyDown:v,onBlur:y}),D=(0,m.useId)();return(0,h.jsxs)(`div`,{...b,className:[`theme-menu`,p].filter(Boolean).join(` `),...T,children:[(0,h.jsxs)(`button`,{...E,className:`btn btn--quiet`,children:[(0,h.jsx)(c,{name:`contrast`}),(0,h.jsx)(`span`,{children:r.theme.appearance})]}),(0,h.jsxs)(`div`,{className:`theme-panel`,id:w,role:`group`,"aria-label":r.theme.appearance,hidden:!C,children:[(0,h.jsxs)(`fieldset`,{children:[(0,h.jsx)(`legend`,{children:r.theme.preset}),e.map(e=>(0,h.jsxs)(`label`,{className:`preset-opt`,children:[(0,h.jsx)(`input`,{type:`radio`,name:D,value:e.name,checked:e.name===x.preset,onChange:()=>S({...x,preset:e.name})}),(0,h.jsxs)(`span`,{children:[e.label,e.name===t?r.theme.default:``,e.note?(0,h.jsx)(`small`,{children:e.note}):null]})]},e.name))]}),(0,h.jsxs)(`fieldset`,{children:[(0,h.jsx)(`legend`,{children:r.theme.mode}),(0,h.jsx)(u,{label:r.theme.mode,options:g,value:x.mode,onValueChange:e=>S({...x,mode:e})})]}),(0,h.jsx)(`p`,{className:`theme-panel__note`,children:r.theme.note})]})]})}var m,h,g;function _(){return(_=e((()=>{o(),m=t(),f(),i(),s(),l(),h=n(),g=[{value:`light`,label:r.theme.light},{value:`dark`,label:r.theme.dark},{value:`system`,label:r.theme.system}],p.__docgenInfo={description:`在紧凑菜单中调整外观时使用；不用于持久化偏好（改由应用管理），也不放与外观无关的偏好（改用 SettingsMenu）。`,methods:[],displayName:`ThemeMenu`,props:{presets:{required:!0,tsType:{name:`unknown`},description:`Available deployment presets.`},defaultPreset:{required:!0,tsType:{name:`string`},description:`Deployment default preset.`},value:{required:!1,tsType:{name:`union`,raw:`ThemePreference | undefined`,elements:[{name:`ThemePreference`},{name:`undefined`}]},description:`Current appearance preference.`},defaultValue:{required:!1,tsType:{name:`union`,raw:`ThemePreference | undefined`,elements:[{name:`ThemePreference`},{name:`undefined`}]},description:`Initial appearance preference.`},onValueChange:{required:!1,tsType:{name:`union`,raw:`((value: ThemePreference) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`Preference change notification.`},open:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`Controlled disclosure state.`},defaultOpen:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`Initial disclosure state.`,defaultValue:{value:`false`,computed:!1}},onOpenChange:{required:!1,tsType:{name:`union`,raw:`((open: boolean) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`Disclosure change notification.`}},composes:[`Omit`]}})))()}var v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{_(),{expect:v,userEvent:y,within:b}=__STORYBOOK_MODULE_TEST__,x={title:`导航/ThemeMenu`,component:p,args:{presets:[{name:`default`,label:`默认主题`}],defaultPreset:`default`,defaultValue:{preset:`default`,mode:`system`}}},S={},C={args:{defaultOpen:!0}},w={play:async({canvasElement:e})=>{let t=b(e).getByRole(`button`,{name:`外观`});await y.click(t),await v(t).toHaveAttribute(`aria-expanded`,`true`),await y.keyboard(`{Escape}`),await v(t).toHaveFocus()}},T={args:{defaultOpen:!0},play:async({canvasElement:e})=>{let t=b(e);await v(t.getByRole(`radio`,{name:`默认主题（默认）`})).toHaveFocus();let n=t.getByRole(`radio`,{name:`深色`});await y.click(n),await v(n).toHaveAttribute(`aria-checked`,`true`),await v(n).toHaveFocus(),await y.keyboard(`{ArrowRight}`),await v(t.getByRole(`radio`,{name:`跟随系统`})).toHaveFocus()}},E=[`Default`,`Open`,`Disclosure`,`ModeKeepsFocus`],S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', {
      name: '外观'
    });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveFocus();
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', {
      name: '默认主题（默认）'
    })).toHaveFocus();
    const dark = canvas.getByRole('radio', {
      name: '深色'
    });
    await userEvent.click(dark);
    await expect(dark).toHaveAttribute('aria-checked', 'true');
    await expect(dark).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', {
      name: '跟随系统'
    })).toHaveFocus();
  }
}`,...T.parameters?.docs?.source}}}})))()}D();export{S as Default,w as Disclosure,T as ModeKeepsFocus,C as Open,E as __namedExportsOrder,x as default};