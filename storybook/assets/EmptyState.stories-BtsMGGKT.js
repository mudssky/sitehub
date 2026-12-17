import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./EmptyState-DA-65gpG.js";var i,a,o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),i=t(),{expect:a,within:o}=__STORYBOOK_MODULE_TEST__,s={title:`反馈/EmptyState`,component:r,args:{title:`没有结果`,reasons:[`换一个关键词`],actions:(0,i.jsx)(`a`,{href:`/`,children:`返回目录`})}},c={},l={args:{framed:!0}},u={args:{variant:`compact`}},d={args:{variant:`padded`}},f={args:{variant:`contents`,title:null,reasons:[`检查地址是否完整`,`确认站点已发布`]},play:async({canvasElement:e})=>{await a(e.querySelector(`p`)).toBeNull(),await a(o(e).getByRole(`list`)).toHaveClass(`reasons`)}},p=[`Default`,`Framed`,`Compact`,`Padded`,`Contents`],c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    framed: true
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'compact'
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'padded'
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'contents',
    title: null,
    reasons: ['检查地址是否完整', '确认站点已发布']
  },
  play: async ({
    canvasElement
  }) => {
    await expect(canvasElement.querySelector('p')).toBeNull();
    await expect(within(canvasElement).getByRole('list')).toHaveClass('reasons');
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{u as Compact,f as Contents,c as Default,l as Framed,d as Padded,p as __namedExportsOrder,s as default};