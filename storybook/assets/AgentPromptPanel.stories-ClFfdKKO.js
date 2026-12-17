import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{i as s,r as c}from"./CopyButton-D_WwfH-g.js";import{n as l,t as u}from"./Icon-CwBtfD3Q.js";import{n as d,t as f}from"./CodeSnippet-BPKoBs3W.js";import{n as p,t as m}from"./CopyList-BNvNgmvM.js";function h({prompt:e,title:t=r.agentPrompt.title,description:n=r.agentPrompt.description,links:i,moreContent:o,expanded:c,defaultExpanded:l=!1,onExpandedChange:d,className:p,...h}){let[v,y]=a({value:c,defaultValue:l,onChange:d}),[b,x]=(0,g.useState)(!1),{copied:S,copy:C}=s(),w=(0,g.useId)(),T=(0,g.useId)(),E=(0,g.useId)();return(0,_.jsxs)(`section`,{"aria-labelledby":w,...h,className:[`panel agentprompt`,p].filter(Boolean).join(` `),children:[(0,_.jsx)(`h2`,{id:w,children:t}),(0,_.jsx)(`p`,{children:n}),(0,_.jsxs)(`div`,{className:`agentprompt__actions`,children:[(0,_.jsxs)(`button`,{type:`button`,className:`btn btn--primary`,"data-copied":S,onClick:()=>void C(e),children:[(0,_.jsx)(u,{name:`copy`}),(0,_.jsx)(`span`,{children:S?r.copy.done:r.agentPrompt.copy})]}),(0,_.jsx)(`button`,{type:`button`,className:`btn btn--quiet`,"aria-expanded":b,"aria-controls":T,onClick:()=>x(!b),children:b?r.agentPrompt.hidePrompt:r.agentPrompt.showPrompt})]}),(0,_.jsx)(`div`,{id:T,hidden:!b,children:(0,_.jsx)(f,{title:r.agentPrompt.showPrompt,code:e,wrap:!0,copyable:!1})}),(0,_.jsxs)(`div`,{className:`agentprompt__more`,children:[(0,_.jsxs)(`button`,{type:`button`,className:`btn btn--quiet`,"aria-expanded":v,"aria-controls":E,onClick:()=>y(!v),children:[(0,_.jsx)(u,{name:`chevron-down`}),r.agentPrompt.more]}),(0,_.jsxs)(`div`,{id:E,className:`agentprompt__links`,hidden:!v,children:[(0,_.jsx)(m,{items:i.map(({label:e,value:t,display:n,description:r})=>({label:e,value:t,...n===void 0?{}:{display:n},...r===void 0?{}:{description:r}}))}),o]})]})]})}var g,_;function v(){return(v=e((()=>{o(),g=t(),c(),i(),d(),p(),l(),_=n(),h.__docgenInfo={description:`提供完整 Agent 提示词的一键复制与其他入口时使用；不用于生成提示词或连接 Agent（由应用提供完整提示词）。
@experimental`,methods:[],displayName:`AgentPromptPanel`,props:{prompt:{required:!0,tsType:{name:`string`},description:`调用方准备的完整提示词，原样复制。`},title:{required:!1,tsType:{name:`ReactNode`},description:`区块标题，默认使用 Agent 标题。`,defaultValue:{value:`messages.agentPrompt.title`,computed:!0}},description:{required:!1,tsType:{name:`ReactNode`},description:`标题下的说明文字。`,defaultValue:{value:`messages.agentPrompt.description`,computed:!0}},links:{required:!0,tsType:{name:`Array`,elements:[{name:`AgentPromptLink`}],raw:`AgentPromptLink[]`},description:`使用 CopyList 展示的其他入口。`},moreContent:{required:!1,tsType:{name:`ReactNode`},description:`更多入口里 CopyList 之后的补充内容（规则说明、配置示例等不能复制成一个值的入口）。`},expanded:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`受控的更多入口展开状态。`},defaultExpanded:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`非受控的初始展开状态。`,defaultValue:{value:`false`,computed:!1}},onExpandedChange:{required:!1,tsType:{name:`union`,raw:`((expanded: boolean) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`更多入口展开状态变化通知。`}},composes:[`Omit`]}})))()}var y,b,x,S,C,w,T,E,D,O,k;function A(){return(A=e((()=>{i(),v(),y=n(),{expect:b,userEvent:x,within:S}=__STORYBOOK_MODULE_TEST__,C=`Use the sitehub CLI to search this site first.
Read only the relevant pages through MCP or llms.txt; do not download the entire site.
Preserve literal syntax: <guide> & "examples".`,w={title:`Agent/AgentPromptPanel`,component:h,args:{prompt:C,links:[{label:`复制分区清单`,value:`https://docs.example.com/llms.txt`},{label:`复制 MCP 地址`,value:`https://docs.example.com/mcp`}]},parameters:{docs:{description:{component:`展示页面提供的完整 Agent 提示词。单一主操作原样复制 prompt，并显示 1.6 秒成功反馈与无障碍播报；原文预览使用只读、自动换行的 CodeSnippet。更多入口复用 CopyList，可用 expanded/onExpandedChange 控制，也可用 defaultExpanded 初始化。不拼接提示词、不调用 Agent、不保存展开状态。原生 section 属性与 ref 透传。`}}}},T={play:async({canvasElement:e})=>{let t=x.setup({delay:null}),n=S(e);await b(n.getByRole(`button`,{name:r.agentPrompt.more})).toHaveAttribute(`aria-expanded`,`false`);let i=n.getByRole(`button`,{name:r.agentPrompt.showPrompt});await t.click(i),await b(e.querySelector(`pre code`)?.textContent).toBe(C),await b(e.querySelector(`pre code`)).toBeVisible(),await b(n.queryByRole(`button`,{name:r.copy.code})).not.toBeInTheDocument(),await t.click(n.getByRole(`button`,{name:r.agentPrompt.hidePrompt})),await b(i).toHaveAttribute(`aria-expanded`,`false`),await t.click(n.getByRole(`button`,{name:r.agentPrompt.more})),await b(n.getByRole(`button`,{name:`复制分区清单`})).toBeVisible(),await t.click(n.getByRole(`button`,{name:r.agentPrompt.more}))}},E={args:{defaultExpanded:!0},play:async({canvasElement:e})=>{let t=x.setup({delay:null}),n=S(e),i=n.getByRole(`button`,{name:r.agentPrompt.more});await b(i).toHaveAttribute(`aria-expanded`,`true`),await b(n.getByRole(`button`,{name:`复制 MCP 地址`})).toBeVisible(),await t.click(i),await b(i).toHaveAttribute(`aria-expanded`,`false`),await b(n.queryByRole(`button`,{name:`复制 MCP 地址`})).not.toBeInTheDocument(),await t.click(i),await b(i).toHaveAttribute(`aria-expanded`,`true`)}},D={play:async({canvasElement:e})=>{let t=Object.getOwnPropertyDescriptor(navigator,`clipboard`),n=x.setup({delay:null}),i;Object.defineProperty(navigator,"clipboard",{configurable:!0,value:{writeText:async e=>{i=e}}});try{let t=S(e).getByRole(`button`,{name:r.agentPrompt.copy});await b(t).toBeVisible(),await n.click(t),await b(t).toBeVisible(),await b(i).toBe(C)}finally{t?Object.defineProperty(navigator,"clipboard",t):Reflect.deleteProperty(navigator,`clipboard`)}}},O={args:{defaultExpanded:!0,links:[{label:`复制站点 llms.txt 地址`,value:`https://docs.example.com/llms.txt`,display:`/llms.txt`,description:`站点目录：简介、关键入口与分区清单链接`}],moreContent:(0,y.jsxs)(`p`,{children:[`页面 Markdown：在页面地址后加 `,(0,y.jsx)(`code`,{children:`.md`}),`。`]})},play:async({canvasElement:e})=>{let t=S(e);await b(t.getByRole(`button`,{name:`复制站点 llms.txt 地址`})).toBeVisible(),await b(t.getByText(`/llms.txt`)).toBeVisible(),await b(t.getByText(`站点目录：简介、关键入口与分区清单链接`)).toBeVisible(),await b(t.getByText(/页面 Markdown/)).toBeVisible()}},k=[`Default`,`Expanded`,`Copied`,`WithMoreContent`],T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    // Discrete clicks need no timer delay; feedback timing has a fake-clock test.
    const interaction = userEvent.setup({
      delay: null
    });
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', {
      name: messages.agentPrompt.more
    })).toHaveAttribute('aria-expanded', 'false');
    const preview = canvas.getByRole('button', {
      name: messages.agentPrompt.showPrompt
    });
    await interaction.click(preview);
    await expect(canvasElement.querySelector('pre code')?.textContent).toBe(prompt);
    await expect(canvasElement.querySelector('pre code')).toBeVisible();
    await expect(canvas.queryByRole('button', {
      name: messages.copy.code
    })).not.toBeInTheDocument();
    await interaction.click(canvas.getByRole('button', {
      name: messages.agentPrompt.hidePrompt
    }));
    await expect(preview).toHaveAttribute('aria-expanded', 'false');
    await interaction.click(canvas.getByRole('button', {
      name: messages.agentPrompt.more
    }));
    await expect(canvas.getByRole('button', {
      name: '复制分区清单'
    })).toBeVisible();
    await interaction.click(canvas.getByRole('button', {
      name: messages.agentPrompt.more
    }));
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: {
    defaultExpanded: true
  },
  play: async ({
    canvasElement
  }) => {
    const interaction = userEvent.setup({
      delay: null
    });
    const canvas = within(canvasElement);
    const more = canvas.getByRole('button', {
      name: messages.agentPrompt.more
    });
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', {
      name: '复制 MCP 地址'
    })).toBeVisible();
    await interaction.click(more);
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('button', {
      name: '复制 MCP 地址'
    })).not.toBeInTheDocument();
    await interaction.click(more);
    await expect(more).toHaveAttribute('aria-expanded', 'true');
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    const interaction = userEvent.setup({
      delay: null
    });
    let copiedValue: string | undefined;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          copiedValue = value;
        }
      }
    });
    try {
      const canvas = within(canvasElement);
      const copy = canvas.getByRole('button', {
        name: messages.agentPrompt.copy
      });
      await expect(copy).toBeVisible();
      await interaction.click(copy);
      await expect(copy).toBeVisible();
      await expect(copiedValue).toBe(prompt);
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original);else Reflect.deleteProperty(navigator, 'clipboard');
    }
  }
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    defaultExpanded: true,
    links: [{
      label: '复制站点 llms.txt 地址',
      value: 'https://docs.example.com/llms.txt',
      display: '/llms.txt',
      description: '站点目录：简介、关键入口与分区清单链接'
    }],
    moreContent: <p>
        页面 Markdown：在页面地址后加 <code>.md</code>。
      </p>
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', {
      name: '复制站点 llms.txt 地址'
    })).toBeVisible();
    await expect(canvas.getByText('/llms.txt')).toBeVisible();
    await expect(canvas.getByText('站点目录：简介、关键入口与分区清单链接')).toBeVisible();
    await expect(canvas.getByText(/页面 Markdown/)).toBeVisible();
  }
}`,...O.parameters?.docs?.source},description:{story:`入口带缩短显示与说明，CopyList 之后可以放不能复制成一个值的补充内容（规则说明、配置示例）。`,...O.parameters?.docs?.description}}}})))()}A();export{D as Copied,T as Default,E as Expanded,O as WithMoreContent,k as __namedExportsOrder,w as default};