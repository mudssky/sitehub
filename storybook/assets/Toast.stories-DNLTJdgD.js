import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./Icon-CwBtfD3Q.js";import{n as s,t as c}from"./Button-tPYZE2vA.js";function l({tone:e=`info`,children:t,onDismiss:n,duration:i,dismissLabel:a=r.toast.dismiss,className:s,onPointerEnter:c,onPointerLeave:l,onFocus:u,onBlur:d,...h}){let[g,_]=(0,f.useState)(!1),v=(0,f.useRef)(n);return v.current=n,(0,f.useEffect)(()=>{if(i==null||g)return;let e=window.setTimeout(()=>v.current(),i);return()=>window.clearTimeout(e)},[i,g]),(0,p.jsxs)(`div`,{...h,className:[`toast`,`toast--${e}`,s].filter(Boolean).join(` `),onPointerEnter:e=>{c?.(e),_(!0)},onPointerLeave:e=>{l?.(e),_(!1)},onFocus:e=>{u?.(e),_(!0)},onBlur:e=>{d?.(e),e.currentTarget.contains(e.relatedTarget)||_(!1)},children:[(0,p.jsx)(o,{name:m[e],className:`toast__icon`}),(0,p.jsxs)(`p`,{className:`toast__message`,children:[(0,p.jsx)(`span`,{className:`visually-hidden`,children:r.toast.tones[e]}),t]}),(0,p.jsx)(`button`,{type:`button`,className:`btn btn--quiet btn--icon toast__dismiss`,"aria-label":a,onClick:n,children:(0,p.jsx)(o,{name:`x`})})]})}function u({children:e,duration:t=5e3,max:n=5,label:i=r.toast.region}){let[a,o]=(0,f.useState)([]),[s,c]=(0,f.useState)(null),[u,d]=(0,f.useState)(null),m=(0,f.useRef)(0),g=(0,f.useCallback)(e=>{o(t=>t.filter(t=>t.id!==e))},[]),_=(0,f.useCallback)(({message:e,tone:r=`info`,duration:i})=>{m.current+=1;let a=m.current,s={id:a,tone:r,message:e,duration:r===`error`?null:i??t};return o(e=>[...e,s].slice(-n)),r===`error`?d({id:a,message:e}):c({id:a,message:e}),a},[t,n]),v=(0,f.useMemo)(()=>({push:_,dismiss:g}),[_,g]);return(0,p.jsxs)(h,{value:v,children:[e,(0,p.jsx)(`div`,{className:`visually-hidden`,role:`status`,children:s?(0,p.jsx)(`span`,{children:s.message},s.id):null}),(0,p.jsx)(`div`,{className:`visually-hidden`,role:`alert`,children:u?(0,p.jsx)(`span`,{children:u.message},u.id):null}),a.length>0?(0,p.jsx)(`section`,{className:`toast-stack`,"aria-label":i,children:(0,p.jsx)(`ol`,{children:a.map(e=>(0,p.jsx)(`li`,{children:(0,p.jsx)(l,{tone:e.tone,duration:e.duration,onDismiss:()=>g(e.id),children:e.message})},e.id))})}):null]})}function d(){let e=(0,f.useContext)(h);if(e===null)throw Error(`useToast must be used inside <ToastProvider>.`);return e}var f,p,m,h;function g(){return(g=e((()=>{f=t(),i(),a(),p=n(),m={success:`check`,error:`alert`,info:`alert`},h=(0,f.createContext)(null),l.__docgenInfo={description:"操作成功或失败后给出短暂反馈时使用（已保存、已吊销、激活失败）；本组件是单条通知的展示，\n一般在应用外壳放 `ToastProvider`，页面里用 `useToast().push()` 发通知。\n不用于需要持续展示的错误或说明（改用 Callout），也不用于需要用户决定的操作（改用 ConfirmDialog）。\n@experimental",methods:[],displayName:`Toast`,props:{tone:{required:!1,tsType:{name:`union`,raw:`ToastTone | undefined`,elements:[{name:`union`,raw:`'success' | 'error' | 'info'`,elements:[{name:`literal`,value:`'success'`},{name:`literal`,value:`'error'`},{name:`literal`,value:`'info'`}]},{name:`undefined`}]},description:`通知语义，决定图标、读屏前缀与默认是否自动消失。`,defaultValue:{value:`'info'`,computed:!1}},children:{required:!0,tsType:{name:`ReactNode`},description:`通知正文：一句结论，例如「已吊销 token ci-deploy」。`},onDismiss:{required:!0,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:`关闭通知时调用（手动关闭或自动消失）。`},duration:{required:!1,tsType:{name:`union`,raw:`number | null | undefined`,elements:[{name:`number`},{name:`null`},{name:`undefined`}]},description:"自动消失的毫秒数；`null` 或不传表示不自动消失。指针悬停或焦点在通知内时暂停计时。"},dismissLabel:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`关闭按钮的可访问名称，默认「关闭通知」。`,defaultValue:{value:`messages.toast.dismiss`,computed:!0}}},composes:[`ComponentPropsWithRef`]},u.__docgenInfo={description:'在应用外壳放一次，为页面提供 `useToast()` 与通知栈（操作成功、失败的即时反馈）。\n读屏播报由组件自带的常驻 live region 完成：success / info 用 `role="status"`，error 用 `role="alert"`，不依赖外壳的 LiveRegion。\n@experimental',methods:[],displayName:`ToastProvider`,props:{children:{required:!1,tsType:{name:`ReactNode`},description:"应用内容；其中任意位置可调用 `useToast()`。"},duration:{required:!1,tsType:{name:`union`,raw:`number | undefined`,elements:[{name:`number`},{name:`undefined`}]},description:`success / info 默认的自动消失时长（毫秒），默认 5000。`,defaultValue:{value:`5000`,computed:!1}},max:{required:!1,tsType:{name:`union`,raw:`number | undefined`,elements:[{name:`number`},{name:`undefined`}]},description:`同时显示的最多条数，超出时移除最早的一条，默认 5。`,defaultValue:{value:`5`,computed:!1}},label:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`通知区域的可访问名称，默认「通知」。`,defaultValue:{value:`messages.toast.region`,computed:!0}}}}})))()}function _(){let e=d();return(0,v.jsxs)(`div`,{className:`flex gap-2`,children:[(0,v.jsx)(c,{onClick:()=>e.push({tone:`success`,message:`已激活版本。`}),children:`成功通知`}),(0,v.jsx)(c,{onClick:()=>e.push({tone:`error`,message:`激活失败：版本仍在处理。`}),children:`错误通知`})]})}var v,y,b,x,S,C,w,T,E,D,O;function k(){return(k=e((()=>{s(),g(),v=n(),{expect:y,fn:b,userEvent:x,within:S}=__STORYBOOK_MODULE_TEST__,C={title:`反馈/Toast`,component:l,args:{tone:`success`,children:`已保存站点元数据。`,onDismiss:b()}},w={},T={args:{tone:`info`,children:`已提交重建索引，稍后刷新查看结果。`}},E={name:`Error`,args:{tone:`error`,children:`吊销失败：token 不存在或已被吊销。`},play:async({canvasElement:e,args:t})=>{let n=S(e);await x.click(n.getByRole(`button`,{name:`关闭通知`})),await y(t.onDismiss).toHaveBeenCalledOnce()}},D={render:()=>(0,v.jsx)(u,{children:(0,v.jsx)(_,{})}),play:async({canvasElement:e})=>{let t=S(e);await x.click(t.getByRole(`button`,{name:`错误通知`})),await y(t.getByRole(`alert`)).toHaveTextContent(`激活失败：版本仍在处理。`);let n=t.getByRole(`region`,{name:`通知`});await x.click(S(n).getByRole(`button`,{name:`关闭通知`})),await y(t.queryByRole(`region`,{name:`通知`})).toBeNull()}},O=[`Success`,`Info`,`ErrorTone`,`Stack`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    tone: 'info',
    children: '已提交重建索引，稍后刷新查看结果。'
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  name: 'Error',
  args: {
    tone: 'error',
    children: '吊销失败：token 不存在或已被吊销。'
  },
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '关闭通知'
    }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: () => <ToastProvider>
      <PushButtons />
    </ToastProvider>,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: '错误通知'
    }));
    await expect(canvas.getByRole('alert')).toHaveTextContent('激活失败：版本仍在处理。');
    const region = canvas.getByRole('region', {
      name: '通知'
    });
    await userEvent.click(within(region).getByRole('button', {
      name: '关闭通知'
    }));
    await expect(canvas.queryByRole('region', {
      name: '通知'
    })).toBeNull();
  }
}`,...D.parameters?.docs?.source},description:{story:`应用外壳放 ToastProvider，页面用 useToast().push() 发通知；error 不自动消失、用 alert 播报。`,...D.parameters?.docs?.description}}}})))()}k();export{E as ErrorTone,T as Info,D as Stack,w as Success,O as __namedExportsOrder,C as default};