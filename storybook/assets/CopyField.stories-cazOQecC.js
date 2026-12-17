import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{n as t,t as n}from"./CopyField-1uN-PDVq.js";var r,i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{t(),{expect:r,userEvent:i,within:a}=__STORYBOOK_MODULE_TEST__,o={title:`数据展示/CopyField`,component:n,args:{value:`https://docs.example.com/api/mcp`,label:`复制 MCP 地址`}},s={},c={args:{variant:`compact`}},l={args:{display:`docs.example.com/api/mcp`}},u={play:async({canvasElement:e})=>{let t=Object.getOwnPropertyDescriptor(navigator,`clipboard`);Object.defineProperty(navigator,"clipboard",{configurable:!0,value:{writeText:async()=>{}}});try{let t=a(e);await i.click(t.getByRole(`button`)),await r(t.getByText(`已复制`)).toBeVisible()}finally{t?Object.defineProperty(navigator,"clipboard",t):Reflect.deleteProperty(navigator,`clipboard`)}}},d=[`Default`,`Compact`,`Display`,`Copied`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'compact'
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    display: 'docs.example.com/api/mcp'
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {}
      }
    });
    try {
      const canvas = within(canvasElement);
      await userEvent.click(canvas.getByRole('button'));
      await expect(canvas.getByText('已复制')).toBeVisible();
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original);else Reflect.deleteProperty(navigator, 'clipboard');
    }
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{c as Compact,u as Copied,s as Default,l as Display,d as __namedExportsOrder,o as default};