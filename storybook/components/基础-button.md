<!-- source: sitehub release  -->

# Button

触发操作或按钮式导航时使用；不用于正文链接（改用 UiLink）。

## Import

```tsx
import { Button } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |

## Stories

- [Danger](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--danger)

```tsx
const Danger = () => <Button variant="danger">删除站点</Button>;
```

- [Danger Disabled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--danger-disabled)

```tsx
const DangerDisabled = () => <Button variant="danger" disabled>删除站点</Button>;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--default)

```tsx
const Default = () => <Button>执行操作</Button>;
```

- [Disabled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--disabled)

```tsx
const Disabled = () => <Button disabled>执行操作</Button>;
```

- [Disabled Link](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--disabled-link)

```tsx
const DisabledLink = () => <Button href="/sites/docs" disabled>执行操作</Button>;
```

- [Icon Only](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--icon-only)

```tsx
const IconOnly = () => <Button variant="icon" aria-label="刷新">↻</Button>;
```

- [Link](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--link)

```tsx
const Link = () => <Button href="/sites/docs">执行操作</Button>;
```

- [Primary](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--primary)

```tsx
const Primary = () => <Button variant="primary">执行操作</Button>;
```

- [Quiet](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%9F%BA%E7%A1%80-button--quiet)

```tsx
const Quiet = () => <Button variant="quiet">执行操作</Button>;
```
