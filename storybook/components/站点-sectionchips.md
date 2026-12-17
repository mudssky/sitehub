<!-- source: sitehub release  -->

# SectionChips

链接到站点已发布分区时使用；不用于门户位置层级（改用 Breadcrumbs）。

## Import

```tsx
import { SectionChips } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| site | SiteSummary | true |  | Site with projected external section addresses. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-sectionchips--default)

```tsx
const Default = () => <SectionChips
    site={{
      name: 'docs',
      title: '项目文档',
      description: '浏览文档与接口',
      tags: ['工具'],
      href: '/sites/docs',
      url: 'https://docs.example.com',
      sections: [
        {
          path: 'guide',
          title: '指南',
          type: 'starlight',
          href: 'https://docs.example.com/guide/',
        },
      ],
      release: {
        id: 'abcdef123456',
        revision: 'a1b2c3d',
        dirty: false,
        createdAt: new Date().toISOString(),
      },
      indexState: 'indexed',
    }} />;
```
