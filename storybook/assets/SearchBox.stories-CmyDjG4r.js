import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./SearchBox-P9zdolYL.js";var i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i=t(),{expect:a,userEvent:o,within:s}=__STORYBOOK_MODULE_TEST__,c={title:`搜索/SearchBox`,component:r,args:{id:`search`,size:`lg`,label:`搜索文档`,placeholder:`搜索文档`}},l={},u={args:{size:`sm`}},d={args:{shortcutHint:null}},f={args:{hiddenLabel:!1},render:e=>(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)(`label`,{htmlFor:e.id,children:e.label}),(0,i.jsx)(r,{...e})]})},p={play:async({canvasElement:e})=>{let t=s(e).getByRole(`searchbox`);await o.type(t,`guide`),await a(t).toHaveValue(`guide`)}},m=[`Default`,`Small`,`NoShortcut`,`VisibleLabel`,`Typing`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm'
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    shortcutHint: null
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    hiddenLabel: false
  },
  render: args => <>
      <label htmlFor={args.id}>{args.label}</label>
      <SearchBox {...args} />
    </>
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByRole('searchbox');
    await userEvent.type(input, 'guide');
    await expect(input).toHaveValue('guide');
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{l as Default,d as NoShortcut,u as Small,p as Typing,f as VisibleLabel,m as __namedExportsOrder,c as default};