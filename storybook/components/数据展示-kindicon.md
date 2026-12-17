<!-- source: sitehub release  -->

# KindIcon

为命中类型补充装饰图标时使用；不用于独立表达类型（改用相邻文字标签）。

## Import

```tsx
import { KindIcon } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| kind | string | true |  | Content category; unknown values use a generic glyph. |

## Stories

- [Component](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-kindicon--component)

```tsx
const Component = () => <KindIcon kind="component" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-kindicon--default)

```tsx
const Default = () => <KindIcon kind="page" />;
```

- [Heading](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-kindicon--heading)

```tsx
const Heading = () => <KindIcon kind="heading" />;
```

- [Operation](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-kindicon--operation)

```tsx
const Operation = () => <KindIcon kind="operation" />;
```
