<!-- source: sitehub release  -->

# AgentPromptPanel

提供完整 Agent 提示词的一键复制与其他入口时使用；不用于生成提示词或连接 Agent（由应用提供完整提示词）。

## Import

```tsx
import { AgentPromptPanel } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultExpanded | boolean \| undefined | false | false | 非受控的初始展开状态。 |
| description | ReactNode | false | messages.agentPrompt.description | 标题下的说明文字。 |
| expanded | boolean \| undefined | false |  | 受控的更多入口展开状态。 |
| links | AgentPromptLink\[\] | true |  | 使用 CopyList 展示的其他入口。 |
| moreContent | ReactNode | false |  | 更多入口里 CopyList 之后的补充内容（规则说明、配置示例等不能复制成一个值的入口）。 |
| onExpandedChange | ((expanded: boolean) =&gt; void) \| undefined | false |  | 更多入口展开状态变化通知。 |
| prompt | string | true |  | 调用方准备的完整提示词，原样复制。 |
| title | ReactNode | false | messages.agentPrompt.title | 区块标题，默认使用 Agent 标题。 |

## Stories

- [Copied](https://mudssky.github.io/sitehub/storybook/?path=/story/agent-agentpromptpanel--copied)

```tsx
const Copied = () => <AgentPromptPanel
    prompt="Use the sitehub CLI to search this site first.\nRead only the relevant pages through MCP or llms.txt; do not download the entire site.\nPreserve literal syntax: <guide> & \"examples\"."
    links={[
      { label: '复制分区清单', value: 'https://docs.example.com/llms.txt' },
      { label: '复制 MCP 地址', value: 'https://docs.example.com/mcp' },
    ]} />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/agent-agentpromptpanel--default)

```tsx
const Default = () => <AgentPromptPanel
    prompt="Use the sitehub CLI to search this site first.\nRead only the relevant pages through MCP or llms.txt; do not download the entire site.\nPreserve literal syntax: <guide> & \"examples\"."
    links={[
      { label: '复制分区清单', value: 'https://docs.example.com/llms.txt' },
      { label: '复制 MCP 地址', value: 'https://docs.example.com/mcp' },
    ]} />;
```

- [Expanded](https://mudssky.github.io/sitehub/storybook/?path=/story/agent-agentpromptpanel--expanded)

```tsx
const Expanded = () => <AgentPromptPanel
    prompt="Use the sitehub CLI to search this site first.\nRead only the relevant pages through MCP or llms.txt; do not download the entire site.\nPreserve literal syntax: <guide> & \"examples\"."
    links={[
      { label: '复制分区清单', value: 'https://docs.example.com/llms.txt' },
      { label: '复制 MCP 地址', value: 'https://docs.example.com/mcp' },
    ]}
    defaultExpanded />;
```

- [With More Content](https://mudssky.github.io/sitehub/storybook/?path=/story/agent-agentpromptpanel--with-more-content)

入口带缩短显示与说明，CopyList 之后可以放不能复制成一个值的补充内容（规则说明、配置示例）。

```tsx
const WithMoreContent = () => <AgentPromptPanel
    prompt="Use the sitehub CLI to search this site first.\nRead only the relevant pages through MCP or llms.txt; do not download the entire site.\nPreserve literal syntax: <guide> & \"examples\"."
    links={[
      {
        label: '复制站点 llms.txt 地址',
        value: 'https://docs.example.com/llms.txt',
        display: '/llms.txt',
        description: '站点目录：简介、关键入口与分区清单链接',
      },
    ]}
    defaultExpanded
    moreContent={(<p>页面 Markdown：在页面地址后加 <code>.md</code>。
            </p>)} />;
```
