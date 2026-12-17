<!-- source: sitehub release  -->

# ConfirmDialog

执行破坏性或难以撤销的操作前请用户确认时使用（回滚、吊销 token；删除站点配合 \`confirmText\` 要求输入站点名）； 不用于展示信息或承载复杂表单（改用页面内的 Callout 或表单）。 基于原生 \`&lt;dialog&gt;\` 的 \`showModal()\`：打开时焦点进入对话框，Esc 触发 \`onCancel\`，关闭后焦点回到打开前的元素。

## Import

```tsx
import { Button, ConfirmDialog } from '@sitehub/ui';
import { fn } from 'storybook/test';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| cancelLabel | string \| undefined | false | messages.confirmDialog.cancel | 取消按钮文字，默认「取消」。 |
| children | ReactNode \| undefined | false |  | 说明之后的补充内容。 |
| confirmLabel | string \| undefined | false | messages.confirmDialog.confirm | 确认按钮文字，默认「确认」；建议写成动词，例如「删除站点」。 |
| confirmText | string \| undefined | false |  | 要求输入的确认文本（如站点名）；提供时输入完全一致才能确认。 |
| description | ReactNode \| undefined | false |  | 后果说明：会发生什么、能否撤销。 |
| onCancel | () =&gt; void | true |  | 点击取消或按 Esc 时调用。 |
| onConfirm | () =&gt; void | true |  | 点击确认（或在确认输入框按 Enter）且条件满足时调用。 |
| open | boolean | true |  | 是否打开；由调用方持有，确认或取消后由调用方关闭。 |
| pending | boolean \| undefined | false | false | 进行中：禁用两个按钮并忽略 Esc，防止重复提交。 |
| pendingLabel | string \| undefined | false | messages.confirmDialog.pending | 进行中时确认按钮的文字，默认「处理中…」。 |
| title | ReactNode | true |  | 对话框标题：直接写要执行的操作，例如「删除站点 docs？」。 |
| tone | 'default' \| 'danger' \| undefined | false | 'default' | \`danger\` 用于不可撤销的破坏性操作，确认按钮显示为危险色。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-confirmdialog--default)

```tsx
const Default = () => <Demo
    open={false}
    title="回滚到上一个版本？"
    description="站点立即切换到上一个版本，搜索索引同时回到该版本。"
    confirmLabel="回滚"
    onConfirm={fn()}
    onCancel={fn()} />;
```

- [Escape Cancels](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-confirmdialog--escape-cancels)

Esc 触发 onCancel，焦点回到触发按钮。

```tsx
const EscapeCancels = () => <Demo
    open={false}
    title="回滚到上一个版本？"
    description="站点立即切换到上一个版本，搜索索引同时回到该版本。"
    confirmLabel="回滚"
    onConfirm={fn()}
    onCancel={fn()} />;
```

- [Pending](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-confirmdialog--pending)

```tsx
const Pending = () => <Demo
    open
    title="吊销 token ci-deploy？"
    description="使用该 token 的发布会立即失败。"
    confirmLabel="吊销"
    onConfirm={fn()}
    onCancel={fn()}
    tone="danger"
    pending />;
```

- [Type To Confirm](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%8F%8D%E9%A6%88-confirmdialog--type-to-confirm)

删除站点：必须输入完全一致的站点名才能确认。

```tsx
const TypeToConfirm = () => <Demo
    open
    title="删除站点 docs？"
    description="所有版本、产物与搜索索引都会删除，无法恢复。"
    confirmLabel="删除站点"
    onConfirm={fn()}
    onCancel={fn()}
    tone="danger"
    confirmText="docs" />;
```
