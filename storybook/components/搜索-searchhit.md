<!-- source: sitehub release  -->

# SearchHit

展示聚合搜索中的单条命中时使用；不用于分组或管理搜索状态（由页面负责）。

## Import

```tsx
import { SearchHit } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ComponentPropsWithRef&lt;'li'&gt;\['children'\] | false |  | 页面合并的展开按钮与嵌套命中列表，位于当前 li 的正文内。 |
| crumbs | string\[\] | true |  | 已由应用去重的导航层级。 |
| href | string | true |  | 原始页面地址。 |
| kind | string | true |  | 命中类型。 |
| kindLabel | string | true |  | 类型显示文案。 |
| markdownHref | string | true |  | Markdown 地址。 |
| operation | { /\*\* HTTP 方法。 \*/ method: string /\*\* 作为命中标题展示的操作路径。 \*/ path: string } | false |  | API 操作方法和路径。 |
| siteLabel | string | false |  | 混合列表中首个面包屑站点的标记。 |
| snippet | string | true |  | 仅支持安全 mark 的原始片段。 |
| title | string | true |  | 命中标题。 |

## Stories

- [Component](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchhit--component)

```tsx
const Component = () => <SearchHit
    kind="component"
    title="发布指南"
    href="https://docs.example.internal/guide"
    markdownHref="https://docs.example.internal/guide.md"
    snippet="使用 <mark>sitehub</mark> 发布站点"
    crumbs={['文档', '指南']}
    kindLabel="组件" />;
```

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchhit--default)

```tsx
const Default = () => <SearchHit
    kind="page"
    title="发布指南"
    href="https://docs.example.internal/guide"
    markdownHref="https://docs.example.internal/guide.md"
    snippet="使用 <mark>sitehub</mark> 发布站点"
    crumbs={['文档', '指南']}
    kindLabel="页面" />;
```

- [Heading](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchhit--heading)

```tsx
const Heading = () => <SearchHit
    kind="heading"
    title="发布指南"
    href="https://docs.example.internal/guide"
    markdownHref="https://docs.example.internal/guide.md"
    snippet="使用 <mark>sitehub</mark> 发布站点"
    crumbs={['文档', '指南']}
    kindLabel="标题" />;
```

- [Operation](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchhit--operation)

```tsx
const Operation = () => <SearchHit
    kind="operation"
    title="GET /api/v1/sites"
    href="https://docs.example.internal/guide"
    markdownHref="https://docs.example.internal/guide.md"
    snippet="使用 <mark>sitehub</mark> 发布站点"
    crumbs={['文档', '指南']}
    kindLabel="接口"
    operation={{ method: 'GET', path: '/api/v1/sites' }} />;
```

- [Without Breadcrumbs](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-searchhit--without-breadcrumbs)

```tsx
const WithoutBreadcrumbs = () => <SearchHit
    kind="page"
    title="发布指南"
    href="https://docs.example.internal/guide"
    markdownHref="https://docs.example.internal/guide.md"
    snippet=""
    crumbs={[]}
    kindLabel="页面" />;
```
