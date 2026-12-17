<!-- source: sitehub release  -->

# Callout

持续展示警告、错误或说明时使用；不用于即时播报（改用 LiveRegion）。

## Import

```tsx
import { Callout } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | true |  | Supporting information. |
| title | string \| undefined | false |  | Optional leading conclusion. |
| tone | 'danger' \| 'info' \| 'warning' \| undefined | false | 'danger' | Semantic severity; defaults to danger. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-callout--default)

```tsx
const Default = () => <Callout title="请求失败。">请稍后重试。</Callout>;
```

- [Info](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-callout--info)

```tsx
const Info = () => <Callout title="请求失败。" tone="info">请稍后重试。</Callout>;
```

- [Warning](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-callout--warning)

```tsx
const Warning = () => <Callout title="请求失败。" tone="warning">请稍后重试。</Callout>;
```

- [Without Title](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-callout--without-title)

```tsx
const WithoutTitle = () => <Callout title={undefined}>请稍后重试。</Callout>;
```
