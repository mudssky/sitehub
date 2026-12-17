import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{n,t as r}from"./messages-Dfh3c-nA.js";import{n as i,t as a}from"./Icon-CwBtfD3Q.js";import{n as o,t as s}from"./Button-tPYZE2vA.js";import{n as c,t as l}from"./TextField-jnn_Ej5S.js";function u({children:e,errors:t,errorTitle:r=n.form.errorTitle,className:i,...o}){return(0,p.jsxs)(`form`,{...o,className:[`form-layout`,i].filter(Boolean).join(` `),children:[t&&t.length>0?(0,p.jsxs)(`div`,{className:`callout callout--danger form-layout__errors`,role:`alert`,children:[(0,p.jsx)(a,{name:`alert`}),(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`strong`,{children:r}),(0,p.jsx)(`ul`,{children:[...new Set(t)].map(e=>(0,p.jsx)(`li`,{children:e},e))})]})]}):null,e]})}function d({title:e,description:t,children:n,className:r,...i}){return(0,p.jsxs)(`fieldset`,{...i,className:[`form-section`,r].filter(Boolean).join(` `),children:[(0,p.jsx)(`legend`,{className:`form-section__title`,children:e}),t?(0,p.jsx)(`p`,{className:`form-section__description`,children:t}):null,n]})}function f({children:e,align:t=`end`,className:n,...r}){return(0,p.jsx)(`div`,{...r,className:[`form-actions`,t===`start`&&`form-actions--start`,n].filter(Boolean).join(` `),children:e})}var p;function m(){return(m=e((()=>{r(),i(),p=t(),u.__docgenInfo={description:"控制台里编辑元数据、新建 token 这类纵向表单的外框：统一字段间距、顶部错误摘要与底部操作行；\n不用于搜索（改用 SearchForm），也不用于只有一个按钮的确认（改用 ConfirmDialog）。\n原生 form 属性与 `ref` 透传给 `<form>`，提交与校验由调用方处理。\n@experimental",methods:[],displayName:`FormLayout`,props:{children:{required:!0,tsType:{name:`ReactNode`},description:`表单内容：TextField、FormSection 与最后的 FormActions。`},errors:{required:!1,tsType:{name:`union`,raw:`readonly string[] | undefined`,elements:[{name:`unknown`},{name:`undefined`}]},description:'整体错误（提交失败、服务端拒绝等）；非空时在表单顶部以 `role="alert"` 列出。'},errorTitle:{required:!1,tsType:{name:`union`,raw:`string | undefined`,elements:[{name:`string`},{name:`undefined`}]},description:`错误摘要的标题，默认「请先修正以下问题：」。`,defaultValue:{value:`messages.form.errorTitle`,computed:!0}}},composes:[`ComponentPropsWithRef`]},d.__docgenInfo={description:"把相关字段编成一组（`fieldset` + `legend`），例如「基本信息」「产物声明」。\n@experimental",methods:[],displayName:`FormSection`,props:{title:{required:!0,tsType:{name:`ReactNode`},description:"字段组标题，渲染为 `<legend>`。"},description:{required:!1,tsType:{name:`union`,raw:`ReactNode | undefined`,elements:[{name:`ReactNode`},{name:`undefined`}]},description:`标题下方的说明。`},children:{required:!0,tsType:{name:`ReactNode`},description:`组内字段。`}},composes:[`Omit`]},f.__docgenInfo={description:`表单底部的操作按钮行（取消、保存）。
@experimental`,methods:[],displayName:`FormActions`,props:{children:{required:!0,tsType:{name:`ReactNode`},description:`操作按钮；主操作放最后。`},align:{required:!1,tsType:{name:`union`,raw:`'start' | 'end' | undefined`,elements:[{name:`literal`,value:`'start'`},{name:`literal`,value:`'end'`},{name:`undefined`}]},description:`按钮对齐方式，默认靠右。`,defaultValue:{value:`'end'`,computed:!1}}},composes:[`ComponentPropsWithRef`]}})))()}var h,g,_,v,y,b,x,S,C,w;function T(){return(T=e((()=>{o(),c(),m(),h=t(),{expect:g,fn:_,userEvent:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`表单/FormLayout`,component:u,args:{"aria-label":`站点元数据`,onSubmit:_(e=>e.preventDefault()),children:null},render:e=>(0,h.jsxs)(u,{...e,children:[(0,h.jsxs)(d,{title:`基本信息`,description:`显示在门户站点列表里。`,children:[(0,h.jsx)(l,{label:`站点标题`,name:`title`,defaultValue:`开发文档`}),(0,h.jsx)(l,{label:`站点描述`,name:`description`,multiline:!0,defaultValue:`lifeops 的讲解、组件目录与 API 文档。`})]}),(0,h.jsx)(d,{title:`产物声明`,description:`来自 sitehub.yaml，只读。`,children:(0,h.jsx)(l,{label:`分区`,name:`sections`,readOnly:!0,defaultValue:`/, /storybook/, /api-docs/`})}),(0,h.jsxs)(f,{children:[(0,h.jsx)(s,{children:`取消`}),(0,h.jsx)(s,{type:`submit`,variant:`primary`,children:`保存`})]})]})},x={play:async({canvasElement:e,args:t})=>{let n=y(e);await g(n.getByRole(`group`,{name:`基本信息`})).toBeVisible(),await v.click(n.getByRole(`button`,{name:`保存`})),await g(t.onSubmit).toHaveBeenCalledOnce()}},S={args:{errors:[`保存失败：当前 token 没有 manage 权限。`]},play:async({canvasElement:e})=>{let t=y(e);await g(t.getByRole(`alert`)).toHaveTextContent(`没有 manage 权限`)}},C={render:e=>(0,h.jsxs)(u,{...e,children:[(0,h.jsx)(l,{label:`Token 名称`,name:`name`,required:!0}),(0,h.jsx)(f,{align:`start`,children:(0,h.jsx)(s,{type:`submit`,variant:`primary`,children:`新建 token`})})]})},w=[`Default`,`WithErrors`,`ActionsAtStart`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', {
      name: '基本信息'
    })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', {
      name: '保存'
    }));
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    errors: ['保存失败：当前 token 没有 manage 权限。']
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent('没有 manage 权限');
  }
}`,...S.parameters?.docs?.source},description:{story:`提交失败时在顶部列出整体错误，读屏立即播报。`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  render: args => <FormLayout {...args}>
      <TextField label="Token 名称" name="name" required />
      <FormActions align="start">
        <Button type="submit" variant="primary">
          新建 token
        </Button>
      </FormActions>
    </FormLayout>
}`,...C.parameters?.docs?.source}}}})))()}T();export{C as ActionsAtStart,x as Default,S as WithErrors,w as __namedExportsOrder,b as default};