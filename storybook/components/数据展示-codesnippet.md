<!-- source: sitehub release  -->

# CodeSnippet

展示带标题的多行代码并按需复制时使用；不用于单行地址（改用 CopyField）。

## Import

```tsx
import { CodeSnippet } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| code | string | true |  | Source text to display and copy. |
| copyLabel | string | false | messages.copy.code | Accessible copy action name. |
| copyable | boolean | false | true | Shows the copy action by default. |
| loadingLabel | string | false |  | Loading text shown inside the code block; suppresses copying while provided. |
| title | ReactNode | true |  | Heading text or source filename. |
| wrap | boolean | false | false | Wrap long lines instead of scrolling. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-codesnippet--default)

```tsx
const Default = () => <CodeSnippet title="配置示例" code="sitehub serve --config sitehub.yaml" />;
```

- [Loading](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-codesnippet--loading)

```tsx
const Loading = () => <CodeSnippet
    title="配置示例"
    code="sitehub serve --config sitehub.yaml"
    loadingLabel="正在读取…" />;
```

- [Not Copyable](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-codesnippet--not-copyable)

```tsx
const NotCopyable = () => <CodeSnippet title="配置示例" code="sitehub serve --config sitehub.yaml" copyable={false} />;
```

- [Wrapped](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-codesnippet--wrapped)

```tsx
const Wrapped = () => <CodeSnippet title="配置示例" code={'long-address '.repeat(20)} wrap />;
```
