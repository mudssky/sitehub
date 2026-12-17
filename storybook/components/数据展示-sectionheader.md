<!-- source: sitehub release  -->

# SectionHeader

页面区块需要标题、说明或操作时使用；不用于页面主标题（改用 h1）。

## Import

```tsx
import { SectionHeader } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| actions | ReactNode | false |  | 标题旁操作。 |
| bare | boolean | false | false | 无说明时只渲染原有标题，避免增加布局容器。 |
| description | ReactNode | false |  | 区块说明。 |
| id | string | false |  | 标题的可访问关联 id。 |
| level | 2 \| 3 | false | 2 | 标题层级。 |
| title | ReactNode | true |  | 标题内容。 |

## Stories

- [Bare](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectionheader--bare)

```tsx
const Bare = () => <SectionHeader title="发布历史" description={undefined} bare />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectionheader--default)

```tsx
const Default = () => <SectionHeader title="发布历史" description="最新在上" />;
```

- [Subsection](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectionheader--subsection)

```tsx
const Subsection = () => <SectionHeader title="发布历史" description="最新在上" level={3} />;
```

- [With Actions](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-sectionheader--with-actions)

```tsx
const WithActions = () => <SectionHeader
    title="发布历史"
    description="最新在上"
    actions={<button type="button">刷新</button>} />;
```
