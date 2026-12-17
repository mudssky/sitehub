import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{n as t,t as n}from"./CodeSnippet-BPKoBs3W.js";var r,i,a,o,s,c,l,u;function d(){return(d=e((()=>{t(),{expect:r,within:i}=__STORYBOOK_MODULE_TEST__,a={title:`数据展示/CodeSnippet`,component:n,args:{title:`配置示例`,code:`sitehub serve --config sitehub.yaml`}},o={},s={args:{wrap:!0,code:`long-address `.repeat(20)}},c={args:{copyable:!1}},l={args:{loadingLabel:`正在读取…`},play:async({canvasElement:e})=>{let t=i(e);await r(t.getByText(`正在读取…`)).toBeInTheDocument(),await r(t.queryByRole(`button`)).not.toBeInTheDocument(),await r(t.queryByRole(`status`)).not.toBeInTheDocument()}},u=[`Default`,`Wrapped`,`NotCopyable`,`Loading`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    wrap: true,
    code: 'long-address '.repeat(20)
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    copyable: false
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    loadingLabel: '正在读取…'
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('正在读取…')).toBeInTheDocument();
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
  }
}`,...l.parameters?.docs?.source}}}})))()}d();export{o as Default,l as Loading,c as NotCopyable,s as Wrapped,u as __namedExportsOrder,a as default};