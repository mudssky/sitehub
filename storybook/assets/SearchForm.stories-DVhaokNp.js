import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./SearchBox-P9zdolYL.js";function i({input:e,onSubmit:t,before:n,children:i,...o}){return(0,a.jsxs)(`form`,{...o,role:`search`,onSubmit:e=>{e.preventDefault(),t(e.currentTarget.querySelector(`[data-search-input]`)?.value??``)},children:[n,(0,a.jsx)(r,{...e}),i]})}var a;function o(){return(o=e((()=>{n(),a=t(),i.__docgenInfo={description:`页面或顶栏需要提交搜索文本时使用；不用于管理搜索状态或结果（由页面负责）。
@experimental`,methods:[],displayName:`SearchForm`,props:{input:{required:!0,tsType:{name:`SearchBoxProps`},description:`搜索输入框属性。`},onSubmit:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(value: string) => void`,signature:{arguments:[{type:{name:`string`},name:`value`}],return:{name:`void`}}},description:`提交时的查询文本。`},before:{required:!1,tsType:{name:`ReactNode`},description:`可选的外部标签等输入前内容。`},children:{required:!1,tsType:{name:`ReactNode`},description:`可选提交控件或其他内容。`}},composes:[`Omit`]}})))()}var s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{o(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`搜索/SearchForm`,component:i,args:{input:{id:`story-search`,label:`搜索`,size:`lg`,defaultValue:``},onSubmit:c()}},f={},p={play:async({canvasElement:e,args:t})=>{let n=u(e);await l.type(n.getByRole(`searchbox`),`release{Enter}`),await s(t.onSubmit).toHaveBeenCalledWith(`release`)}},m=[`Default`,`Submit`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox'), 'release{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith('release');
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Default,p as Submit,m as __namedExportsOrder,d as default};