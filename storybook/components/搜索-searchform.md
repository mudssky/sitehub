<!-- source: sitehub release  -->

# SearchForm

页面或顶栏需要提交搜索文本时使用；不用于管理搜索状态或结果（由页面负责）。

## Import

```tsx
import { SearchForm } from '@sitehub/ui';
import { fn } from 'storybook/test';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| before | ReactNode | false |  | 可选的外部标签等输入前内容。 |
| children | ReactNode | false |  | 可选提交控件或其他内容。 |
| input | SearchBoxProps | true |  | 搜索输入框属性。 |
| onSubmit | (value: string) =&gt; void | true |  | 提交时的查询文本。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchform--default)

```tsx
const Default = () => <SearchForm
    input={{ id: 'story-search', label: '搜索', size: 'lg', defaultValue: '' }}
    onSubmit={fn()} />;
```

- [Submit](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchform--submit)

```tsx
const Submit = () => <SearchForm
    input={{ id: 'story-search', label: '搜索', size: 'lg', defaultValue: '' }}
    onSubmit={fn()} />;
```
