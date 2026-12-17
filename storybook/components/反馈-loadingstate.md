<!-- source: sitehub release  -->

# LoadingState

等待异步内容时使用；不用于失败或空结果（改用 QueryError 或 EmptyState）。

## Import

```tsx
import { LoadingState } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| inline | boolean | false | false | 在已有文本中行内呈现。 |
| label | ReactNode | false | '正在加载…' | 加载说明。 |
| role |  | false | 'status' |  |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-loadingstate--default)

```tsx
const Default = () => <LoadingState />;
```

- [Inline](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-loadingstate--inline)

```tsx
const Inline = () => <LoadingState inline />;
```
