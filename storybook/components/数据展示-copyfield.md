<!-- source: sitehub release  -->

# CopyField

展示可换行的地址或命令并提供复制时使用；不用于多行源码（改用 CodeSnippet）。

## Import

```tsx
import { CopyField } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| display | string \| undefined | false | value | Display text; defaults to the full value. |
| label | string | true |  | Accessible copy action name. |
| value | string | true |  | Full clipboard payload. |
| variant | 'default' \| 'compact' \| undefined | false | 'default' | Compact sidebar treatment. |

## Stories

- [Compact](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copyfield--compact)

```tsx
const Compact = () => <CopyField
    value="https://docs.example.com/api/mcp"
    label="复制 MCP 地址"
    variant="compact" />;
```

- [Copied](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copyfield--copied)

```tsx
const Copied = () => <CopyField value="https://docs.example.com/api/mcp" label="复制 MCP 地址" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copyfield--default)

```tsx
const Default = () => <CopyField value="https://docs.example.com/api/mcp" label="复制 MCP 地址" />;
```

- [Display](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copyfield--display)

```tsx
const Display = () => <CopyField
    value="https://docs.example.com/api/mcp"
    label="复制 MCP 地址"
    display="docs.example.com/api/mcp" />;
```
