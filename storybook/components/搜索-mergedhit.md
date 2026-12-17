<!-- source: sitehub release  -->

# MergedHit

展示同一页面的主命中和额外标题命中时使用；站点标题与分组使用 HitGroup，不用于获取结果。

## Import

```tsx
import { HitGroup, MergedHit, SearchHit } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| children | ReactNode | false |  | 该页面的额外 SearchHit；直接输出 li。 |
| collapsible | boolean | false | true | 是否允许折叠额外命中，默认开启。 |
| defaultOpen | boolean \| undefined | false | false | 初始展开状态。 |
| moreCount | number | false |  | 按钮展示的额外命中数，默认取 children 数量。 |
| onOpenChange | ((open: boolean) =&gt; void) \| undefined | false |  | 展开状态变更通知。 |
| open | boolean \| undefined | false |  | 受控展开状态。 |
| primaryHit | ReactElement&lt;SearchHitProps&gt; | true |  | 页面合并时始终可见的主 SearchHit。 |

## Stories

- [Collapsed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--collapsed)

```tsx
const Collapsed = () => <ol className="hits">
    <MergedHit primaryHit={hit('主题指南', '/docs/theme')}>{hit('颜色变量', '/docs/theme#color', 'heading')}</MergedHit>
</ol>;
```

- [Controlled](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--controlled)

```tsx
const Controlled = () => (
  <ol className="hits">
    <ControlledHit />
  </ol>
);
```

- [Expanded](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--expanded)

```tsx
const Expanded = () => <ol className="hits">
    <MergedHit primaryHit={hit('主题指南', '/docs/theme')} defaultOpen>{hit('颜色变量', '/docs/theme#color', 'heading')}</MergedHit>
</ol>;
```

- [Non Collapsible](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--non-collapsible)

```tsx
const NonCollapsible = () => <ol className="hits">
    <MergedHit primaryHit={hit('主题指南', '/docs/theme')} collapsible={false}>{hit('颜色变量', '/docs/theme#color', 'heading')}</MergedHit>
</ol>;
```

- [Two Pages In One Site](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--two-pages-in-one-site)

```tsx
const TwoPagesInOneSite = () => (
  <HitGroup title="开发文档" count={4}>
    <MergedHit primaryHit={primaryHit}>{children}</MergedHit>
    <MergedHit primaryHit={hit('安装指南', '/docs/install')}>
      {hit('安装步骤', '/docs/install#steps', 'heading')}
    </MergedHit>
  </HitGroup>
);
```

- [Zero Additional Hits](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%90%9C%E7%B4%A2-mergedhit--zero-additional-hits)

```tsx
const ZeroAdditionalHits = () => <ol className="hits">
    <MergedHit primaryHit={hit('主题指南', '/docs/theme')}>{null}</MergedHit>
</ol>;
```
