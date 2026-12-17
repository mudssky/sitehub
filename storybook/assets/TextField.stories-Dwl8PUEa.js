import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{n as t,t as n}from"./TextField-jnn_Ej5S.js";var r,i,a,o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{t(),{expect:r,userEvent:i,within:a}=__STORYBOOK_MODULE_TEST__,o={title:`表单/TextField`,component:n,args:{label:`站点标题`,name:`title`}},s={},c={args:{label:`基础地址`,type:`url`,description:`站点对外访问的完整地址，以 https:// 开头。`,placeholder:`https://docs.example.com/`}},l={args:{required:!0}},u={args:{label:`站点名`,defaultValue:`Docs Site`,description:`小写字母、数字与连字符，作为子域名使用。`,error:`站点名只能包含小写字母、数字与连字符。`},play:async({canvasElement:e})=>{let t=a(e).getByRole(`textbox`,{name:`站点名`});await r(t).toHaveAttribute(`aria-invalid`,`true`),await r(t).toHaveAccessibleDescription(`小写字母、数字与连字符，作为子域名使用。 站点名只能包含小写字母、数字与连字符。`)}},d={args:{label:`管理员密码`,type:`password`,autoComplete:`off`}},f={args:{disabled:!0,defaultValue:`docs`}},p={args:{label:`站点描述`,multiline:!0,description:`显示在门户站点列表里，一两句即可。`},play:async({canvasElement:e})=>{let t=a(e).getByRole(`textbox`,{name:`站点描述`});await i.type(t,`第一行{Enter}第二行`),await r(t).toHaveValue(`第一行
第二行`)}},m=[`Default`,`WithDescription`,`Required`,`Invalid`,`Password`,`Disabled`,`Multiline`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: '基础地址',
    type: 'url',
    description: '站点对外访问的完整地址，以 https:// 开头。',
    placeholder: 'https://docs.example.com/'
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    required: true
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: '站点名',
    defaultValue: 'Docs Site',
    description: '小写字母、数字与连字符，作为子域名使用。',
    error: '站点名只能包含小写字母、数字与连字符。'
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', {
      name: '站点名'
    });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('小写字母、数字与连字符，作为子域名使用。 站点名只能包含小写字母、数字与连字符。');
  }
}`,...u.parameters?.docs?.source},description:{story:`错误文字经 aria-describedby 关联，输入框标为 aria-invalid。`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: '管理员密码',
    type: 'password',
    autoComplete: 'off'
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultValue: 'docs'
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    label: '站点描述',
    multiline: true,
    description: '显示在门户站点列表里，一两句即可。'
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', {
      name: '站点描述'
    });
    await userEvent.type(textarea, '第一行{Enter}第二行');
    await expect(textarea).toHaveValue('第一行\\n第二行');
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{s as Default,f as Disabled,u as Invalid,p as Multiline,d as Password,l as Required,c as WithDescription,m as __namedExportsOrder,o as default};