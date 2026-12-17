import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{n as t,t as n}from"./SegmentedControl-D4X5vHZj.js";var r,i,a,o,s,c,l;function u(){return(u=e((()=>{t(),{expect:r,userEvent:i,within:a}=__STORYBOOK_MODULE_TEST__,o={title:`基础/SegmentedControl`,component:n,args:{label:`视图`,options:[{value:`list`,label:`列表`},{value:`tags`,label:`标签`}]}},s={},c={play:async({canvasElement:e})=>{let t=a(e);t.getByRole(`radio`,{name:`列表`}).focus(),await i.keyboard(`{ArrowRight}`),await r(t.getByRole(`radio`,{name:`标签`})).toHaveAttribute(`aria-checked`,`true`)}},l=[`Default`,`Keyboard`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('radio', {
      name: '列表'
    }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', {
      name: '标签'
    })).toHaveAttribute('aria-checked', 'true');
  }
}`,...c.parameters?.docs?.source}}}})))()}u();export{s as Default,c as Keyboard,l as __namedExportsOrder,o as default};