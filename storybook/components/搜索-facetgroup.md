<!-- source: sitehub release  -->

# FacetGroup

搜索侧栏需要多选分面时使用；不用于单选展示切换（改用 SegmentedControl）。

## Import

```tsx
import { FacetGroup } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultValue | string\[\] | false | \[\] | 非受控初值。 |
| legend | string | true |  | 分面组标题。 |
| name | string | true |  | 原生复选框名称。 |
| onValueChange | (value: string\[\]) =&gt; void | false |  | 用户更新选中值。 |
| options | { /\*\* Stable submitted value. \*/ value: string /\*\* Visible checkbox label. \*/ label: string /\*\* Matching result count; zero remains selectable. \*/ count?: number /\*\* Decorative category glyph. \*/ icon?: ReactNode }\[\] | true |  | 选项及可选计数、图标。 |
| value | string\[\] | false |  | 受控选中值。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-facetgroup--default)

```tsx
const Default = () => <FacetGroup
    legend="站点"
    name="site"
    options={[
      { value: 'docs', label: '文档', count: 12 },
      { value: 'api', label: '接口', count: 0 },
    ]} />;
```

- [Selected](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-facetgroup--selected)

```tsx
const Selected = () => <FacetGroup
    legend="站点"
    name="site"
    options={[
      { value: 'docs', label: '文档', count: 12 },
      { value: 'api', label: '接口', count: 0 },
    ]}
    defaultValue={['docs']} />;
```

- [Toggle](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-facetgroup--toggle)

```tsx
const Toggle = () => <FacetGroup
    legend="站点"
    name="site"
    options={[
      { value: 'docs', label: '文档', count: 12 },
      { value: 'api', label: '接口', count: 0 },
    ]} />;
```
