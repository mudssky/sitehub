<!-- source: sitehub release  -->

# KbdHint

搜索结果附近提示可用键盘操作时使用；不用于可点击控件（改用 Button）。

## Import

```tsx
import { KbdHint } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | { /\*\* Key names, also identifying the hint group. \*/ keys: string\[\] /\*\* Description, including conjunctions or alternate chords. \*/ label: ReactNode }\[\] | true |  | 每组按键及说明。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-kbdhint--default)

```tsx
const Default = () => <KbdHint
    items={[
      { keys: ['↓', '↑'], label: '移动焦点' },
      { keys: ['Esc'], label: '返回搜索框' },
      {
        keys: ['/'],
        label: (
          <>
            或<kbd>Ctrl</kbd>
            <kbd>K</kbd> 随时搜索
          </>
        ),
      },
    ]} />;
```
