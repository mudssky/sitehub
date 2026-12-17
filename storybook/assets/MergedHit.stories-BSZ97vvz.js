import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{i as a,n as o,r as s,t as c}from"./HitGroup-CUtY2-Po.js";import{n as l,t as u}from"./SearchHit-Bv7I5zA4.js";function d(e,t,n=`page`){return(0,m.jsx)(u,{kind:n,kindLabel:r.kinds[n],title:e,href:t,markdownHref:`${t}.md`,snippet:`展示页面与标题命中。`,crumbs:[]})}function f(){let[e,t]=(0,p.useState)(!1);return(0,m.jsx)(s,{primaryHit:v,open:e,onOpenChange:t,children:y})}var p,m,h,g,_,v,y,b,x,S,C,w,T,E,D;function O(){return(O=e((()=>{p=t(),i(),o(),l(),a(),m=n(),{expect:h,userEvent:g,within:_}=__STORYBOOK_MODULE_TEST__,v=d(`主题指南`,`/docs/theme`),y=d(`颜色变量`,`/docs/theme#color`,`heading`),b={title:`搜索/MergedHit`,component:s,args:{primaryHit:v,children:y},render:e=>(0,m.jsx)(`ol`,{className:`hits`,children:(0,m.jsx)(s,{...e})}),parameters:{docs:{description:{component:`合并同一页面的主命中和额外标题命中。每个实例独立管理展开状态，展开按钮与嵌套 ol 始终位于主 SearchHit 的 li 内；站点分组使用 HitGroup。`}}}},x={play:async({canvasElement:e})=>{let t=_(e);await h(t.getByRole(`button`)).toHaveAttribute(`aria-expanded`,`false`),await h(t.getByRole(`link`,{name:`颜色变量`,hidden:!0})).not.toBeVisible()}},S={args:{defaultOpen:!0},play:async({canvasElement:e})=>{let t=_(e),n=t.getByRole(`button`);await h(t.getByRole(`link`,{name:`颜色变量`})).toBeVisible(),await g.click(n),await h(n).toHaveAttribute(`aria-expanded`,`false`),await g.click(n),await h(n).toHaveAttribute(`aria-expanded`,`true`),await h(t.getByRole(`link`,{name:`颜色变量`})).toBeVisible()}},C={args:{children:null},play:async({canvasElement:e})=>{await h(_(e).queryByRole(`button`)).not.toBeInTheDocument(),await h(e.querySelector(`.hits--nested`)).toBeNull()}},w={args:{collapsible:!1},play:async({canvasElement:e})=>{let t=_(e);await h(t.queryByRole(`button`)).not.toBeInTheDocument();let n=t.getByRole(`link`,{name:`颜色变量`});await h(n).toBeVisible(),await h(n.closest(`li`)?.parentElement?.tagName).toBe(`OL`),await h(n.closest(`li`)?.parentElement?.closest(`li`)).toContainElement(t.getByRole(`link`,{name:`主题指南`}))}},T={render:()=>(0,m.jsx)(`ol`,{className:`hits`,children:(0,m.jsx)(f,{})}),play:async({canvasElement:e})=>{let t=_(e).getByRole(`button`);await g.click(t),await h(t).toHaveAttribute(`aria-expanded`,`true`),await g.click(t),await h(t).toHaveAttribute(`aria-expanded`,`false`)}},E={render:()=>(0,m.jsxs)(c,{title:`开发文档`,count:4,children:[(0,m.jsx)(s,{primaryHit:v,children:y}),(0,m.jsx)(s,{primaryHit:d(`安装指南`,`/docs/install`),children:d(`安装步骤`,`/docs/install#steps`,`heading`)})]}),play:async({canvasElement:e})=>{let t=_(e),[n,i]=t.getAllByRole(`button`,{name:r.hitGroup.more(1)});if(!n||!i)throw Error(`both page toggles are required`);await h(n.getAttribute(`aria-controls`)).not.toBe(i.getAttribute(`aria-controls`)),await g.click(n),await h(t.getByRole(`link`,{name:`颜色变量`})).toBeVisible(),await h(t.getByRole(`link`,{name:`安装步骤`,hidden:!0})).not.toBeVisible(),await h(i).toHaveAttribute(`aria-expanded`,`false`),await g.click(i),await g.click(n),await h(t.getByRole(`link`,{name:`颜色变量`,hidden:!0})).not.toBeVisible(),await h(t.getByRole(`link`,{name:`安装步骤`})).toBeVisible(),await h(i).toHaveAttribute(`aria-expanded`,`true`),await g.click(i),await h(n).toHaveAttribute(`aria-expanded`,`false`),await h(i).toHaveAttribute(`aria-expanded`,`false`)}},D=[`Collapsed`,`Expanded`,`ZeroAdditionalHits`,`NonCollapsible`,`Controlled`,`TwoPagesInOneSite`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', {
      name: '颜色变量',
      hidden: true
    })).not.toBeVisible();
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button');
    await expect(canvas.getByRole('link', {
      name: '颜色变量'
    })).toBeVisible();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('link', {
      name: '颜色变量'
    })).toBeVisible();
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    children: null
  },
  play: async ({
    canvasElement
  }) => {
    await expect(within(canvasElement).queryByRole('button')).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('.hits--nested')).toBeNull();
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    collapsible: false
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    const heading = canvas.getByRole('link', {
      name: '颜色变量'
    });
    await expect(heading).toBeVisible();
    await expect(heading.closest('li')?.parentElement?.tagName).toBe('OL');
    await expect(heading.closest('li')?.parentElement?.closest('li')).toContainElement(canvas.getByRole('link', {
      name: '主题指南'
    }));
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => <ol className="hits">
      <ControlledHit />
    </ol>,
  play: async ({
    canvasElement
  }) => {
    const toggle = within(canvasElement).getByRole('button');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: () => <HitGroup title="开发文档" count={4}>
      <MergedHit primaryHit={primaryHit}>{children}</MergedHit>
      <MergedHit primaryHit={hit('安装指南', '/docs/install')}>
        {hit('安装步骤', '/docs/install#steps', 'heading')}
      </MergedHit>
    </HitGroup>,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const [first, second] = canvas.getAllByRole('button', {
      name: messages.hitGroup.more(1)
    });
    if (!first || !second) throw new Error('both page toggles are required');
    await expect(first.getAttribute('aria-controls')).not.toBe(second.getAttribute('aria-controls'));
    await userEvent.click(first);
    await expect(canvas.getByRole('link', {
      name: '颜色变量'
    })).toBeVisible();
    await expect(canvas.getByRole('link', {
      name: '安装步骤',
      hidden: true
    })).not.toBeVisible();
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(second);
    await userEvent.click(first);
    await expect(canvas.getByRole('link', {
      name: '颜色变量',
      hidden: true
    })).not.toBeVisible();
    await expect(canvas.getByRole('link', {
      name: '安装步骤'
    })).toBeVisible();
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(second);
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
  }
}`,...E.parameters?.docs?.source}}}})))()}O();export{x as Collapsed,T as Controlled,S as Expanded,w as NonCollapsible,E as TwoPagesInOneSite,C as ZeroAdditionalHits,D as __namedExportsOrder,b as default};