<!-- source: sitehub release  -->

# SiteRow

展示单个站点及当前发布状态时使用；不用于集合分组（改用 SiteDirectory）。

## Import

```tsx
import { SiteRow } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| site | SiteSummary | true |  | Presentation-ready site summary. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-siterow--default)

```tsx
const Default = () => <SiteRow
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

- [Index Failed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-siterow--index-failed)

```tsx
const IndexFailed = () => <SiteRow
    site={{
      ...{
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
      },
      indexState: 'failed',
      indexError: '无法读取分区',
    }} />;
```

- [Unpublished](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-siterow--unpublished)

```tsx
const Unpublished = () => <SiteRow
    site={{
      ...{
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
      },
      release: undefined,
      indexState: undefined,
    }} />;
```
