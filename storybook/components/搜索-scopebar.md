<!-- source: sitehub release  -->

# ScopeBar

在展示共享项目、站点范围及命名方案时使用；不用于查询或持久化（改由调用方管理）。

## Import

```tsx
import { ScopeBar } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| defaultPlans | ScopePlan\[\] \| undefined | false | \[\] | 非受控初始方案。 |
| defaultScopes | Scope\[\] \| undefined | false | \[\] | 非受控初始范围。 |
| onClear | (() =&gt; void) \| undefined | false |  | 显式清空范围的通知。 |
| onPlansChange | ((plans: ScopePlan\[\]) =&gt; void) \| undefined | false |  | 方案保存、覆盖及删除通知。 |
| onScopesChange | ((scopes: Scope\[\]) =&gt; void) \| undefined | false |  | 范围变化通知，包括应用方案。 |
| options | { tags: readonly QueryOption\[\]; sites: readonly QueryOption\[\] } | true |  | 可选项目与站点。 |
| plans | ScopePlan\[\] \| undefined | false |  | 受控方案；持久化由调用方处理。 |
| scopes | Scope\[\] \| undefined | false |  | 受控范围。 |
| summary | ReactNode \| undefined | false |  | 调用方计算的范围说明。 |

## Stories

- [All Sites](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--all-sites)

```tsx
const AllSites = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }} />;
```

- [Duplicate Scopes](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--duplicate-scopes)

```tsx
const DuplicateScopes = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[project, project, site]} />;
```

- [Manage Panel](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--manage-panel)

```tsx
const ManagePanel = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[project, site]}
    defaultPlans={[
      { name: '常用项目', scope: [project] },
      { name: '指定站点', scope: [site] },
      { name: '混合范围', scope: [project, site] },
      {
        name: '备用项目',
        scope: [{ field: 'tag', value: 'sitehub', label: 'sitehub' }],
      },
    ]} />;
```

- [Mixed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--mixed)

```tsx
const Mixed = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[project, site]} />;
```

- [One Project](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--one-project)

```tsx
const OneProject = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[project]}
    summary="在 lifeops 项目里搜索" />;
```

- [Safari Composition](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--safari-composition)

```tsx
const SafariComposition = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[project]} />;
```

- [Save Replace Delete](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--save-replace-delete)

```tsx
const SaveReplaceDelete = () => <ManagedForm
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }} />;
```

- [Switch Plans](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--switch-plans)

```tsx
const SwitchPlans = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[{
        field: 'site',
        value: 'lifeops',
        label: '另一个显示名称'
    }, project]}
    defaultPlans={[
      { name: '常用项目', scope: [project] },
      { name: '指定站点', scope: [site] },
      { name: '混合范围', scope: [project, site] },
      {
        name: '备用项目',
        scope: [{ field: 'tag', value: 'sitehub', label: 'sitehub' }],
      },
    ]} />;
```

- [With Plans](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-scopebar--with-plans)

```tsx
const WithPlans = () => <ScopeBar
    options={{
      tags: [
        { value: 'lifeops', label: 'lifeops' },
        { value: 'sitehub', label: 'sitehub' },
      ],
      sites: [{ value: 'lifeops', label: 'lifeops 文档' }],
    }}
    defaultScopes={[{
        field: 'site',
        value: 'lifeops',
        label: '另一个显示名称'
    }, project]}
    defaultPlans={[
      { name: '常用项目', scope: [project] },
      { name: '指定站点', scope: [site] },
      { name: '混合范围', scope: [project, site] },
      {
        name: '备用项目',
        scope: [{ field: 'tag', value: 'sitehub', label: 'sitehub' }],
      },
    ]} />;
```
