import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{n as s,t as c}from"./SegmentedControl-D4X5vHZj.js";function l({match:e,defaultMatch:t=`last`,onMatchChange:n,group:i,defaultGroup:o=`none`,onGroupChange:s,mode:l,defaultMode:p=`keyword`,onModeChange:m,showMode:h=!1,className:g,..._}){let[v,y]=a({value:e,defaultValue:t,onChange:n}),[b,x]=a({value:i,defaultValue:o,onChange:s}),[S,C]=a({value:l,defaultValue:p,onChange:m});return(0,u.jsxs)(`div`,{..._,className:[`searchopts`,g].filter(Boolean).join(` `),children:[(0,u.jsx)(c,{label:r.searchOptions.match,options:d,value:v===`frequency`?`last`:v,onValueChange:y}),(0,u.jsx)(`div`,{className:`segmented`,children:(0,u.jsx)(`button`,{type:`button`,"aria-pressed":b===`page`,onClick:()=>x(b===`page`?`none`:`page`),children:r.searchOptions.group})}),h?(0,u.jsx)(c,{label:r.searchOptions.mode,options:f,value:S,onValueChange:C}):null]})}var u,d,f;function p(){return(p=e((()=>{o(),i(),s(),u=n(),d=[{value:`last`,label:r.searchOptions.last},{value:`all`,label:r.searchOptions.all}],f=[{value:`keyword`,label:r.searchOptions.keyword},{value:`hybrid`,label:r.searchOptions.hybrid}],l.__docgenInfo={description:`调整搜索结果匹配策略和页面合并方式时使用；不用于查询输入或响应式抽屉（改用 QueryInput 与页面布局）。
@experimental`,methods:[],displayName:`SearchOptions`,props:{match:{required:!1,tsType:{name:`union`,raw:`'last' | 'all' | 'frequency' | undefined`,elements:[{name:`literal`,value:`'last'`},{name:`literal`,value:`'all'`},{name:`literal`,value:`'frequency'`},{name:`undefined`}]},description:`受控匹配策略，frequency 保留类型但不提供选项。`},defaultMatch:{required:!1,tsType:{name:`union`,raw:`'last' | 'all' | 'frequency' | undefined`,elements:[{name:`literal`,value:`'last'`},{name:`literal`,value:`'all'`},{name:`literal`,value:`'frequency'`},{name:`undefined`}]},description:`初始匹配策略，默认为 last。`,defaultValue:{value:`'last'`,computed:!1}},onMatchChange:{required:!1,tsType:{name:`union`,raw:`((match: 'last' | 'all' | 'frequency') => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`匹配策略变化通知。`},group:{required:!1,tsType:{name:`union`,raw:`'none' | 'page' | undefined`,elements:[{name:`literal`,value:`'none'`},{name:`literal`,value:`'page'`},{name:`undefined`}]},description:`受控页面合并方式。`},defaultGroup:{required:!1,tsType:{name:`union`,raw:`'none' | 'page' | undefined`,elements:[{name:`literal`,value:`'none'`},{name:`literal`,value:`'page'`},{name:`undefined`}]},description:`初始页面合并方式，默认为 none。`,defaultValue:{value:`'none'`,computed:!1}},onGroupChange:{required:!1,tsType:{name:`union`,raw:`((group: 'none' | 'page') => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`页面合并方式变化通知。`},mode:{required:!1,tsType:{name:`union`,raw:`'keyword' | 'hybrid' | undefined`,elements:[{name:`literal`,value:`'keyword'`},{name:`literal`,value:`'hybrid'`},{name:`undefined`}]},description:`受控搜索模式。`},defaultMode:{required:!1,tsType:{name:`union`,raw:`'keyword' | 'hybrid' | undefined`,elements:[{name:`literal`,value:`'keyword'`},{name:`literal`,value:`'hybrid'`},{name:`undefined`}]},description:`初始搜索模式，默认为 keyword。`,defaultValue:{value:`'keyword'`,computed:!1}},onModeChange:{required:!1,tsType:{name:`union`,raw:`((mode: 'keyword' | 'hybrid') => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`搜索模式变化通知。`},showMode:{required:!1,tsType:{name:`boolean`},description:`仅在应用支持时展示模式选择。`,defaultValue:{value:`false`,computed:!1}}},composes:[`ComponentPropsWithRef`]}})))()}function m(){let[e,t]=(0,h.useState)(`last`),[n,r]=(0,h.useState)(`none`),[i,a]=(0,h.useState)(`keyword`);return(0,g.jsxs)(g.Fragment,{children:[(0,g.jsx)(l,{match:e,onMatchChange:t,group:n,onGroupChange:r,mode:i,onModeChange:a,showMode:!0}),(0,g.jsx)(`output`,{"aria-label":`Current options`,children:`${e}/${n}/${i}`})]})}var h,g,_,v,y,b,x,S,C,w,T,E,D,O;function k(){return(k=e((()=>{h=t(),i(),p(),g=n(),{expect:_,userEvent:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`搜索/SearchOptions`,component:l,parameters:{docs:{description:{component:`结果匹配、页面合并和可选搜索模式。三组状态分别支持受控与 default 初始值；组件不查询数据，也不决定桌面栏或移动抽屉的位置。frequency 保留原值并映射到“尽量多命中”的展示，直到用户主动选择才通知变更；showMode 默认为 false，隐藏时不重置 mode。`}}}},x={play:async({canvasElement:e})=>{let t=y(e);await _(t.getByRole(`radio`,{name:r.searchOptions.last})).toHaveAttribute(`aria-checked`,`true`),await _(t.queryByRole(`radiogroup`,{name:r.searchOptions.mode})).not.toBeInTheDocument(),await v.click(t.getByRole(`button`,{name:r.searchOptions.group})),await _(t.getByRole(`button`,{name:r.searchOptions.group})).toHaveAttribute(`aria-pressed`,`true`),await v.click(t.getByRole(`button`,{name:r.searchOptions.group})),await _(t.getByRole(`button`,{name:r.searchOptions.group})).toHaveAttribute(`aria-pressed`,`false`)}},S={args:{defaultMatch:`all`}},C={args:{defaultGroup:`page`}},w={args:{defaultMatch:`frequency`},play:async({canvasElement:e})=>{let t=y(e);await _(t.getAllByRole(`radio`)).toHaveLength(2),await _(t.getByRole(`radio`,{name:r.searchOptions.last})).toHaveAttribute(`aria-checked`,`true`),await v.click(t.getByRole(`radio`,{name:r.searchOptions.all})),await _(t.getByRole(`radio`,{name:r.searchOptions.all})).toHaveAttribute(`aria-checked`,`true`)}},T={args:{showMode:!0}},E={args:{showMode:!0,defaultMode:`hybrid`}},D={render:()=>(0,g.jsx)(m,{}),play:async({canvasElement:e})=>{let t=y(e);t.getByRole(`radio`,{name:r.searchOptions.last}).focus(),await v.keyboard(`{ArrowRight}`),await v.click(t.getByRole(`button`,{name:r.searchOptions.group})),await v.click(t.getByRole(`radio`,{name:r.searchOptions.hybrid})),await _(t.getByLabelText(`Current options`)).toHaveTextContent(`all/page/hybrid`),await _(t.getByRole(`radio`,{name:r.searchOptions.all})).toHaveAttribute(`aria-checked`,`true`),await _(t.getByRole(`radio`,{name:r.searchOptions.hybrid})).toHaveAttribute(`aria-checked`,`true`)}},O=[`Default`,`AllWords`,`Grouped`,`Frequency`,`Keyword`,`Hybrid`,`Controlled`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', {
      name: messages.searchOptions.last
    })).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.queryByRole('radiogroup', {
      name: messages.searchOptions.mode
    })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', {
      name: messages.searchOptions.group
    }));
    await expect(canvas.getByRole('button', {
      name: messages.searchOptions.group
    })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', {
      name: messages.searchOptions.group
    }));
    await expect(canvas.getByRole('button', {
      name: messages.searchOptions.group
    })).toHaveAttribute('aria-pressed', 'false');
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    defaultMatch: 'all'
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    defaultGroup: 'page'
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    defaultMatch: 'frequency'
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('radio')).toHaveLength(2);
    await expect(canvas.getByRole('radio', {
      name: messages.searchOptions.last
    })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(canvas.getByRole('radio', {
      name: messages.searchOptions.all
    }));
    await expect(canvas.getByRole('radio', {
      name: messages.searchOptions.all
    })).toHaveAttribute('aria-checked', 'true');
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    showMode: true
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: {
    showMode: true,
    defaultMode: 'hybrid'
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: () => <ControlledOptions />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('radio', {
      name: messages.searchOptions.last
    }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(canvas.getByRole('button', {
      name: messages.searchOptions.group
    }));
    await userEvent.click(canvas.getByRole('radio', {
      name: messages.searchOptions.hybrid
    }));
    await expect(canvas.getByLabelText('Current options')).toHaveTextContent('all/page/hybrid');
    await expect(canvas.getByRole('radio', {
      name: messages.searchOptions.all
    })).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('radio', {
      name: messages.searchOptions.hybrid
    })).toHaveAttribute('aria-checked', 'true');
  }
}`,...D.parameters?.docs?.source}}}})))()}k();export{S as AllWords,D as Controlled,x as Default,w as Frequency,C as Grouped,E as Hybrid,T as Keyword,O as __namedExportsOrder,b as default};