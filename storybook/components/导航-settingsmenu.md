<!-- source: sitehub release  -->

# SettingsMenu

在顶栏调整只保存在当前浏览器里的行为偏好时使用；不用于外观（改用 ThemeMenu），也不用于需要登录的实例配置。

## Import

```tsx
import { SettingsMenu } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultOpen | boolean \| undefined | false | false | Initial disclosure state. |
| linkTarget | 'new-tab' \| 'same-tab' | true |  | 站点内容链接的打开方式。 |
| onLinkTargetChange | ((target: ContentLinkTarget) =&gt; void) \| undefined | false |  | 打开方式变化通知。 |
| onOpenChange | ((open: boolean) =&gt; void) \| undefined | false |  | Disclosure change notification. |
| open | boolean \| undefined | false |  | Controlled disclosure state. |

## Stories

- [Choose Same Tab](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-settingsmenu--choose-same-tab)

```tsx
const ChooseSameTab = args => {
    const [target, setTarget] = useState<ContentLinkTarget>(args.linkTarget)
    return <SettingsMenu defaultOpen linkTarget={target} onLinkTargetChange={setTarget} />;
};
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-settingsmenu--default)

```tsx
const Default = args => {
    const [target, setTarget] = useState<ContentLinkTarget>(args.linkTarget)
    return <SettingsMenu linkTarget={target} onLinkTargetChange={setTarget} />;
};
```

- [Disclosure](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-settingsmenu--disclosure)

打开后焦点落在当前选项上，Esc 关闭并把焦点还给按钮。

```tsx
const Disclosure = args => {
    const [target, setTarget] = useState<ContentLinkTarget>(args.linkTarget)
    return <SettingsMenu linkTarget={target} onLinkTargetChange={setTarget} />;
};
```

- [Open](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-settingsmenu--open)

```tsx
const Open = args => {
    const [target, setTarget] = useState<ContentLinkTarget>(args.linkTarget)
    return <SettingsMenu defaultOpen linkTarget={target} onLinkTargetChange={setTarget} />;
};
```
