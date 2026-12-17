<!-- source: sitehub release  -->

# SegmentedControl

从少量互斥选项中选择时使用；不用于切换内容面板（改用 Tabs）。

## Import

```tsx
import { SegmentedControl } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultValue | T \| undefined | false |  | Initial selection; defaults to the first option. |
| label | string | true |  | Accessible group name. |
| onValueChange | ((value: T) =&gt; void) \| undefined | false |  | Selection notification. |
| options | unknown | true |  | Available choices. |
| value | T \| undefined | false |  | Controlled choice. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-segmentedcontrol--default)

```tsx
const Default = () => <SegmentedControl
    label="视图"
    options={[
      { value: 'list', label: '列表' },
      { value: 'tags', label: '标签' },
    ]} />;
```

- [Keyboard](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-segmentedcontrol--keyboard)

```tsx
const Keyboard = () => <SegmentedControl
    label="视图"
    options={[
      { value: 'list', label: '列表' },
      { value: 'tags', label: '标签' },
    ]} />;
```
