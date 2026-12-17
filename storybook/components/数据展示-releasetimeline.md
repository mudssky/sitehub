<!-- source: sitehub release  -->

# ReleaseTimeline

展示连续发布记录时使用；不用于当前版本事实（改用 Facts）。

## Import

```tsx
import { ReleaseTimeline } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| framed | boolean | false | false | 使用详情面板外框。 |
| items | ReleaseTimelineItem\[\] | true |  | 按时间顺序排列的版本。 |
| showSite | boolean | false | false | 使用侧栏动态样式。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-releasetimeline--default)

```tsx
const Default = () => <ReleaseTimeline
    items={[
      {
        id: 'release-12345678',
        revision: 'abc12345',
        dirty: false,
        createdAt: '2026-10-17T08:00:00Z',
        indexState: 'indexed',
        message: '更新文档',
        current: true,
      },
    ]} />;
```

- [Failed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-releasetimeline--failed)

```tsx
const Failed = () => <ReleaseTimeline
    items={[
      {
        id: 'release-12345678',
        dirty: true,
        createdAt: '2026-10-17T08:00:00Z',
        indexState: 'failed',
        failedNote: '索引处理失败',
        pruned: true,
      },
    ]}
    framed />;
```

- [Feed](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-releasetimeline--feed)

```tsx
const Feed = () => <ReleaseTimeline
    items={[
      {
        id: 'release-12345678',
        dirty: true,
        createdAt: '2026-10-17T08:00:00Z',
        site: { name: 'docs', title: '文档', href: '/sites/docs' },
        indexState: 'failed',
        message: '更新文档',
      },
    ]}
    showSite />;
```

- [Indexing](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-releasetimeline--indexing)

```tsx
const Indexing = () => <ReleaseTimeline
    items={[
      {
        id: 'release-indexing',
        dirty: false,
        createdAt: '2026-10-17T08:00:00Z',
        indexState: 'indexing',
      },
    ]} />;
```
