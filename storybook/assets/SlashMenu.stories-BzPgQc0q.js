import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{a as n,i as r,n as i,r as a,t as o}from"./QueryInput-CdrjIxpC.js";var s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{i(),n(),s=t(),{expect:c,userEvent:l,waitFor:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`搜索/SlashMenu`,component:a,tags:[`autodocs`],args:{id:`slash-options`,onSelectCommand:()=>{},onSelectOption:()=>{}},render:e=>(0,s.jsx)(`div`,{style:{position:`relative`,minHeight:400},children:(0,s.jsx)(a,{...e})})},p=e=>(0,s.jsx)(o,{id:e.id,label:`搜索文档`,commands:e.commands,showFilterButton:!0,suggestions:[{field:`tag`,values:[{value:`lifeops`,label:`lifeops`},{value:`sitehub`,label:`sitehub`}]}]}),m={args:{query:`xm`}},h={args:{command:r[0],options:[]},play:async({canvasElement:e})=>{let t=d(e),n=d(t.getByRole(`listbox`));await c(n.getByRole(`option`,{name:`没有候选项`})).toHaveAttribute(`aria-disabled`,`true`)}},g={args:{commands:[{id:`custom`,label:`/自定义`,aliases:[`custom`],description:`自定义说明`,kind:`insert`,insert:`tag:`,icon:`hash`,hint:`tag:`}]},play:async({canvasElement:e})=>{let t=d(e);await c(t.getByRole(`option`)).toHaveTextContent(`/自定义自定义说明tag:`)}},_={render:p,play:async({canvasElement:e})=>{let t=d(e);await l.type(t.getByRole(`combobox`),`/`),await c(t.getAllByRole(`option`)).toHaveLength(8),await c(t.getByRole(`combobox`)).toHaveFocus()}},v={render:p,play:async({canvasElement:e})=>{let t=d(e);await l.type(t.getByRole(`combobox`),`/xm`),await c(t.getAllByRole(`option`)).toHaveLength(1),await c(t.getByRole(`option`)).toHaveTextContent(`/项目`)}},y={render:p,play:async({canvasElement:e})=>{let t=d(e),n=t.getByRole(`combobox`);await l.type(n,`/xm{Enter}`),await c(t.getByRole(`listbox`,{name:`选择项目`})).toBeVisible(),await c(n).toHaveValue(`tag:`)}},b={render:p,play:async({canvasElement:e})=>{let t=d(e);await l.type(t.getByRole(`combobox`),`/xm{Enter}`),await l.keyboard(`{Escape}{Enter}{Enter}`),await c(t.getByRole(`button`,{name:`移除 项目 lifeops`})).toBeVisible()}},x={render:p,play:async({canvasElement:e})=>{let t=d(e),n=t.getByRole(`combobox`);await l.type(n,`/api`),await c(t.queryByRole(`listbox`)).not.toBeInTheDocument(),await c(n).toHaveValue(`/api`),await c(n).toHaveAttribute(`aria-expanded`,`false`)}},S={render:p,parameters:{viewport:{defaultViewport:`mobile1`}},play:async({canvasElement:e})=>{let t=d(e),n=t.getByLabelText(`筛选`);await l.click(n),await c(t.getAllByRole(`option`)).toHaveLength(8),await u(()=>c(t.getByRole(`combobox`)).toHaveFocus())}},C=[`Configured`,`EmptySecondLevel`,`CustomCommand`,`Root`,`Filtered`,`SecondLevel`,`SelectAndBack`,`NoMatchCloses`,`Touch`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    query: 'xm'
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    command: defaultSlashCommands[0],
    options: []
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole('listbox'));
    await expect(list.getByRole('option', {
      name: '没有候选项'
    })).toHaveAttribute('aria-disabled', 'true');
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    commands: [{
      id: 'custom',
      label: '/自定义',
      aliases: ['custom'],
      description: '自定义说明',
      kind: 'insert',
      insert: 'tag:',
      icon: 'hash',
      hint: 'tag:'
    }]
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('option')).toHaveTextContent('/自定义自定义说明tag:');
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: host,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('combobox'), '/');
    await expect(canvas.getAllByRole('option')).toHaveLength(8);
    await expect(canvas.getByRole('combobox')).toHaveFocus();
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: host,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('combobox'), '/xm');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await expect(canvas.getByRole('option')).toHaveTextContent('/项目');
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: host,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, '/xm{Enter}');
    await expect(canvas.getByRole('listbox', {
      name: '选择项目'
    })).toBeVisible();
    await expect(input).toHaveValue('tag:');
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: host,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('combobox'), '/xm{Enter}');
    await userEvent.keyboard('{Escape}{Enter}{Enter}');
    await expect(canvas.getByRole('button', {
      name: '移除 项目 lifeops'
    })).toBeVisible();
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: host,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, '/api');
    await expect(canvas.queryByRole('listbox')).not.toBeInTheDocument();
    await expect(input).toHaveValue('/api');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: host,
  parameters: {
    viewport: {
      defaultViewport: 'mobile1'
    }
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByLabelText('筛选');
    await userEvent.click(trigger);
    await expect(canvas.getAllByRole('option')).toHaveLength(8);
    await waitFor(() => expect(canvas.getByRole('combobox')).toHaveFocus());
  }
}`,...S.parameters?.docs?.source}}}})))()}w();export{m as Configured,g as CustomCommand,h as EmptySecondLevel,v as Filtered,x as NoMatchCloses,_ as Root,y as SecondLevel,b as SelectAndBack,S as Touch,C as __namedExportsOrder,f as default};