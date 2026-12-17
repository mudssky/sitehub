<!-- source: sitehub release  -->

# SectionTypeIcon

为内容分区补充类型图标时使用；不用于独立表达类型（改用相邻文字标签）。

## Import

```tsx
import { SectionTypeIcon } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| type | string | true |  | Content category; unknown values use a generic glyph. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectiontypeicon--default)

```tsx
const Default = () => <SectionTypeIcon type="starlight" />;
```

- [Open Api](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectiontypeicon--open-api)

```tsx
const OpenApi = () => <SectionTypeIcon type="openapi" />;
```

- [Storybook](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectiontypeicon--storybook)

```tsx
const Storybook = () => <SectionTypeIcon type="storybook" />;
```

- [Unknown](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectiontypeicon--unknown)

```tsx
const Unknown = () => <SectionTypeIcon type="unknown" />;
```
