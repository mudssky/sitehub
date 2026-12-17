<!-- source: sitehub release  -->

# Toast

操作成功或失败后给出短暂反馈时使用（已保存、已吊销、激活失败）；本组件是单条通知的展示， 一般在应用外壳放 \`ToastProvider\`，页面里用 \`useToast().push()\` 发通知。 不用于需要持续展示的错误或说明（改用 Callout），也不用于需要用户决定的操作（改用 ConfirmDialog）。

## Import

```tsx
import { Button, Toast, ToastProvider } from '@sitehub/ui';
import { fn } from 'storybook/test';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | true |  | 通知正文：一句结论，例如「已吊销 token ci-deploy」。 |
| dismissLabel | string \| undefined | false | messages.toast.dismiss | 关闭按钮的可访问名称，默认「关闭通知」。 |
| duration | number \| null \| undefined | false |  | 自动消失的毫秒数；\`null\` 或不传表示不自动消失。指针悬停或焦点在通知内时暂停计时。 |
| onDismiss | () =&gt; void | true |  | 关闭通知时调用（手动关闭或自动消失）。 |
| tone | ToastTone \| undefined | false | 'info' | 通知语义，决定图标、读屏前缀与默认是否自动消失。 |

## Stories

- [Error](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-toast--error-tone)

```tsx
const ErrorTone = () => <Toast tone="error" onDismiss={fn()}>吊销失败：token 不存在或已被吊销。</Toast>;
```

- [Info](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-toast--info)

```tsx
const Info = () => <Toast tone="info" onDismiss={fn()}>已提交重建索引，稍后刷新查看结果。</Toast>;
```

- [Stack](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-toast--stack)

应用外壳放 ToastProvider，页面用 useToast().push() 发通知；error 不自动消失、用 alert 播报。

```tsx
const Stack = () => (
  <ToastProvider>
    <PushButtons />
  </ToastProvider>
);
```

- [Success](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-toast--success)

```tsx
const Success = () => <Toast tone="success" onDismiss={fn()}>已保存站点元数据。</Toast>;
```
