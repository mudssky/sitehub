<!-- source: sitehub release  -->

# MethodBadge

区分 HTTP 操作方法时使用；不用于普通分类（改用 TagList）。

## Import

```tsx
import { MethodBadge } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| method | string | true |  | HTTP method, normalized to uppercase. |
| variant | 'badge' \| 'inline' \| undefined | false | 'badge' | Standalone badge or inline result-title treatment. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-methodbadge--default)

```tsx
const Default = () => <MethodBadge method="GET" />;
```

- [Delete](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-methodbadge--delete)

```tsx
const Delete = () => <MethodBadge method="DELETE" />;
```

- [Inline](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-methodbadge--inline)

```tsx
const Inline = () => <MethodBadge method="GET" variant="inline" />;
```

- [Write](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-methodbadge--write)

```tsx
const Write = () => <MethodBadge method="POST" />;
```
