import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./useControllableState-VRHs23s2.js";function a({label:e,items:t,value:n,defaultValue:i,onValueChange:a,className:c,...l}){let[u,d]=r({value:n,defaultValue:i??t[0]?.id??``,onChange:a}),f=(0,o.useRef)([]),p=(0,o.useId)(),m=(e,n)=>{let r=e.key===`ArrowRight`?1:e.key===`ArrowLeft`?-1:0;if(r===0)return;e.preventDefault();let i=(n+r+t.length)%t.length,a=t[i];a&&d(a.id),f.current[i]?.focus()};return(0,s.jsxs)(`div`,{...l,className:[`tabs`,c].filter(Boolean).join(` `),children:[(0,s.jsx)(`div`,{className:`tablist`,role:`tablist`,"aria-label":e,children:t.map((e,t)=>(0,s.jsx)(`button`,{ref:e=>{f.current[t]=e},type:`button`,role:`tab`,id:`${p}-tab-${e.id}`,"aria-controls":`${p}-panel-${e.id}`,"aria-selected":e.id===u,tabIndex:e.id===u?0:-1,onClick:()=>d(e.id),onKeyDown:e=>m(e,t),children:e.label},e.id))}),t.map(e=>(0,s.jsx)(`div`,{className:`tabpanel`,role:`tabpanel`,id:`${p}-panel-${e.id}`,"aria-labelledby":`${p}-tab-${e.id}`,hidden:e.id!==u,children:e.panel},e.id))]})}var o,s;function c(){return(c=e((()=>{i(),o=t(),s=n(),a.__docgenInfo={description:`用方向键切换相关内容面板时使用；不用于路由导航（改用 UiLink）。`,methods:[],displayName:`Tabs`,props:{label:{required:!0,tsType:{name:`string`},description:`Accessible tab list label.`},items:{required:!0,tsType:{name:`unknown`},description:`Panels keyed by stable identifiers.`},value:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`Controlled panel identifier.`},defaultValue:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`Initial panel identifier.`},onValueChange:{required:!1,tsType:{name:`union`,raw:`((value: string) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`Panel change notification.`}},composes:[`Omit`]}})))()}var l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{c(),{expect:l,userEvent:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`导航/Tabs`,component:a,args:{label:`配置方式`,items:[{id:`cli`,label:`CLI`,panel:`命令行配置`},{id:`json`,label:`JSON`,panel:`JSON 配置`}]}},p={},m={args:{defaultValue:`json`}},h={play:async({canvasElement:e})=>{let t=d(e);t.getByRole(`tab`,{name:`CLI`}).focus(),await u.keyboard(`{ArrowRight}`),await l(t.getByRole(`tab`,{name:`JSON`})).toHaveAttribute(`aria-selected`,`true`),await l(t.getByRole(`tabpanel`)).toHaveTextContent(`JSON 配置`)}},g=[`Default`,`SecondPanel`,`Keyboard`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: 'json'
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('tab', {
      name: 'CLI'
    }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', {
      name: 'JSON'
    })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('JSON 配置');
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{p as Default,h as Keyboard,m as SecondPanel,g as __namedExportsOrder,f as default};