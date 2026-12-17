<!-- source: sitehub release  -->

# IndexStatus

展示索引进度与形状标记时使用；不用于请求失败（改用 QueryError）。

## Import

```tsx
import { IndexStatus } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| status | 'indexed' \| 'indexing' \| 'failed' | true |  | Current indexing state. |
| suffix | string \| undefined | false |  | Optional trailing explanation. |
| variant | 'badge' \| 'inline' | false | 'badge' | Text-only inline status preserves the surrounding sentence's appearance. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-indexstatus--default)

```tsx
const Default = () => <IndexStatus status="indexed" />;
```

- [Failed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-indexstatus--failed)

```tsx
const Failed = () => <IndexStatus status="failed" />;
```

- [Indexing](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-indexstatus--indexing)

```tsx
const Indexing = () => <IndexStatus status="indexing" />;
```

- [Inline](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-indexstatus--inline)

```tsx
const Inline = () => <IndexStatus status="failed" variant="inline" />;
```
