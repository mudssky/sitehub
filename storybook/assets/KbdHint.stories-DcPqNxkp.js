import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";function n({items:e,className:t,...n}){return(0,r.jsx)(`p`,{...n,className:[`kbd-hint`,t].filter(Boolean).join(` `),children:e.map(({keys:e,label:t})=>(0,r.jsxs)(`span`,{children:[e.map(e=>(0,r.jsx)(`kbd`,{children:e},e)),` `,t]},e.join(`+`)))})}var r;function i(){return(i=e((()=>{r=t(),n.__docgenInfo={description:`搜索结果附近提示可用键盘操作时使用；不用于可点击控件（改用 Button）。
@experimental`,methods:[],displayName:`KbdHint`,props:{items:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  /** Key names, also identifying the hint group. */
  keys: string[]
  /** Description, including conjunctions or alternate chords. */
  label: ReactNode
}`,signature:{properties:[{key:`keys`,value:{name:`Array`,elements:[{name:`string`}],raw:`string[]`,required:!0},description:`Key names, also identifying the hint group.`},{key:`label`,value:{name:`ReactNode`,required:!0},description:`Description, including conjunctions or alternate chords.`}]}}],raw:`{
  /** Key names, also identifying the hint group. */
  keys: string[]
  /** Description, including conjunctions or alternate chords. */
  label: ReactNode
}[]`},description:`每组按键及说明。`}},composes:[`ComponentPropsWithRef`]}})))()}var a,o,s,c;function l(){return(l=e((()=>{i(),a=t(),o={title:`搜索/KbdHint`,component:n,args:{items:[{keys:[`↓`,`↑`],label:`移动焦点`},{keys:[`Esc`],label:`返回搜索框`},{keys:[`/`],label:(0,a.jsxs)(a.Fragment,{children:[`或`,(0,a.jsx)(`kbd`,{children:`Ctrl`}),(0,a.jsx)(`kbd`,{children:`K`}),` 随时搜索`]})}]}},s={},c=[`Default`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Default,c as __namedExportsOrder,o as default};