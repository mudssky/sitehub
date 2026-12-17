<!-- source: sitehub release  -->

# SlashMenu

在输入框下展示两级查询命令时使用；不用于全局操作面板（改用对话框）。

## Import

```tsx
import { QueryInput, SlashMenu } from '@sitehub/ui';
import { defaultSlashCommands } from './SlashMenu';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| activeIndex | number \| undefined | false |  | 输入宿主持有的高亮索引。 |
| command | SlashCommand \| null \| undefined | false |  | 二级菜单命令；null 展示一级命令。 |
| commands | readonly SlashCommand\[\] \| undefined | false | \[ { id: 'tag', ...commandMessages.tag, aliases: \['xm', 'tag'\], kind: 'pick', field: 'tag', icon: 'hash', }, { id: 'site', ...commandMessages.site, aliases: \['zd', 'site'\], kind: 'pick', field: 'site', icon: 'window', }, { id: 'type', ...commandMessages.type, aliases: \['lx', 'type'\], kind: 'pick', field: 'type', icon: 'book', options: () =&gt; \['starlight', 'storybook', 'openapi', 'html'\].map((value) =&gt; ({ value, label: value, })), }, { id: 'kind', ...commandMessages.kind, aliases: \['zl', 'kind'\], kind: 'pick', field: 'kind', icon: 'grid', options: () =&gt; \['page', 'heading', 'component', 'operation'\].map((value) =&gt; ({ value, label: messages.kinds\[value as keyof typeof messages.kinds\], })), }, { id: 'phrase', ...commandMessages.phrase, aliases: \['dy', 'phrase'\], kind: 'insert', insert: '""', icon: 'doc', }, { id: 'exclude', ...commandMessages.exclude, aliases: \['pc', 'exclude'\], kind: 'insert', insert: '-', icon: 'filter', }, { id: 'title', ...commandMessages.title, aliases: \['bt', 'title'\], kind: 'insert', insert: 'in:title ', icon: 'search', }, { id: 'group', ...commandMessages.group, aliases: \['hb', 'group'\], kind: 'action', icon: 'grid', }, \] | 命令定义。 |
| id | string | true |  | 与宿主组合框关联的列表标识。 |
| onActiveIndexChange | ((index: number) =&gt; void) \| undefined | false |  | 指针切换高亮项的通知。 |
| onBack | (() =&gt; void) \| undefined | false |  | 返回一级命令。 |
| onSelectCommand | (command: SlashCommand) =&gt; void | true |  | 选择一级命令。 |
| onSelectOption | (option: QueryOption) =&gt; void | true |  | 选择二级候选。 |
| options | readonly QueryOption\[\] \| undefined | false | \[\] | 宿主提供的二级候选。 |
| query | string \| undefined | false | '' | 不含触发符的命令前缀。 |

## Stories

- [Configured](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--configured)

```tsx
const Configured = () => <div style={{ position: 'relative', minHeight: 400 }}>
    <SlashMenu
        id="slash-options"
        onSelectCommand={() => {}}
        onSelectOption={() => {}}
        query="xm" />
</div>;
```

- [Custom Command](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--custom-command)

```tsx
const CustomCommand = () => <div style={{ position: 'relative', minHeight: 400 }}>
    <SlashMenu
        id="slash-options"
        onSelectCommand={() => {}}
        onSelectOption={() => {}}
        commands={[
          {
            id: 'custom',
            label: '/自定义',
            aliases: ['custom'],
            description: '自定义说明',
            kind: 'insert',
            insert: 'tag:',
            icon: 'hash',
            hint: 'tag:',
          },
        ]} />
</div>;
```

- [Empty Second Level](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--empty-second-level)

```tsx
const EmptySecondLevel = () => <div style={{ position: 'relative', minHeight: 400 }}>
    <SlashMenu
        id="slash-options"
        onSelectCommand={() => {}}
        onSelectOption={() => {}}
        command={defaultSlashCommands[0]}
        options={[]} />
</div>;
```

- [Filtered](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--filtered)

```tsx
const Filtered = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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

- [No Match Closes](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--no-match-closes)

```tsx
const NoMatchCloses = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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

- [Root](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--root)

```tsx
const Root = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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

- [Second Level](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--second-level)

```tsx
const SecondLevel = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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

- [Select And Back](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--select-and-back)

```tsx
const SelectAndBack = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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

- [Touch](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-slashmenu--touch)

```tsx
const Touch = args => <QueryInput
    id="slash-options"
    label="搜索文档"
    commands={args.commands}
    showFilterButton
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
