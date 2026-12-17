<!-- source: sitehub release  -->

# ThemeMenu

在紧凑菜单中调整外观时使用；不用于持久化偏好（改由应用管理），也不放与外观无关的偏好（改用 SettingsMenu）。

## Import

```tsx
import { ThemeMenu } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultOpen | boolean \| undefined | false | false | Initial disclosure state. |
| defaultPreset | string | true |  | Deployment default preset. |
| defaultValue | ThemePreference \| undefined | false |  | Initial appearance preference. |
| onOpenChange | ((open: boolean) =&gt; void) \| undefined | false |  | Disclosure change notification. |
| onValueChange | ((value: ThemePreference) =&gt; void) \| undefined | false |  | Preference change notification. |
| open | boolean \| undefined | false |  | Controlled disclosure state. |
| presets | unknown | true |  | Available deployment presets. |
| value | ThemePreference \| undefined | false |  | Current appearance preference. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-thememenu--default)

```tsx
const Default = () => <ThemeMenu
    presets={[{ name: 'default', label: '默认主题' }]}
    defaultPreset="default"
    defaultValue={{ preset: 'default', mode: 'system' }} />;
```

- [Disclosure](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-thememenu--disclosure)

```tsx
const Disclosure = () => <ThemeMenu
    presets={[{ name: 'default', label: '默认主题' }]}
    defaultPreset="default"
    defaultValue={{ preset: 'default', mode: 'system' }} />;
```

- [Mode Keeps Focus](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-thememenu--mode-keeps-focus)

```tsx
const ModeKeepsFocus = () => <ThemeMenu
    presets={[{ name: 'default', label: '默认主题' }]}
    defaultPreset="default"
    defaultValue={{ preset: 'default', mode: 'system' }}
    defaultOpen />;
```

- [Open](https://mudssky.github.io/sitehub/storybook/?path=/story/%E5%AF%BC%E8%88%AA-thememenu--open)

```tsx
const Open = () => <ThemeMenu
    presets={[{ name: 'default', label: '默认主题' }]}
    defaultPreset="default"
    defaultValue={{ preset: 'default', mode: 'system' }}
    defaultOpen />;
```
