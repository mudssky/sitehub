<!-- source: sitehub release  -->

# RevisionLabel

标识发布的源码版本时使用；不用于完整历史（改用 ReleaseTimeline）。

## Import

```tsx
import { RevisionLabel } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| dirty | boolean | true |  | Whether the source tree had uncommitted changes. |
| releaseId | string | true |  | Release identifier used as a fallback. |
| revision | string \| undefined | false |  | Short source revision, if available. |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-revisionlabel--default)

```tsx
const Default = () => <RevisionLabel revision="a1b2c3d" releaseId="1234567890abcdef" dirty={false} />;
```

- [Dirty](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-revisionlabel--dirty)

```tsx
const Dirty = () => <RevisionLabel revision="a1b2c3d" releaseId="1234567890abcdef" dirty />;
```

- [Fallback](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-revisionlabel--fallback)

```tsx
const Fallback = () => <RevisionLabel revision={undefined} releaseId="1234567890abcdef" dirty={false} />;
```
