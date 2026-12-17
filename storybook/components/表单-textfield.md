<!-- source: sitehub release  -->

# TextField

表单里需要带标签、说明与错误提示的文本输入时使用（站点名、地址、描述）；不用于搜索（改用 SearchBox 或 QueryInput）， 不用于只读展示可复制的值（改用 CopyField）。 值的受控 / 非受控沿用原生 \`value\` / \`defaultValue\` / \`onChange\`。

## Import

```tsx
import { TextField } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--default)

```tsx
const Default = () => <TextField label="站点标题" name="title" />;
```

- [Disabled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--disabled)

```tsx
const Disabled = () => <TextField label="站点标题" name="title" disabled defaultValue="docs" />;
```

- [Invalid](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--invalid)

错误文字经 aria-describedby 关联，输入框标为 aria-invalid。

```tsx
const Invalid = () => <TextField
    label="站点名"
    name="title"
    defaultValue="Docs Site"
    description="小写字母、数字与连字符，作为子域名使用。"
    error="站点名只能包含小写字母、数字与连字符。" />;
```

- [Multiline](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--multiline)

```tsx
const Multiline = () => <TextField label="站点描述" name="title" multiline description="显示在门户站点列表里，一两句即可。" />;
```

- [Password](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--password)

```tsx
const Password = () => <TextField label="管理员密码" name="title" type="password" autoComplete="off" />;
```

- [Required](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--required)

```tsx
const Required = () => <TextField label="站点标题" name="title" required />;
```

- [With Description](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-textfield--with-description)

```tsx
const WithDescription = () => <TextField
    label="基础地址"
    name="title"
    type="url"
    description="站点对外访问的完整地址，以 https:// 开头。"
    placeholder="https://docs.example.com/" />;
```
