import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{n as t,t as n}from"./CopyButton-D_WwfH-g.js";var r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:r,userEvent:i,within:a}=__STORYBOOK_MODULE_TEST__,o={title:`基础/CopyButton`,component:n,args:{value:`https://docs.example.com`,label:`复制地址`}},s={},c={play:async({canvasElement:e})=>{let t=Object.getOwnPropertyDescriptor(navigator,`clipboard`);Object.defineProperty(navigator,"clipboard",{configurable:!0,value:{writeText:async()=>{}}});try{let t=a(e);await i.click(t.getByRole(`button`,{name:`复制地址`})),await r(t.getByText(`已复制`)).toBeVisible()}finally{t?Object.defineProperty(navigator,"clipboard",t):Reflect.deleteProperty(navigator,`clipboard`)}}},l=[`Default`,`Copied`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
      await userEvent.click(canvas.getByRole('button', {
        name: '复制地址'
      }));
      await expect(canvas.getByText('已复制')).toBeVisible();
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original);else Reflect.deleteProperty(navigator, 'clipboard');
    }
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{c as Copied,s as Default,l as __namedExportsOrder,o as default};