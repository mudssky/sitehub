<!-- source: sitehub release  -->

# SearchBox

在搜索表单内输入普通查询时使用；不用于管理语法标签或建议（改用专门的查询输入组件）。

## Import

```tsx
import { SearchBox } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultValue | string \| undefined | false | '' | Initial query. |
| hiddenLabel | boolean \| undefined | false | true | Render a visually hidden internal label. |
| id | string | true |  | Input identifier. |
| inputRef | Ref&lt;HTMLInputElement&gt; \| undefined | false |  | Input element ref. |
| label | string | true |  | Accessible input label. |
| name | string \| undefined | false | 'q' | Form field name. |
| onKeyDown | KeyboardEventHandler&lt;HTMLInputElement&gt; \| undefined | false |  | Keyboard handler for the input. |
| onValueChange | ((value: string) =&gt; void) \| undefined | false |  | Query change notification. |
| placeholder | string \| undefined | false |  | Input placeholder. |
| shortcutHint | string \| null \| undefined | false | '/' | Shortcut cue; null hides it. |
| size | 'sm' \| 'lg' | true |  | Control size. |
| value | string \| undefined | false |  | Controlled query. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchbox--default)

```tsx
const Default = () => <SearchBox id="search" size="lg" label="搜索文档" placeholder="搜索文档" />;
```

- [No Shortcut](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchbox--no-shortcut)

```tsx
const NoShortcut = () => <SearchBox id="search" size="lg" label="搜索文档" placeholder="搜索文档" shortcutHint={null} />;
```

- [Small](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchbox--small)

```tsx
const Small = () => <SearchBox id="search" size="sm" label="搜索文档" placeholder="搜索文档" />;
```

- [Typing](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchbox--typing)

```tsx
const Typing = () => <SearchBox id="search" size="lg" label="搜索文档" placeholder="搜索文档" />;
```

- [Visible Label](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchbox--visible-label)

```tsx
const VisibleLabel = args => <>
    <label htmlFor="search">{args.label}</label>
    <SearchBox id="search" size="lg" label="搜索文档" placeholder="搜索文档" hiddenLabel={false} />
</>;
```
