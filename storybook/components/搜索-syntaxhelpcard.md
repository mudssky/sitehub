<!-- source: sitehub release  -->

# SyntaxHelpCard

在查询框旁展示精简语法参考时使用；不用于模态弹窗或命令选择（选择命令改用 SlashMenu）。

## Import

```tsx
import { SyntaxHelpCard } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultOpen | boolean \| undefined | false | false | 非受控的初始展开状态。 |
| docsHref | string \| undefined | false |  | 应用提供的搜索指南地址；省略时不显示指南链接（例如部署里没有登记指南站点）。 |
| label | string \| undefined | false | messages.syntaxHelp.label | 触发按钮的可访问名称。 |
| onOpenChange | ((open: boolean) =&gt; void) \| undefined | false |  | 展开状态变化通知。 |
| open | boolean \| undefined | false |  | 受控展开状态。 |
| rows | readonly SyntaxHelpRow\[\] \| undefined | false | messages.syntaxHelp.rows | 语法表，默认展示支持的八种查询形式。 |

## Stories

- [Closed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-syntaxhelpcard--closed)

```tsx
const Closed = () => <SyntaxHelpCard docsHref="/guide/search" />;
```

- [Open](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-syntaxhelpcard--open)

```tsx
const Open = () => <SyntaxHelpCard docsHref="/guide/search" defaultOpen />;
```

- [Without Docs](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-syntaxhelpcard--without-docs)

部署里没有登记搜索指南站点时省略 docsHref：语法表照常显示，不渲染指南链接。

```tsx
const WithoutDocs = () => <SyntaxHelpCard docsHref={undefined} defaultOpen />;
```
