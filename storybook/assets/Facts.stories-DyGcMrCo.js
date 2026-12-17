import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";function n({items:e,className:t,...n}){return(0,r.jsx)(`dl`,{...n,className:[`facts panel`,t].filter(Boolean).join(` `),children:e.map(({term:e,detail:t})=>(0,r.jsxs)(`div`,{children:[(0,r.jsx)(`dt`,{children:e}),(0,r.jsx)(`dd`,{children:t})]},e))})}var r;function i(){return(i=e((()=>{r=t(),n.__docgenInfo={description:`详情页展示名称与值的只读事实时使用；不用于二维数据（改用 DataTable）。
@experimental`,methods:[],displayName:`Facts`,props:{items:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  /** Visible fact name. */
  term: string
  /** Value, including links or other inline content. */
  detail: ReactNode
}`,signature:{properties:[{key:`term`,value:{name:`string`,required:!0},description:`Visible fact name.`},{key:`detail`,value:{name:`ReactNode`,required:!0},description:`Value, including links or other inline content.`}]}}],raw:`{
  /** Visible fact name. */
  term: string
  /** Value, including links or other inline content. */
  detail: ReactNode
}[]`},description:`事实的名称和展示值。`}},composes:[`ComponentPropsWithRef`]}})))()}var a,o,s,c;function l(){return(l=e((()=>{i(),a=t(),o={title:`数据展示/Facts`,component:n,args:{items:[{term:`当前版本`,detail:(0,a.jsx)(`code`,{children:`abc12345`})},{term:`文件`,detail:`32`}]}},s={},c=[`Default`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}}})))()}l();export{s as Default,c as __namedExportsOrder,o as default};