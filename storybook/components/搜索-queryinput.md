<!-- source: sitehub release  -->

# QueryInput

需要带语法标签和本地命令补全的大搜索框时使用；不用于紧凑纯文本查询（改用 SearchBox）。 不管理 URL、持久化、网络或服务端验证。

## Import

```tsx
import { QueryInput } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| commands | readonly SlashCommand\[\] \| undefined | false | \[ { id: 'tag', ...commandMessages.tag, aliases: \['xm', 'tag'\], kind: 'pick', field: 'tag', icon: 'hash', }, { id: 'site', ...commandMessages.site, aliases: \['zd', 'site'\], kind: 'pick', field: 'site', icon: 'window', }, { id: 'type', ...commandMessages.type, aliases: \['lx', 'type'\], kind: 'pick', field: 'type', icon: 'book', options: () =&gt; \['starlight', 'storybook', 'openapi', 'html'\].map((value) =&gt; ({ value, label: value, })), }, { id: 'kind', ...commandMessages.kind, aliases: \['zl', 'kind'\], kind: 'pick', field: 'kind', icon: 'grid', options: () =&gt; \['page', 'heading', 'component', 'operation'\].map((value) =&gt; ({ value, label: messages.kinds\[value as keyof typeof messages.kinds\], })), }, { id: 'phrase', ...commandMessages.phrase, aliases: \['dy', 'phrase'\], kind: 'insert', insert: '""', icon: 'doc', }, { id: 'exclude', ...commandMessages.exclude, aliases: \['pc', 'exclude'\], kind: 'insert', insert: '-', icon: 'filter', }, { id: 'title', ...commandMessages.title, aliases: \['bt', 'title'\], kind: 'insert', insert: 'in:title ', icon: 'search', }, { id: 'group', ...commandMessages.group, aliases: \['hb', 'group'\], kind: 'action', icon: 'grid', }, \] | 斜杠菜单提供的命令。 |
| defaultValue | QueryState \| undefined | false | { text: '', filters: \[\] } | 非受控初始正文与筛选标签。 |
| docsHref | string \| undefined | false |  | 标准语法帮助的文档地址。 |
| help | ReactNode | false |  | 输入操作区内的自定义帮助控件。 |
| hiddenLabel | boolean \| undefined | false | true | 是否渲染视觉隐藏的内部标签。 |
| hideFields | readonly ('tag' \| 'site')\[\] \| undefined | false | \[\] | 在其他范围视图显示的字段；状态仍保留。 |
| id | string | true |  | 输入框 ID；其余原生属性及 ref 传给根元素。 |
| inputRef | Ref&lt;HTMLInputElement&gt; \| undefined | false |  | 输入元素 ref，与根元素 ref 分离。 |
| label | string \| undefined | false | messages.queryInput.label | 输入框的无障碍名称。 |
| name | string \| undefined | false | 'q' | 原生输入框名称。 |
| onCommand | ((id: string) =&gt; void) \| undefined | false |  | 交给调用方执行的命令，如分组。 |
| onKeyDown | KeyboardEventHandler&lt;HTMLInputElement&gt; \| undefined | false |  | 在组件处理之前调用的键盘回调。 |
| onValueChange | ((value: QueryState) =&gt; void) \| undefined | false |  | 报告正文与筛选变化，不操作路由。 |
| placeholder | string \| undefined | false |  | 输入占位提示。 |
| shortcutHint | string \| null \| undefined | false | '/' | 快捷键提示；null 隐藏提示。 |
| showFilterButton | boolean \| undefined | false | false | 是否显示窄屏触摸命令入口。 |
| size | 'lg' \| undefined | false | 'lg' | 仅支持带语法的大尺寸输入框。 |
| suggestions | readonly QuerySuggestions\[\] \| undefined | false | \[\] | 字段补全与选择命令使用的候选值。 |
| value | QueryState \| undefined | false |  | 受控正文与筛选标签。 |

## Stories

- [Accept Suggestion](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--accept-suggestion)

```tsx
const AcceptSuggestion = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]} />;
```

- [Backspace Removes](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--backspace-removes)

```tsx
const BackspaceRemoves = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]}
    defaultValue={{
      text: '',
      filters: [
        { field: 'tag', value: 'hidden' },
        { field: 'kind', value: 'component' },
      ],
    }}
    hideFields={['tag']} />;
```

- [Empty](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--empty)

```tsx
const Empty = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]} />;
```

- [Narrow](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--narrow)

```tsx
const Narrow = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]}
    showFilterButton
    defaultValue={{
      text: '',
      filters: [{ field: 'type', value: 'storybook' }],
    }} />;
```

- [Suggesting](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--suggesting)

```tsx
const Suggesting = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]} />;
```

- [With Docs](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--with-docs)

```tsx
const WithDocs = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]}
    docsHref="https://docs.example.com/search-syntax" />;
```

- [With Filters](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-queryinput--with-filters)

```tsx
const WithFilters = () => <QueryInput
    id="query"
    label="搜索文档"
    placeholder="搜索文档"
    suggestions={[
      {
        field: 'tag',
        values: [
          { value: 'lifeops', label: 'lifeops' },
          { value: 'sitehub', label: 'sitehub' },
        ],
      },
    ]}
    defaultValue={{
      text: 'Button',
      filters: [
        { field: 'tag', value: 'sitehub' },
        { field: 'type', value: 'storybook' },
        { field: 'kind', value: 'component' },
      ],
    }}
    hideFields={['tag']} />;
```
