<!-- source: sitehub release  -->

# CopyButton

复制已有值并确认结果时使用；不用于展示被复制值（改用 CopyField）。

## Import

```tsx
import { CopyButton } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| label | string | true |  | Accessible action name. |
| value | string | true |  | Full clipboard payload. |

## Stories

- [Copied](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-copybutton--copied)

```tsx
const Copied = () => <CopyButton value="https://docs.example.com" label="复制地址" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-copybutton--default)

```tsx
const Default = () => <CopyButton value="https://docs.example.com" label="复制地址" />;
```
