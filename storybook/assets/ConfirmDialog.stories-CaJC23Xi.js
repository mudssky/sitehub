import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./Button-tPYZE2vA.js";import{n as s,t as c}from"./TextField-jnn_Ej5S.js";function l({open:e,title:t,description:n,children:i,confirmLabel:a=r.confirmDialog.confirm,cancelLabel:s=r.confirmDialog.cancel,pendingLabel:l=r.confirmDialog.pending,tone:f=`default`,confirmText:p,pending:m=!1,onConfirm:h,onCancel:g,className:_,ref:v,onKeyDown:y,...b}){let x=(0,u.useRef)(null),S=(0,u.useRef)(null),C=(0,u.useRef)(null),w=(0,u.useRef)(null),[T,E]=(0,u.useState)(``),D=(0,u.useId)(),O=(0,u.useId)(),k=!m&&(p===void 0||T===p);(0,u.useEffect)(()=>{let t=x.current;if(t!==null&&e)return w.current=document.activeElement instanceof HTMLElement?document.activeElement:null,E(``),t.open||(typeof t.showModal==`function`?t.showModal():t.setAttribute(`open`,``)),(C.current??S.current)?.focus(),()=>{typeof t.close==`function`?t.close():t.removeAttribute(`open`),w.current?.focus(),w.current=null}},[e]),(0,u.useEffect)(()=>{let e=x.current;m&&e&&!e.contains(document.activeElement)&&e.focus()},[m]);let A=()=>{m||g()},j=e=>{e.preventDefault(),k&&h()};return(0,d.jsx)(`dialog`,{...b,ref:e=>{if(x.current=e,typeof v==`function`)return v(e);v&&(v.current=e)},className:[`confirm-dialog`,_].filter(Boolean).join(` `),"aria-labelledby":D,"aria-describedby":n?O:void 0,"aria-busy":m||void 0,tabIndex:-1,onKeyDown:e=>{y?.(e),!e.defaultPrevented&&e.key===`Escape`&&(e.preventDefault(),A())},onCancel:e=>{e.preventDefault(),A()},children:(0,d.jsxs)(`form`,{className:`confirm-dialog__body`,onSubmit:j,children:[(0,d.jsx)(`h2`,{className:`confirm-dialog__title`,id:D,children:t}),n?(0,d.jsx)(`div`,{className:`confirm-dialog__description`,id:O,children:n}):null,i,p===void 0?null:(0,d.jsx)(c,{ref:C,label:(0,d.jsxs)(d.Fragment,{children:[r.confirmDialog.typePrefix,(0,d.jsx)(`code`,{children:p}),r.confirmDialog.typeSuffix]}),value:T,onChange:e=>E(e.target.value),autoComplete:`off`,autoCapitalize:`off`,autoCorrect:`off`,spellCheck:!1,disabled:m}),(0,d.jsxs)(`div`,{className:`confirm-dialog__actions`,children:[(0,d.jsx)(o,{ref:S,disabled:m,onClick:A,children:s}),(0,d.jsx)(o,{type:`submit`,variant:f===`danger`?`danger`:`primary`,disabled:!k,children:m?l:a})]})]})})}var u,d;function f(){return(f=e((()=>{u=t(),i(),a(),s(),d=n(),l.__docgenInfo={description:"执行破坏性或难以撤销的操作前请用户确认时使用（回滚、吊销 token；删除站点配合 `confirmText` 要求输入站点名）；\n不用于展示信息或承载复杂表单（改用页面内的 Callout 或表单）。\n\n基于原生 `<dialog>` 的 `showModal()`：打开时焦点进入对话框，Esc 触发 `onCancel`，关闭后焦点回到打开前的元素。\n@experimental",methods:[],displayName:`ConfirmDialog`,props:{open:{required:!0,tsType:{name:`boolean`},description:`是否打开；由调用方持有，确认或取消后由调用方关闭。`},title:{required:!0,tsType:{name:`ReactNode`},description:`对话框标题：直接写要执行的操作，例如「删除站点 docs？」。`},description:{required:!1,tsType:{name:`union`,raw:`ReactNode | undefined`,elements:[{name:`ReactNode`},{name:`undefined`}]},description:`后果说明：会发生什么、能否撤销。`},children:{required:!1,tsType:{name:`union`,raw:`ReactNode | undefined`,elements:[{name:`ReactNode`},{name:`undefined`}]},description:`说明之后的补充内容。`},confirmLabel:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`确认按钮文字，默认「确认」；建议写成动词，例如「删除站点」。`,defaultValue:{value:`messages.confirmDialog.confirm`,computed:!0}},cancelLabel:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`取消按钮文字，默认「取消」。`,defaultValue:{value:`messages.confirmDialog.cancel`,computed:!0}},pendingLabel:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`进行中时确认按钮的文字，默认「处理中…」。`,defaultValue:{value:`messages.confirmDialog.pending`,computed:!0}},tone:{required:!1,tsType:{name:`union`,raw:`'default' | 'danger' | undefined`,elements:[{name:`literal`,value:`'default'`},{name:`literal`,value:`'danger'`},{name:`undefined`}]},description:"`danger` 用于不可撤销的破坏性操作，确认按钮显示为危险色。",defaultValue:{value:`'default'`,computed:!1}},confirmText:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`要求输入的确认文本（如站点名）；提供时输入完全一致才能确认。`},pending:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`进行中：禁用两个按钮并忽略 Esc，防止重复提交。`,defaultValue:{value:`false`,computed:!1}},onConfirm:{required:!0,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:`点击确认（或在确认输入框按 Enter）且条件满足时调用。`},onCancel:{required:!0,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:`点击取消或按 Esc 时调用。`}},composes:[`Omit`]}})))()}function p(e){let[t,n]=(0,m.useState)(e.open);return(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(o,{onClick:()=>n(!0),children:`打开对话框`}),(0,h.jsx)(l,{...e,open:t,onConfirm:()=>{e.onConfirm(),n(!1)},onCancel:()=>{e.onCancel(),n(!1)}})]})}var m,h,g,_,v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{m=t(),a(),f(),h=n(),{expect:g,fn:_,userEvent:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`反馈/ConfirmDialog`,component:l,args:{open:!1,title:`回滚到上一个版本？`,description:`站点立即切换到上一个版本，搜索索引同时回到该版本。`,confirmLabel:`回滚`,onConfirm:_(),onCancel:_()},render:e=>(0,h.jsx)(p,{...e})},x={play:async({canvasElement:e,args:t})=>{let n=y(e),r=n.getByRole(`button`,{name:`打开对话框`});await v.click(r);let i=n.getByRole(`dialog`,{name:`回滚到上一个版本？`});await g(y(i).getByRole(`button`,{name:`取消`})).toHaveFocus(),await v.click(y(i).getByRole(`button`,{name:`回滚`})),await g(t.onConfirm).toHaveBeenCalledOnce(),await g(r).toHaveFocus()}},S={play:async({canvasElement:e,args:t})=>{let n=y(e),r=n.getByRole(`button`,{name:`打开对话框`});await v.click(r),await v.keyboard(`{Escape}`),await g(t.onCancel).toHaveBeenCalledOnce(),await g(n.queryByRole(`dialog`)).toBeNull(),await g(r).toHaveFocus()}},C={args:{open:!0,tone:`danger`,title:`删除站点 docs？`,description:`所有版本、产物与搜索索引都会删除，无法恢复。`,confirmLabel:`删除站点`,confirmText:`docs`},play:async({canvasElement:e,args:t})=>{let n=y(e).getByRole(`dialog`,{name:`删除站点 docs？`}),r=y(n).getByRole(`textbox`,{name:`请输入 docs 以确认`}),i=y(n).getByRole(`button`,{name:`删除站点`});await g(r).toHaveFocus(),await v.type(r,`doc`),await g(i).toBeDisabled(),await v.type(r,`s{Enter}`),await g(t.onConfirm).toHaveBeenCalledOnce()}},w={args:{open:!0,tone:`danger`,title:`吊销 token ci-deploy？`,description:`使用该 token 的发布会立即失败。`,confirmLabel:`吊销`,pending:!0},play:async({canvasElement:e})=>{let t=y(e).getByRole(`dialog`);await g(y(t).getByRole(`button`,{name:`处理中…`})).toBeDisabled(),await g(y(t).getByRole(`button`,{name:`取消`})).toBeDisabled()}},T=[`Default`,`EscapeCancels`,`TypeToConfirm`,`Pending`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: '打开对话框'
    });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole('dialog', {
      name: '回滚到上一个版本？'
    });
    await expect(within(dialog).getByRole('button', {
      name: '取消'
    })).toHaveFocus();
    await userEvent.click(within(dialog).getByRole('button', {
      name: '回滚'
    }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await expect(trigger).toHaveFocus();
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: '打开对话框'
    });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(args.onCancel).toHaveBeenCalledOnce();
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(trigger).toHaveFocus();
  }
}`,...S.parameters?.docs?.source},description:{story:`Esc 触发 onCancel，焦点回到触发按钮。`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    tone: 'danger',
    title: '删除站点 docs？',
    description: '所有版本、产物与搜索索引都会删除，无法恢复。',
    confirmLabel: '删除站点',
    confirmText: 'docs'
  },
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole('dialog', {
      name: '删除站点 docs？'
    });
    const input = within(dialog).getByRole('textbox', {
      name: '请输入 docs 以确认'
    });
    const confirm = within(dialog).getByRole('button', {
      name: '删除站点'
    });
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'doc');
    await expect(confirm).toBeDisabled();
    await userEvent.type(input, 's{Enter}');
    await expect(args.onConfirm).toHaveBeenCalledOnce();
  }
}`,...C.parameters?.docs?.source},description:{story:`删除站点：必须输入完全一致的站点名才能确认。`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    tone: 'danger',
    title: '吊销 token ci-deploy？',
    description: '使用该 token 的发布会立即失败。',
    confirmLabel: '吊销',
    pending: true
  },
  play: async ({
    canvasElement
  }) => {
    const dialog = within(canvasElement).getByRole('dialog');
    await expect(within(dialog).getByRole('button', {
      name: '处理中…'
    })).toBeDisabled();
    await expect(within(dialog).getByRole('button', {
      name: '取消'
    })).toBeDisabled();
  }
}`,...w.parameters?.docs?.source}}}})))()}E();export{x as Default,S as EscapeCancels,w as Pending,C as TypeToConfirm,T as __namedExportsOrder,b as default};