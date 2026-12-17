import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./react-Q1GcV6wX.js";import{t as n}from"./jsx-runtime-DeHZSEgm.js";import{a as r,i,o as a}from"./iframe-DhEXAGrP.js";import{n as o,t as s}from"./messages-Dfh3c-nA.js";import{t as c}from"./UiLink-D83o3Rha.js";import{i as l,n as u,r as d,t as f}from"./HitGroup-CUtY2-Po.js";import{n as p,t as m}from"./SearchHit-Bv7I5zA4.js";function h(){let[e,t]=(0,g.useState)(!1);return(0,_.jsx)(f,{title:`主题与 token`,count:3,children:(0,_.jsx)(d,{primaryHit:x,open:e,onOpenChange:t,children:S})})}var g,_,v,y,b,x,S,C,w,T,E,D,O,k;function A(){return(A=e((()=>{g=t(),s(),c(),a(),l(),p(),u(),_=n(),{expect:v,userEvent:y,within:b}=__STORYBOOK_MODULE_TEST__,x=(0,_.jsx)(m,{kind:`page`,title:`主题与 token`,href:`/docs/theme`,markdownHref:`/docs/theme.md`,snippet:`使用语义 token 配置主题。`,crumbs:[`指南`],kindLabel:`页面`},`page`),S=[(0,_.jsx)(m,{kind:`heading`,title:`颜色 token`,href:`/docs/theme#color`,markdownHref:`/docs/theme.md`,snippet:`颜色 token 随主题变化。`,crumbs:[`指南`,`主题与 token`],kindLabel:`标题`},`color`),(0,_.jsx)(m,{kind:`heading`,title:`尺寸 token`,href:`/docs/theme#size`,markdownHref:`/docs/theme.md`,snippet:`统一控件尺寸。`,crumbs:[`指南`,`主题与 token`],kindLabel:`标题`},`size`)],C={title:`搜索/HitGroup`,component:f,args:{title:`Lifeops 开发文档`,titleHref:`/sites/lifeops-dev`,code:`lifeops-dev`,count:3,children:[x,...S]},parameters:{docs:{description:{component:`HitGroup 仅展示站点标题和命中列表；headingLevel 按页面大纲设置。每页用独立 MergedHit 管理展开，按钮与额外命中列表位于主 SearchHit 的 li 内。`}}}},w={args:{actions:(0,_.jsx)(i,{href:`/sites/lifeops-dev`,children:`查看站点`})},play:async({canvasElement:e})=>{let t=b(e);await v(t.getByRole(`heading`,{name:`Lifeops 开发文档`})).toBeVisible(),await v(t.getByRole(`link`,{name:`查看站点`})).toHaveAttribute(`href`,`/sites/lifeops-dev`),await v(t.getByRole(`link`,{name:`颜色 token`})).toBeVisible(),await v(t.queryByRole(`button`)).not.toBeInTheDocument();for(let t of e.querySelectorAll(`li.hit`))await v(t.parentElement?.tagName).toBe(`OL`)}},T={args:{children:(0,_.jsx)(d,{primaryHit:x,children:S})},play:async({canvasElement:e})=>{let t=b(e),n=t.getByRole(`button`,{name:o.hitGroup.more(2)});await v(n).toHaveAttribute(`aria-expanded`,`false`),await v(t.getByRole(`link`,{name:`颜色 token`,hidden:!0})).not.toBeVisible(),await v(n.closest(`li.hit`)?.querySelector(`ol.hits--nested`)).not.toBeNull()}},E={args:{children:(0,_.jsx)(d,{primaryHit:x,defaultOpen:!0,children:S})},play:async({canvasElement:e})=>{let t=b(e),n=t.getByRole(`button`,{name:o.hitGroup.more(2)});await v(t.getByRole(`link`,{name:`颜色 token`})).toBeVisible(),n.focus(),await y.keyboard(`{Enter}`),await v(n).toHaveAttribute(`aria-expanded`,`false`),await v(t.getByRole(`link`,{name:`颜色 token`,hidden:!0})).not.toBeVisible(),await v(e.querySelector(`.hit__title`)).toBeVisible(),await y.click(n),await v(n).toHaveAttribute(`aria-expanded`,`true`),await v(t.getByRole(`link`,{name:`颜色 token`})).toBeVisible()}},D={render:()=>(0,_.jsx)(h,{}),play:async({canvasElement:e})=>{let t=b(e).getByRole(`button`,{name:o.hitGroup.more(2)});await y.click(t),await v(t).toHaveAttribute(`aria-expanded`,`true`),await y.click(t),await v(t).toHaveAttribute(`aria-expanded`,`false`)}},O={args:{headingLevel:3,children:(0,_.jsx)(d,{primaryHit:x,defaultOpen:!0,children:S})},decorators:[e=>(0,_.jsx)(r,{contentLinkTarget:`new-tab`,children:(0,_.jsx)(e,{})})],play:async({canvasElement:e})=>{let t=b(e);await v(t.getByRole(`heading`,{level:3,name:`Lifeops 开发文档`})).toBeVisible(),await v(t.getByRole(`link`,{name:`Lifeops 开发文档`})).not.toHaveAttribute(`target`);for(let e of[`主题与 token`,`颜色 token`,`尺寸 token`])await v(t.getByRole(`link`,{name:e})).toHaveAttribute(`target`,`_blank`);await v(t.getByRole(`button`).closest(`li.hit`)).toContainElement(t.getByRole(`link`,{name:`颜色 token`}))}},k=[`BySite`,`ByPageCollapsed`,`ByPageExpanded`,`Controlled`,`SiteAndPageWithContentPolicy`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    actions: <UiLink href="/sites/lifeops-dev">查看站点</UiLink>
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', {
      name: 'Lifeops 开发文档'
    })).toBeVisible();
    await expect(canvas.getByRole('link', {
      name: '查看站点'
    })).toHaveAttribute('href', '/sites/lifeops-dev');
    await expect(canvas.getByRole('link', {
      name: '颜色 token'
    })).toBeVisible();
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    for (const hit of canvasElement.querySelectorAll('li.hit')) {
      await expect(hit.parentElement?.tagName).toBe('OL');
    }
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    children: <MergedHit primaryHit={page}>{headings}</MergedHit>
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', {
      name: messages.hitGroup.more(2)
    });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', {
      name: '颜色 token',
      hidden: true
    })).not.toBeVisible();
    await expect(toggle.closest('li.hit')?.querySelector('ol.hits--nested')).not.toBeNull();
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: {
    children: <MergedHit primaryHit={page} defaultOpen>
        {headings}
      </MergedHit>
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', {
      name: messages.hitGroup.more(2)
    });
    await expect(canvas.getByRole('link', {
      name: '颜色 token'
    })).toBeVisible();
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByRole('link', {
      name: '颜色 token',
      hidden: true
    })).not.toBeVisible();
    await expect(canvasElement.querySelector('.hit__title')).toBeVisible();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('link', {
      name: '颜色 token'
    })).toBeVisible();
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: () => <ControlledGroup />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', {
      name: messages.hitGroup.more(2)
    });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    headingLevel: 3,
    children: <MergedHit primaryHit={page} defaultOpen>
        {headings}
      </MergedHit>
  },
  decorators: [Story => <UiProvider contentLinkTarget="new-tab">
        <Story />
      </UiProvider>],
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', {
      level: 3,
      name: 'Lifeops 开发文档'
    })).toBeVisible();
    await expect(canvas.getByRole('link', {
      name: 'Lifeops 开发文档'
    })).not.toHaveAttribute('target');
    for (const title of ['主题与 token', '颜色 token', '尺寸 token']) {
      await expect(canvas.getByRole('link', {
        name: title
      })).toHaveAttribute('target', '_blank');
    }
    await expect(canvas.getByRole('button').closest('li.hit')).toContainElement(canvas.getByRole('link', {
      name: '颜色 token'
    }));
  }
}`,...O.parameters?.docs?.source}}}})))()}A();export{T as ByPageCollapsed,E as ByPageExpanded,w as BySite,D as Controlled,O as SiteAndPageWithContentPolicy,k as __namedExportsOrder,C as default};