import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{n as a,t as o}from"./useControllableState-VRHs23s2.js";import{n as s,t as c}from"./Icon-CwBtfD3Q.js";function l({id:e,label:t,options:n,activeIndex:i,onActiveIndexChange:o,onSelect:s,selectedValues:l,focusable:f=!1,autoFocus:p=!1,icon:m,emptyMessage:h=r.queryInput.noOptions,presentation:g}){let[_,v]=a({value:i,defaultValue:0,onChange:o}),y=(0,u.useRef)(null),b=Math.max(0,Math.min(_,n.length-1));(0,u.useEffect)(()=>{f&&p&&y.current?.querySelector(`button`)?.focus()},[p,f]),(0,u.useLayoutEffect)(()=>{let e=y.current,t=e?.children.item(b)?.firstElementChild;if(!e||!t||n.length===0)return;let r=e.getBoundingClientRect(),i=t.getBoundingClientRect();i.top<r.top?e.scrollTop+=i.top-r.top:i.bottom>r.bottom&&(e.scrollTop+=i.bottom-r.bottom)},[b,n]);function x(e){v(e),y.current?.querySelectorAll(`button`).item(e)?.focus()}return(0,d.jsxs)(`div`,{ref:y,id:e,className:`qmenu__list`,role:`listbox`,"aria-label":t,"aria-multiselectable":l!==void 0||void 0,children:[n.length===0&&(0,d.jsx)(`div`,{role:`option`,tabIndex:-1,"aria-disabled":`true`,"aria-selected":`false`,className:`qmenu__group`,children:h}),n.map((t,r)=>{let i=l?.includes(t.value)??r===b,a=g?.[t.value],o=a?.icon??m;return(0,d.jsx)(`div`,{role:`presentation`,children:(0,d.jsxs)(`button`,{id:`${e}-option-${r}`,type:`button`,role:`option`,className:`qmenu__item ${g?`qmenu__item--command`:`qmenu__item--value`}`,"aria-selected":i,tabIndex:f&&r===b?0:-1,onMouseDown:e=>{f||e.preventDefault()},onMouseMove:()=>v(r),onClick:()=>s(t),onKeyDown:e=>{if(!f||n.length===0)return;let t;if(e.key===`ArrowDown`)t=(r+1)%n.length;else if(e.key===`ArrowUp`)t=(r-1+n.length)%n.length;else if(e.key===`Home`)t=0;else if(e.key===`End`)t=n.length-1;else return;e.preventDefault(),e.stopPropagation(),x(t)},children:[l?.includes(t.value)?(0,d.jsx)(c,{name:`check`}):o?(0,d.jsx)(c,{name:o}):(0,d.jsx)(`span`,{"aria-hidden":`true`}),(0,d.jsxs)(`span`,{className:`qmenu__name`,children:[(0,d.jsx)(`span`,{className:`qmenu__label`,children:t.label}),a?.description&&(0,d.jsx)(`span`,{className:`qmenu__desc`,children:a.description})]}),(0,d.jsx)(`span`,{className:`qmenu__desc`,children:a?.hint??t.hint})]})},t.value)})]})}var u,d;function f(){return(f=e((()=>{o(),u=t(),s(),i(),d=n(),l.__docgenInfo={description:`在补全菜单共享候选列表时使用；不用于独立命令面板（改用对话框）。`,methods:[],displayName:`OptionList`,props:{id:{required:!0,tsType:{name:`string`},description:`与宿主关联的列表标识。`},label:{required:!0,tsType:{name:`string`},description:`列表的无障碍名称。`},options:{required:!0,tsType:{name:`unknown`},description:`候选值。`},activeIndex:{required:!1,tsType:{name:`union`,raw:`number | undefined`,elements:[{name:`number`},{name:`undefined`}]},description:`受控高亮索引。`},onActiveIndexChange:{required:!1,tsType:{name:`union`,raw:`((index: number) => void) | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`高亮变化通知。`},onSelect:{required:!0,tsType:{name:`signature`,type:`function`,raw:`(option: QueryOption) => void`,signature:{arguments:[{type:{name:`QueryOption`},name:`option`}],return:{name:`void`}}},description:`候选选择通知。`},selectedValues:{required:!1,tsType:{name:`union`,raw:`readonly string[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`多选模式的已选值；省略时显示单项高亮。`},focusable:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`是否由列表自身处理焦点和方向键。`,defaultValue:{value:`false`,computed:!1}},autoFocus:{required:!1,tsType:{name:`union`,raw:`boolean | undefined`,elements:[{name:`boolean`},{name:`undefined`}]},description:`挂载时是否聚焦首项。`,defaultValue:{value:`false`,computed:!1}},icon:{required:!1,tsType:{name:`union`,raw:`IconName | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:`候选通用装饰图标。`},emptyMessage:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`列表语义范围内的无候选提示。`,defaultValue:{value:`messages.queryInput.noOptions`,computed:!0}},presentation:{required:!1,tsType:{name:`union`,raw:`| Readonly<
    Record<
      string,
      {
        icon?: IconName | undefined
        description?: string | undefined
        hint?: string | undefined
      }
    >
  >
| undefined`,elements:[{name:`Readonly`,elements:[{name:`Record`,elements:[{name:`string`},{name:`signature`,type:`object`,raw:`{
  icon?: IconName | undefined
  description?: string | undefined
  hint?: string | undefined
}`,signature:{properties:[{key:`icon`,value:{name:`union`,raw:`IconName | undefined`,elements:[{name:`unknown`},{name:`undefined`}],required:!1}},{key:`description`,value:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}],required:!1}},{key:`hint`,value:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}],required:!1}}]}}],raw:`Record<
  string,
  {
    icon?: IconName | undefined
    description?: string | undefined
    hint?: string | undefined
  }
>`}],raw:`Readonly<
  Record<
    string,
    {
      icon?: IconName | undefined
      description?: string | undefined
      hint?: string | undefined
    }
  >
>`},{name:`undefined`}]},description:`命令模式的图标、名称旁说明及右侧语法提示。`}}}})))()}export{f as n,l as t};