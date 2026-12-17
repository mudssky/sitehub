import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./messages-Dfh3c-nA.js";import{n as i,t as a}from"./SyntaxHelpCard-Ztky17Av.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{r(),i(),o=t(),{expect:s,userEvent:c,within:l}=__STORYBOOK_MODULE_TEST__,u={title:`搜索/SyntaxHelpCard`,component:a,args:{docsHref:`/guide/search`},parameters:{docs:{description:{component:`搜索框旁或框内的非模态语法参考。调用方提供 docsHref；支持 rows、受控 open 或 defaultOpen。不会阻止页面交互，不用于命令选择（改用 SlashMenu）。`}}},decorators:[e=>(0,o.jsx)(`div`,{style:{display:`flex`,justifyContent:`flex-end`,alignItems:`flex-start`,minHeight:520},children:(0,o.jsx)(e,{})})]},d={play:async({canvasElement:e})=>{let t=l(e);await s(t.getByRole(`button`,{name:n.syntaxHelp.label})).toHaveAttribute(`aria-expanded`,`false`),await s(t.queryByRole(`region`)).not.toBeInTheDocument()}},f={args:{defaultOpen:!0},play:async({canvasElement:e})=>{let t=l(e),r=t.getByRole(`button`,{name:n.syntaxHelp.label}),i=t.getByRole(`region`,{name:n.syntaxHelp.title});await s(l(i).getAllByRole(`row`)).toHaveLength(9);let a=l(i).getByRole(`link`,{name:n.syntaxHelp.docs});await s(a).toHaveAttribute(`href`,`/guide/search`),a.focus(),await c.keyboard(`{Escape}`),await s(r).toHaveFocus(),await s(r).toHaveAttribute(`aria-expanded`,`false`),await c.click(r),await s(i).toBeVisible(),await c.click(e),await s(r).toHaveAttribute(`aria-expanded`,`false`),await c.click(r),await s(r).toHaveAttribute(`aria-expanded`,`true`)}},p={args:{docsHref:void 0,defaultOpen:!0},play:async({canvasElement:e})=>{let t=l(e).getByRole(`region`,{name:n.syntaxHelp.title});await s(l(t).getAllByRole(`row`)).toHaveLength(9),await s(l(t).queryByRole(`link`,{name:n.syntaxHelp.docs})).not.toBeInTheDocument()}},m=[`Closed`,`Open`,`WithoutDocs`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', {
      name: messages.syntaxHelp.label
    })).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('region')).not.toBeInTheDocument();
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: messages.syntaxHelp.label
    });
    const region = canvas.getByRole('region', {
      name: messages.syntaxHelp.title
    });
    await expect(within(region).getAllByRole('row')).toHaveLength(9);
    const docs = within(region).getByRole('link', {
      name: messages.syntaxHelp.docs
    });
    await expect(docs).toHaveAttribute('href', '/guide/search');
    docs.focus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(region).toBeVisible();
    await userEvent.click(canvasElement);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    docsHref: undefined,
    defaultOpen: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole('region', {
      name: messages.syntaxHelp.title
    });
    await expect(within(region).getAllByRole('row')).toHaveLength(9);
    await expect(within(region).queryByRole('link', {
      name: messages.syntaxHelp.docs
    })).not.toBeInTheDocument();
  }
}`,...p.parameters?.docs?.source},description:{story:`部署里没有登记搜索指南站点时省略 docsHref：语法表照常显示，不渲染指南链接。`,...p.parameters?.docs?.description}}}})))()}h();export{d as Closed,f as Open,p as WithoutDocs,m as __namedExportsOrder,u as default};