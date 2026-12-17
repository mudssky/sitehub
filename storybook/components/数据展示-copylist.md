<!-- source: sitehub release  -->

# CopyList

同一区块有多个只读复制值时使用；不用于单个值（改用 CopyField）。

## Import

```tsx
import { CopyList } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | { /\*\* Accessible copy action name. \*/ label: string /\*\* Full clipboard payload and stable item identifier. \*/ value: string /\*\* Shortened visible value; defaults to the payload. \*/ display?: string /\*\* Supporting description in list layout. \*/ description?: ReactNode }\[\] | true |  | 可复制项及可选的可见说明。 |
| variant | 'default' \| 'compact' | false |  | 复制控件密度。 |

## Stories

- [Compact](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copylist--compact)

```tsx
const Compact = () => <CopyList
    items={[
      { label: '复制文档地址', value: 'https://docs.example.internal' },
      {
        label: '复制清单地址',
        value: 'https://docs.example.internal/llms.txt',
      },
    ]}
    variant="compact" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copylist--default)

```tsx
const Default = () => <CopyList
    items={[
      { label: '复制文档地址', value: 'https://docs.example.internal' },
      {
        label: '复制清单地址',
        value: 'https://docs.example.internal/llms.txt',
      },
    ]} />;
```

- [Sidebar](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-copylist--sidebar)

```tsx
const Sidebar = () => <CopyList
    items={[
      { label: '复制文档地址', value: 'https://docs.example.internal' },
      {
        label: '复制清单地址',
        value: 'https://docs.example.internal/llms.txt',
      },
    ]}
    as="div"
    variant="compact" />;
```
