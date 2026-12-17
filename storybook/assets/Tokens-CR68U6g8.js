import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,r}from"./iframe-DhEXAGrP.js";import{i,r as a}from"./react-BXJ34t_g.js";import{c as o,i as s,r as c,s as l}from"./blocks-B4Z6EnDg.js";function u(e){let t={code:`code`,h1:`h1`,h2:`h2`,p:`p`,...i(),...e.components};return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(l,{title:`基础/Tokens`}),`
`,(0,f.jsx)(t.h1,{id:`默认设计令牌`,children:`默认设计令牌`}),`
`,(0,f.jsxs)(t.p,{children:[`默认预设来自 `,(0,f.jsx)(t.code,{children:`@ui-kit/tokens`}),`。应用部署预设通过同一契约覆盖取值，深色仅覆盖颜色。`]}),`
`,(0,f.jsx)(t.h2,{id:`浅色`,children:`浅色`}),`
`,(0,f.jsx)(s,{children:Object.entries(n.palettes.light).map(([e,t])=>(0,f.jsx)(c,{title:e,subtitle:t,colors:{[e]:t}},e))}),`
`,(0,f.jsx)(t.h2,{id:`深色`,children:`深色`}),`
`,(0,f.jsx)(s,{children:Object.entries(n.palettes.dark).map(([e,t])=>(0,f.jsx)(c,{title:e,subtitle:t,colors:{[e]:t}},e))}),`
`,(0,f.jsx)(t.h2,{id:`字号阶梯`,children:`字号阶梯`}),`
`,(0,f.jsxs)(`table`,{children:[(0,f.jsx)(`thead`,{children:(0,f.jsxs)(`tr`,{children:[(0,f.jsx)(`th`,{children:`档位`}),(0,f.jsx)(`th`,{children:`字号 px`}),(0,f.jsx)(`th`,{children:`行高倍率`})]})}),(0,f.jsx)(`tbody`,{children:Object.entries(n.typeScale).map(([e,t])=>(0,f.jsxs)(`tr`,{children:[(0,f.jsx)(`td`,{children:e}),(0,f.jsx)(`td`,{children:t.size}),(0,f.jsx)(`td`,{children:t.lineHeight})]},e))})]})]})}function d(e={}){let{wrapper:t}={...i(),...e.components};return t?(0,f.jsx)(t,{...e,children:(0,f.jsx)(u,{...e})}):u(e)}var f;function p(){return(p=e((()=>{f=t(),a(),o(),r()})))()}p();export{d as default};