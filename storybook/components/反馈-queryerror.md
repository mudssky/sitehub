<!-- source: sitehub release  -->

# QueryError

异步查询失败时显示恢复提示；不用于表单校验（改用字段级提示）。

## Import

```tsx
import { QueryError } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | false | '请稍后刷新重试。' | 恢复建议。 |
| title | string | true |  | 失败摘要。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-queryerror--default)

```tsx
const Default = () => <QueryError title="加载失败" />;
```

- [Unavailable](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-queryerror--unavailable)

```tsx
const Unavailable = () => <QueryError title="加载失败">服务暂不可用，站点照常访问。</QueryError>;
```
