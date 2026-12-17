import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./CopyField-1uN-PDVq.js";function i(e){if(e.as===`div`){let{items:t,variant:n=`default`,as:i,className:o,...s}=e;return(0,a.jsx)(`div`,{...s,className:o,children:t.map(e=>(0,a.jsx)(r,{value:e.value,label:e.label,...e.display===void 0?{}:{display:e.display},variant:n},e.value))})}let{items:t,variant:n=`default`,as:i,className:o,...s}=e;return(0,a.jsx)(`ul`,{...s,className:[`endpoints`,o].filter(Boolean).join(` `),children:t.map(e=>(0,a.jsxs)(`li`,{children:[e.description?(0,a.jsx)(`span`,{className:`meta`,children:e.description}):null,(0,a.jsx)(r,{value:e.value,label:e.label,...e.display===void 0?{}:{display:e.display},variant:n})]},e.value))})}var a;function o(){return(o=e((()=>{n(),a=t(),i.__docgenInfo={description:`同一区块有多个只读复制值时使用；不用于单个值（改用 CopyField）。
@experimental`,methods:[],displayName:`CopyList`,props:{items:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  /** Accessible copy action name. */
  label: string
  /** Full clipboard payload and stable item identifier. */
  value: string
  /** Shortened visible value; defaults to the payload. */
  display?: string
  /** Supporting description in list layout. */
  description?: ReactNode
}`,signature:{properties:[{key:`label`,value:{name:`string`,required:!0},description:`Accessible copy action name.`},{key:`value`,value:{name:`string`,required:!0},description:`Full clipboard payload and stable item identifier.`},{key:`display`,value:{name:`string`,required:!1},description:`Shortened visible value; defaults to the payload.`},{key:`description`,value:{name:`ReactNode`,required:!1},description:`Supporting description in list layout.`}]}}],raw:`{
  /** Accessible copy action name. */
  label: string
  /** Full clipboard payload and stable item identifier. */
  value: string
  /** Shortened visible value; defaults to the payload. */
  display?: string
  /** Supporting description in list layout. */
  description?: ReactNode
}[]`},description:`可复制项及可选的可见说明。`},variant:{required:!1,tsType:{name:`union`,raw:`'default' | 'compact'`,elements:[{name:`literal`,value:`'default'`},{name:`literal`,value:`'compact'`}]},description:`复制控件密度。`}}}})))()}export{o as n,i as t};