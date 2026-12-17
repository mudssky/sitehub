import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./useControllableState-VRHs23s2.js";function i({legend:e,name:t,options:r,value:i,defaultValue:o=[],onValueChange:s,className:c,...l}){let[u,d]=n({value:i,defaultValue:o,onChange:s});return(0,a.jsxs)(`fieldset`,{...l,className:[`facet-group`,c].filter(Boolean).join(` `),children:[(0,a.jsx)(`legend`,{children:e}),r.map(e=>(0,a.jsxs)(`label`,{className:`facet`,"data-zero":e.count===0,children:[(0,a.jsx)(`input`,{type:`checkbox`,name:t,value:e.value,checked:u.includes(e.value),onChange:t=>d(t.target.checked?[...u,e.value]:u.filter(t=>t!==e.value))}),e.icon,(0,a.jsx)(`span`,{className:`facet__label`,children:e.label}),e.count===void 0?null:(0,a.jsx)(`span`,{className:`facet__count`,children:e.count})]},e.value))]})}var a;function o(){return(o=e((()=>{r(),a=t(),i.__docgenInfo={description:`搜索侧栏需要多选分面时使用；不用于单选展示切换（改用 SegmentedControl）。
@experimental`,methods:[],displayName:`FacetGroup`,props:{legend:{required:!0,tsType:{name:`string`},description:`分面组标题。`},name:{required:!0,tsType:{name:`string`},description:`原生复选框名称。`},options:{required:!0,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  /** Stable submitted value. */
  value: string
  /** Visible checkbox label. */
  label: string
  /** Matching result count; zero remains selectable. */
  count?: number
  /** Decorative category glyph. */
  icon?: ReactNode
}`,signature:{properties:[{key:`value`,value:{name:`string`,required:!0},description:`Stable submitted value.`},{key:`label`,value:{name:`string`,required:!0},description:`Visible checkbox label.`},{key:`count`,value:{name:`number`,required:!1},description:`Matching result count; zero remains selectable.`},{key:`icon`,value:{name:`ReactNode`,required:!1},description:`Decorative category glyph.`}]}}],raw:`{
  /** Stable submitted value. */
  value: string
  /** Visible checkbox label. */
  label: string
  /** Matching result count; zero remains selectable. */
  count?: number
  /** Decorative category glyph. */
  icon?: ReactNode
}[]`},description:`选项及可选计数、图标。`},value:{required:!1,tsType:{name:`Array`,elements:[{name:`string`}],raw:`string[]`},description:`受控选中值。`},defaultValue:{required:!1,tsType:{name:`Array`,elements:[{name:`string`}],raw:`string[]`},description:`非受控初值。`,defaultValue:{value:`[]`,computed:!1}},onValueChange:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(value: string[]) => void`,signature:{arguments:[{type:{name:`Array`,elements:[{name:`string`}],raw:`string[]`},name:`value`}],return:{name:`void`}}},description:`用户更新选中值。`}},composes:[`Omit`]}})))()}var s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{o(),{expect:s,userEvent:c,within:l}=__STORYBOOK_MODULE_TEST__,u={title:`搜索/FacetGroup`,component:i,args:{legend:`站点`,name:`site`,options:[{value:`docs`,label:`文档`,count:12},{value:`api`,label:`接口`,count:0}]}},d={},f={args:{defaultValue:[`docs`]}},p={play:async({canvasElement:e})=>{let t=l(e);await c.click(t.getByRole(`checkbox`,{name:/文档/})),await s(t.getByRole(`checkbox`,{name:/文档/})).toBeChecked()}},m=[`Default`,`Selected`,`Toggle`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: ['docs']
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', {
      name: /文档/
    }));
    await expect(canvas.getByRole('checkbox', {
      name: /文档/
    })).toBeChecked();
  }
}`,...p.parameters?.docs?.source}}}})))()}h();export{d as Default,f as Selected,p as Toggle,m as __namedExportsOrder,u as default};