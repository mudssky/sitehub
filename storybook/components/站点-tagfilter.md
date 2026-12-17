<!-- source: sitehub release  -->

# TagFilter

目录标签的单选筛选，搜索只收窄候选，选中后由调用方更新范围。

## Import

```tsx
import { TagFilter } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| onValueChange | (value: string \| undefined) =&gt; void | true |  | Select a tag or clear the filter. |
| tags | unknown | true |  | Available tag names. |
| value | string \| undefined | true |  | Selected tag; undefined represents all. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E7%AB%99%E7%82%B9-tagfilter--default)

```tsx
const Default = () => <ControlledFilter
    tags={[
      ...Array.from({ length: 20 }, (_, index) => `project-${index + 1}`),
      `project-${'long-tag-'.repeat(8)}`,
    ]}
    value={undefined}
    onValueChange={() => {}} />;
```
