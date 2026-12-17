<!-- source: sitehub release  -->

# Breadcrumbs

展示位置层级与祖先链接时使用；不用于流程进度（改用步骤列表）。

## Import

```tsx
import { Breadcrumbs } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| as | 'nav' \| 'ol' \| undefined | false | 'nav' | Omit the navigation landmark inside result lists. |
| items | unknown | true |  | Ordered ancestor locations. |
| label | string | true |  | Accessible breadcrumb name. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-breadcrumbs--default)

```tsx
const Default = () => <Breadcrumbs
    label="当前位置"
    items={[
      { label: '门户', href: '/' },
      { label: '文档', current: true },
    ]} />;
```

- [Inline List](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-breadcrumbs--inline-list)

```tsx
const InlineList = () => <Breadcrumbs
    label="当前位置"
    items={[
      { label: '门户', href: '/' },
      { label: '文档', current: true },
    ]}
    as="ol" />;
```
