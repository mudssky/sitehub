<!-- source: sitehub release  -->

# Facts

详情页展示名称与值的只读事实时使用；不用于二维数据（改用 DataTable）。

## Import

```tsx
import { Facts } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | { /\*\* Visible fact name. \*/ term: string /\*\* Value, including links or other inline content. \*/ detail: ReactNode }\[\] | true |  | 事实的名称和展示值。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-facts--default)

```tsx
const Default = () => <Facts
    items={[
      { term: '当前版本', detail: <code>abc12345</code> },
      { term: '文件', detail: '32' },
    ]} />;
```
