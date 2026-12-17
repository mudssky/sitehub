<!-- source: sitehub release  -->

# HitGroup

展示同一站点的搜索命中时使用；页面内合并用 MergedHit，不用于获取或排序结果。

## Import

```tsx
import { HitGroup, MergedHit, SearchHit, UiLink, UiProvider } from '@sitehub/ui';
import { UiLink } from '../../provider/UiLink';
import { MergedHit } from '../MergedHit/MergedHit';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| actions | ReactNode | false |  | 调用方提供的分组操作。 |
| children | ReactNode | true |  | 直接输出 li 的 SearchHit 或 MergedHit。 |
| code | string | false |  | 站点标识。 |
| count | number | true |  | 分组内的总命中数。 |
| headingLevel | 2 \| 3 \| 4 \| 5 \| 6 | false | 2 | 标题层级，按所在页面的大纲设置。 |
| title | string | true |  | 站点分组标题。 |
| titleHref | string | false |  | 标题的站内目标地址。 |

## Stories

- [By Page Collapsed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-hitgroup--by-page-collapsed)

```tsx
const ByPageCollapsed = () => <HitGroup
    title="Lifeops 开发文档"
    titleHref="/sites/lifeops-dev"
    code="lifeops-dev"
    count={3}><MergedHit primaryHit={page}>{headings}</MergedHit></HitGroup>;
```

- [By Page Expanded](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-hitgroup--by-page-expanded)

```tsx
const ByPageExpanded = () => <HitGroup
    title="Lifeops 开发文档"
    titleHref="/sites/lifeops-dev"
    code="lifeops-dev"
    count={3}>(<MergedHit primaryHit={page} defaultOpen>
      {headings}
    </MergedHit>)</HitGroup>;
```

- [By Site](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-hitgroup--by-site)

```tsx
const BySite = () => <HitGroup
    title="Lifeops 开发文档"
    titleHref="/sites/lifeops-dev"
    code="lifeops-dev"
    count={3}
    actions={<UiLink href="/sites/lifeops-dev">查看站点</UiLink>}>{[page, ...headings]}</HitGroup>;
```

- [Controlled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-hitgroup--controlled)

```tsx
const Controlled = () => <ControlledGroup />;
```

- [Site And Page With Content Policy](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-hitgroup--site-and-page-with-content-policy)

```tsx
const SiteAndPageWithContentPolicy = () => <HitGroup
    title="Lifeops 开发文档"
    titleHref="/sites/lifeops-dev"
    code="lifeops-dev"
    count={3}
    headingLevel={3}>(<MergedHit primaryHit={page} defaultOpen>
      {headings}
    </MergedHit>)</HitGroup>;
```
