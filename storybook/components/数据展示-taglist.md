<!-- source: sitehub release  -->

# TagList

展示紧凑站点元信息时使用；不用于交互筛选（改用 FacetGroup）。空数组不渲染。

## Import

```tsx
import { TagList } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| tags | unknown | true |  | Site tags; an empty array renders nothing. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-taglist--default)

```tsx
const Default = () => <TagList tags={['文档', '工具']} />;
```

- [Empty](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-taglist--empty)

```tsx
const Empty = () => <TagList tags={[]} />;
```
