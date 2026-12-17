<!-- source: sitehub release  -->

# SearchOptions

调整搜索结果匹配策略和页面合并方式时使用；不用于查询输入或响应式抽屉（改用 QueryInput 与页面布局）。

## Import

```tsx
import { SearchOptions } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultGroup | 'none' \| 'page' \| undefined | false | 'none' | 初始页面合并方式，默认为 none。 |
| defaultMatch | 'last' \| 'all' \| 'frequency' \| undefined | false | 'last' | 初始匹配策略，默认为 last。 |
| defaultMode | 'keyword' \| 'hybrid' \| undefined | false | 'keyword' | 初始搜索模式，默认为 keyword。 |
| group | 'none' \| 'page' \| undefined | false |  | 受控页面合并方式。 |
| match | 'last' \| 'all' \| 'frequency' \| undefined | false |  | 受控匹配策略，frequency 保留类型但不提供选项。 |
| mode | 'keyword' \| 'hybrid' \| undefined | false |  | 受控搜索模式。 |
| onGroupChange | ((group: 'none' \| 'page') =&gt; void) \| undefined | false |  | 页面合并方式变化通知。 |
| onMatchChange | ((match: 'last' \| 'all' \| 'frequency') =&gt; void) \| undefined | false |  | 匹配策略变化通知。 |
| onModeChange | ((mode: 'keyword' \| 'hybrid') =&gt; void) \| undefined | false |  | 搜索模式变化通知。 |
| showMode | boolean | false | false | 仅在应用支持时展示模式选择。 |

## Stories

- [All Words](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--all-words)

```tsx
const AllWords = () => <SearchOptions defaultMatch="all" />;
```

- [Controlled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--controlled)

```tsx
const Controlled = () => <ControlledOptions />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--default)

```tsx
const Default = () => <SearchOptions />;
```

- [Frequency](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--frequency)

```tsx
const Frequency = () => <SearchOptions defaultMatch="frequency" />;
```

- [Grouped](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--grouped)

```tsx
const Grouped = () => <SearchOptions defaultGroup="page" />;
```

- [Hybrid](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--hybrid)

```tsx
const Hybrid = () => <SearchOptions showMode defaultMode="hybrid" />;
```

- [Keyword](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchoptions--keyword)

```tsx
const Keyword = () => <SearchOptions showMode />;
```
