<!-- source: sitehub release  -->

# SiteDirectory

平铺或按标签组织站点时使用；不用于搜索结果（改用 SearchHit）。

## Import

```tsx
import { SiteDirectory } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| siteDomain | string \| undefined | true |  | Domain suffix shown in column headings. |
| sites | unknown | true |  | Presentation-ready sites. |
| tag | string \| undefined | true |  | Active tag filter. |
| tags | unknown | true |  | Ordered available tags. |
| view | 'list' \| 'tags' | true |  | Flat or tag-grouped layout. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-sitedirectory--default)

```tsx
const Default = () => <SiteDirectory
    sites={[
      {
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
    ]}
    tag={undefined}
    tags={['工具']}
    view="list"
    siteDomain="example.com" />;
```

- [Empty](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-sitedirectory--empty)

```tsx
const Empty = () => <SiteDirectory
    sites={[]}
    tag={undefined}
    tags={['工具']}
    view="list"
    siteDomain="example.com" />;
```

- [Grouped](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-sitedirectory--grouped)

```tsx
const Grouped = () => <SiteDirectory
    sites={[
      {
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
    ]}
    tag={undefined}
    tags={['工具']}
    view="tags"
    siteDomain="example.com" />;
```
