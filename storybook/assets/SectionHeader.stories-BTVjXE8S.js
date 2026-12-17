import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";function n({title:e,level:t=2,id:n,description:i,actions:a,bare:o=!1,className:s,...c}){let l=t===2?`h2`:`h3`;return o?(0,r.jsx)(l,{...c,id:n,className:[`h-section`,s].filter(Boolean).join(` `),children:e}):(0,r.jsxs)(`div`,{...c,className:[`block__head`,s].filter(Boolean).join(` `),children:[(0,r.jsx)(l,{className:`h-section`,id:n,children:e}),i?(0,r.jsx)(`p`,{children:i}):null,a]})}var r;function i(){return(i=e((()=>{r=t(),n.__docgenInfo={description:`页面区块需要标题、说明或操作时使用；不用于页面主标题（改用 h1）。
@experimental`,methods:[],displayName:`SectionHeader`,props:{title:{required:!0,tsType:{name:`ReactNode`},description:`标题内容。`},level:{required:!1,tsType:{name:`union`,raw:`2 | 3`,elements:[{name:`literal`,value:`2`},{name:`literal`,value:`3`}]},description:`标题层级。`,defaultValue:{value:`2`,computed:!1}},id:{required:!1,tsType:{name:`string`},description:`标题的可访问关联 id。`},description:{required:!1,tsType:{name:`ReactNode`},description:`区块说明。`},actions:{required:!1,tsType:{name:`ReactNode`},description:`标题旁操作。`},bare:{required:!1,tsType:{name:`boolean`},description:`无说明时只渲染原有标题，避免增加布局容器。`,defaultValue:{value:`false`,computed:!1}}},composes:[`Omit`]}})))()}var a,o,s,c,l,u,d;function f(){return(f=e((()=>{i(),a=t(),o={title:`数据展示/SectionHeader`,component:n,args:{title:`发布历史`,description:`最新在上`}},s={},c={args:{actions:(0,a.jsx)(`button`,{type:`button`,children:`刷新`})}},l={args:{bare:!0,description:void 0}},u={args:{level:3}},d=[`Default`,`WithActions`,`Bare`,`Subsection`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    actions: <button type="button">刷新</button>
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    bare: true,
    description: undefined
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    level: 3
  }
}`,...u.parameters?.docs?.source}}}})))()}f();export{l as Bare,s as Default,u as Subsection,c as WithActions,d as __namedExportsOrder,o as default};