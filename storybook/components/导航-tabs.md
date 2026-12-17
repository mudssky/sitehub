<!-- source: sitehub release  -->

# Tabs

用方向键切换相关内容面板时使用；不用于路由导航（改用 UiLink）。

## Import

```tsx
import { Tabs } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultValue | string \| undefined | false |  | Initial panel identifier. |
| items | unknown | true |  | Panels keyed by stable identifiers. |
| label | string | true |  | Accessible tab list label. |
| onValueChange | ((value: string) =&gt; void) \| undefined | false |  | Panel change notification. |
| value | string \| undefined | false |  | Controlled panel identifier. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-tabs--default)

```tsx
const Default = () => <Tabs
    label="配置方式"
    items={[
      { id: 'cli', label: 'CLI', panel: '命令行配置' },
      { id: 'json', label: 'JSON', panel: 'JSON 配置' },
    ]} />;
```

- [Keyboard](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-tabs--keyboard)

```tsx
const Keyboard = () => <Tabs
    label="配置方式"
    items={[
      { id: 'cli', label: 'CLI', panel: '命令行配置' },
      { id: 'json', label: 'JSON', panel: 'JSON 配置' },
    ]} />;
```

- [Second Panel](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-tabs--second-panel)

```tsx
const SecondPanel = () => <Tabs
    label="配置方式"
    items={[
      { id: 'cli', label: 'CLI', panel: '命令行配置' },
      { id: 'json', label: 'JSON', panel: 'JSON 配置' },
    ]}
    defaultValue="json" />;
```
