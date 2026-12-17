<!-- source: sitehub release  -->

# RelativeTime

展示相对时间并悬停查看绝对时间时使用；不用于编辑日期（改用日期输入框）。

## Import

```tsx
import { RelativeTime } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| iso | string | true |  | ISO timestamp to format. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-relativetime--default)

```tsx
const Default = () => <RelativeTime iso={new Date(Date.now() - 3600000).toISOString()} />;
```
