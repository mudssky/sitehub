<!-- source: sitehub release  -->

# FormLayout

控制台里编辑元数据、新建 token 这类纵向表单的外框：统一字段间距、顶部错误摘要与底部操作行； 不用于搜索（改用 SearchForm），也不用于只有一个按钮的确认（改用 ConfirmDialog）。 原生 form 属性与 \`ref\` 透传给 \`&lt;form&gt;\`，提交与校验由调用方处理。

## Import

```tsx
import { Button, FormActions, FormLayout, FormSection, TextField } from '@sitehub/ui';
import { fn } from 'storybook/test';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | true |  | 表单内容：TextField、FormSection 与最后的 FormActions。 |
| errorTitle | string \| undefined | false | messages.form.errorTitle | 错误摘要的标题，默认「请先修正以下问题：」。 |
| errors | readonly string\[\] \| undefined | false |  | 整体错误（提交失败、服务端拒绝等）；非空时在表单顶部以 \`role="alert"\` 列出。 |

## Stories

- [Actions At Start](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-formlayout--actions-at-start)

```tsx
const ActionsAtStart = () => <FormLayout
    aria-label="站点元数据"
    onSubmit={fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    )}>
    <TextField label="Token 名称" name="name" required />
    <FormActions align="start">
        <Button type="submit" variant="primary">新建 token
                    </Button>
    </FormActions>
</FormLayout>;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-formlayout--default)

```tsx
const Default = () => <FormLayout
    aria-label="站点元数据"
    onSubmit={fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    )}>
    <FormSection title="基本信息" description="显示在门户站点列表里。">
        <TextField label="站点标题" name="title" defaultValue="开发文档" />
        <TextField
            label="站点描述"
            name="description"
            multiline
            defaultValue="lifeops 的讲解、组件目录与 API 文档。" />
    </FormSection>
    <FormSection title="产物声明" description="来自 sitehub.yaml，只读。">
        <TextField
            label="分区"
            name="sections"
            readOnly
            defaultValue="/, /storybook/, /api-docs/" />
    </FormSection>
    <FormActions>
        <Button>取消</Button>
        <Button type="submit" variant="primary">保存
                    </Button>
    </FormActions>
</FormLayout>;
```

- [With Errors](https://mudssky.github.io/sitehub/storybook/?path=/story/%E8%A1%A8%E5%8D%95-formlayout--with-errors)

提交失败时在顶部列出整体错误，读屏立即播报。

```tsx
const WithErrors = () => <FormLayout
    aria-label="站点元数据"
    onSubmit={fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    )}
    errors={['保存失败：当前 token 没有 manage 权限。']}>
    <FormSection title="基本信息" description="显示在门户站点列表里。">
        <TextField label="站点标题" name="title" defaultValue="开发文档" />
        <TextField
            label="站点描述"
            name="description"
            multiline
            defaultValue="lifeops 的讲解、组件目录与 API 文档。" />
    </FormSection>
    <FormSection title="产物声明" description="来自 sitehub.yaml，只读。">
        <TextField
            label="分区"
            name="sections"
            readOnly
            defaultValue="/, /storybook/, /api-docs/" />
    </FormSection>
    <FormActions>
        <Button>取消</Button>
        <Button type="submit" variant="primary">保存
                    </Button>
    </FormActions>
</FormLayout>;
```
