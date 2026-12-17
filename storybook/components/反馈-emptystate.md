<!-- source: sitehub release  -->

# EmptyState

没有数据或搜索未命中时使用；不用于加载或错误（改用 LoadingState 或 QueryError）。

## Import

```tsx
import { EmptyState } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| actions | ReactNode | false |  | 空状态操作。 |
| children | ReactNode | false |  | 补充内容。 |
| framed | boolean | false | false | 使用目录面板内的空态外框。 |
| reasons | ReactNode\[\] | false |  | 可采取的排查步骤。 |
| title | ReactNode | true |  | 空状态标题。 |
| variant | 'default' \| 'compact' \| 'padded' \| 'contents' | false | 'default' | 保留现有页面的紧凑文字或面板内边距。 |

## Stories

- [Compact](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-emptystate--compact)

```tsx
const Compact = () => <EmptyState
    title="没有结果"
    reasons={['换一个关键词']}
    actions={<a href="/">返回目录</a>}
    variant="compact" />;
```

- [Contents](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-emptystate--contents)

```tsx
const Contents = () => <EmptyState
    title={null}
    reasons={['检查地址是否完整', '确认站点已发布']}
    actions={<a href="/">返回目录</a>}
    variant="contents" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-emptystate--default)

```tsx
const Default = () => <EmptyState title="没有结果" reasons={['换一个关键词']} actions={<a href="/">返回目录</a>} />;
```

- [Framed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-emptystate--framed)

```tsx
const Framed = () => <EmptyState title="没有结果" reasons={['换一个关键词']} actions={<a href="/">返回目录</a>} framed />;
```

- [Padded](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-emptystate--padded)

```tsx
const Padded = () => <EmptyState
    title="没有结果"
    reasons={['换一个关键词']}
    actions={<a href="/">返回目录</a>}
    variant="padded" />;
```
