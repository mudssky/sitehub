import{n as e}from"./rolldown-runtime-DkW27tQK.js";import{t}from"./jsx-runtime-DeHZSEgm.js";import{i as n}from"./iframe-DhEXAGrP.js";import{n as r,t as i}from"./messages-Dfh3c-nA.js";import{t as a}from"./UiLink-D83o3Rha.js";import{n as o,t as s}from"./Callout-D7cZDBZF.js";import{n as c,t as l}from"./IndexStatus-Bhtfbtxd.js";import{n as u,t as d}from"./RelativeTime-qOdFRAZ2.js";import{n as f,t as p}from"./RevisionLabel-C-8ok2cG.js";function m({items:e,showSite:t=!1,framed:r=!1,className:i,...a}){return(0,h.jsx)(`ol`,{...a,className:[t?`feed`:`history`,r&&`panel`,i].filter(Boolean).join(` `),children:e.map(e=>(0,h.jsxs)(`li`,{...t?{"data-status":e.indexState===`failed`?`failed`:void 0}:{"data-status":e.indexState,"data-current":e.current},children:[(0,h.jsxs)(`div`,{className:t?`feed__top`:`history__top`,children:[t&&e.site?(0,h.jsx)(n,{className:`feed__site`,href:e.site.href,children:e.site.name}):null,(0,h.jsx)(p,{revision:e.revision,releaseId:e.id,dirty:!t&&e.dirty}),t?(0,h.jsx)(d,{iso:e.createdAt}):(0,h.jsxs)(h.Fragment,{children:[e.current?(0,h.jsx)(`span`,{className:`flag flag--current`,children:g.current}):null,e.pruned?(0,h.jsx)(`span`,{className:`flag flag--outline`,children:g.pruned}):null,e.indexState?(0,h.jsx)(l,{status:e.indexState}):null]})]}),t?(0,h.jsxs)(`span`,{className:`feed__msg`,children:[e.message||g.noMessage,e.indexState&&e.indexState!==`indexed`?(0,h.jsxs)(h.Fragment,{children:[g.indexSeparator,(0,h.jsx)(l,{status:e.indexState,variant:`inline`})]}):null]}):(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(d,{iso:e.createdAt}),e.message?(0,h.jsx)(`p`,{className:`history__msg`,children:e.message}):null,e.metadata?(0,h.jsx)(`p`,{className:`history__meta`,children:e.metadata}):null,e.failedNote?(0,h.jsx)(s,{children:e.failedNote}):null]})]},e.id))})}var h,g;function _(){return(_=e((()=>{i(),h=t(),a(),o(),c(),u(),f(),g=r.state,m.__docgenInfo={description:`展示连续发布记录时使用；不用于当前版本事实（改用 Facts）。
@experimental`,methods:[],displayName:`ReleaseTimeline`,props:{items:{required:!0,tsType:{name:`Array`,elements:[{name:`ReleaseTimelineItem`}],raw:`ReleaseTimelineItem[]`},description:`按时间顺序排列的版本。`},showSite:{required:!1,tsType:{name:`boolean`},description:`使用侧栏动态样式。`,defaultValue:{value:`false`,computed:!1}},framed:{required:!1,tsType:{name:`boolean`},description:`使用详情面板外框。`,defaultValue:{value:`false`,computed:!1}}},composes:[`ComponentPropsWithRef`]}})))()}var v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{_(),{expect:v,within:y}=__STORYBOOK_MODULE_TEST__,b={title:`数据展示/ReleaseTimeline`,component:m,args:{items:[{id:`release-12345678`,revision:`abc12345`,dirty:!1,createdAt:`2026-10-17T08:00:00Z`,indexState:`indexed`,message:`更新文档`,current:!0}]}},x={},S={args:{showSite:!0,items:[{id:`release-12345678`,dirty:!0,createdAt:`2026-10-17T08:00:00Z`,site:{name:`docs`,title:`文档`,href:`/sites/docs`},indexState:`failed`,message:`更新文档`}]},play:async({canvasElement:e})=>{let t=y(e);await v(t.queryByText(`dirty`)).not.toBeInTheDocument(),await v(e.querySelector(`.status`)).toBeNull(),await v(t.getByText(`release-`)).toBeInTheDocument()}},C={args:{framed:!0,items:[{id:`release-12345678`,dirty:!0,createdAt:`2026-10-17T08:00:00Z`,indexState:`failed`,failedNote:`索引处理失败`,pruned:!0}]}},w={args:{items:[{id:`release-indexing`,dirty:!1,createdAt:`2026-10-17T08:00:00Z`,indexState:`indexing`}]}},T=[`Default`,`Feed`,`Failed`,`Indexing`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    showSite: true,
    items: [{
      id: 'release-12345678',
      dirty: true,
      createdAt: '2026-10-17T08:00:00Z',
      site: {
        name: 'docs',
        title: '文档',
        href: '/sites/docs'
      },
      indexState: 'failed',
      message: '更新文档'
    }]
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText('dirty')).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('.status')).toBeNull();
    await expect(canvas.getByText('release-')).toBeInTheDocument();
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    framed: true,
    items: [{
      id: 'release-12345678',
      dirty: true,
      createdAt: '2026-10-17T08:00:00Z',
      indexState: 'failed',
      failedNote: '索引处理失败',
      pruned: true
    }]
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    items: [{
      id: 'release-indexing',
      dirty: false,
      createdAt: '2026-10-17T08:00:00Z',
      indexState: 'indexing'
    }]
  }
}`,...w.parameters?.docs?.source}}}})))()}E();export{x as Default,C as Failed,S as Feed,w as Indexing,T as __namedExportsOrder,b as default};