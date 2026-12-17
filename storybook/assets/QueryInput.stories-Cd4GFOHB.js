import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./QueryInput-CdrjIxpC.js";var i,a,o,s,c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),i=t(),{expect:a,userEvent:o,within:s}=__STORYBOOK_MODULE_TEST__,c={title:`搜索/QueryInput`,component:r,tags:[`autodocs`],args:{id:`query`,label:`搜索文档`,placeholder:`搜索文档`,suggestions:[{field:`tag`,values:[{value:`lifeops`,label:`lifeops`},{value:`sitehub`,label:`sitehub`}]}]}},l={},u={args:{defaultValue:{text:`Button`,filters:[{field:`tag`,value:`sitehub`},{field:`type`,value:`storybook`},{field:`kind`,value:`component`}]},hideFields:[`tag`]}},d={play:async({canvasElement:e})=>{let t=s(e),n=t.getByRole(`combobox`);await o.type(n,`tag:`),await a(t.getByRole(`listbox`,{name:`选择项目`})).toBeVisible(),await a(n).toHaveFocus()}},f={play:async({canvasElement:e})=>{let t=s(e),n=t.getByRole(`combobox`);await o.type(n,`tag:`),await o.keyboard(`{Enter}`),await a(t.getByRole(`button`,{name:`移除 项目 lifeops`})).toBeVisible(),await a(n).toHaveValue(``),await a(n).toHaveFocus()}},p={args:{docsHref:`https://docs.example.com/search-syntax`}},m={args:{defaultValue:{text:``,filters:[{field:`tag`,value:`hidden`},{field:`kind`,value:`component`}]},hideFields:[`tag`]},play:async({canvasElement:e})=>{let t=s(e);await o.click(t.getByRole(`combobox`)),await o.keyboard(`{Backspace}`);let n=t.getByRole(`button`,{name:`移除 种类 组件`});await a(n.closest(`li`)).toHaveAttribute(`data-selected`,`true`),await o.keyboard(`{Backspace}`),await a(t.queryByRole(`button`,{name:`移除 种类 组件`})).not.toBeInTheDocument()}},h={parameters:{viewport:{defaultViewport:`mobile1`}},decorators:[e=>(0,i.jsx)(`div`,{style:{width:320},children:(0,i.jsx)(e,{})})],args:{showFilterButton:!0,defaultValue:{text:``,filters:[{field:`type`,value:`storybook`}]}}},g=[`Empty`,`WithFilters`,`Suggesting`,`AcceptSuggestion`,`WithDocs`,`BackspaceRemoves`,`Narrow`],l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: {
      text: 'Button',
      filters: [{
        field: 'tag',
        value: 'sitehub'
      }, {
        field: 'type',
        value: 'storybook'
      }, {
        field: 'kind',
        value: 'component'
      }]
    },
    hideFields: ['tag']
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, 'tag:');
    await expect(canvas.getByRole('listbox', {
      name: '选择项目'
    })).toBeVisible();
    await expect(input).toHaveFocus();
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, 'tag:');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', {
      name: '移除 项目 lifeops'
    })).toBeVisible();
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    docsHref: 'https://docs.example.com/search-syntax'
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: {
      text: '',
      filters: [{
        field: 'tag',
        value: 'hidden'
      }, {
        field: 'kind',
        value: 'component'
      }]
    },
    hideFields: ['tag']
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.keyboard('{Backspace}');
    const chip = canvas.getByRole('button', {
      name: '移除 种类 组件'
    });
    await expect(chip.closest('li')).toHaveAttribute('data-selected', 'true');
    await userEvent.keyboard('{Backspace}');
    await expect(canvas.queryByRole('button', {
      name: '移除 种类 组件'
    })).not.toBeInTheDocument();
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      defaultViewport: 'mobile1'
    }
  },
  decorators: [Story => <div style={{
    width: 320
  }}>
        <Story />
      </div>],
  args: {
    showFilterButton: true,
    defaultValue: {
      text: '',
      filters: [{
        field: 'type',
        value: 'storybook'
      }]
    }
  }
}`,...h.parameters?.docs?.source}}}})))()}_();export{f as AcceptSuggestion,m as BackspaceRemoves,l as Empty,h as Narrow,d as Suggesting,p as WithDocs,u as WithFilters,g as __namedExportsOrder,c as default};