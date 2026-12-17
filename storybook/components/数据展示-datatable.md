<!-- source: sitehub release  -->

# DataTable

展示有列标题的二维数据时使用；不用于键值事实（改用 Facts）。

## Import

```tsx
import { DataTable } from '@sitehub/ui';
```

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| caption | string | false |  | 可访问表格标题。 |
| stack | boolean | false | false | 窄屏堆叠显示。 |

## Stories

- [Default](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-datatable--default)

```tsx
const Default = () => <DataTable caption="分区">(<>
      <thead>
        <tr>
          <th scope="col">名称</th>
          <th scope="col">类型</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>指南</td>
          <td>starlight</td>
        </tr>
      </tbody>
    </>)</DataTable>;
```

- [Stack](https://mudssky.github.io/sitehub/storybook/?path=/story/%E6%95%B0%E6%8D%AE%E5%B1%95%E7%A4%BA-datatable--stack)

```tsx
const Stack = () => <DataTable caption="分区" stack>(<>
      <thead>
        <tr>
          <th scope="col">名称</th>
          <th scope="col">类型</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>指南</td>
          <td>starlight</td>
        </tr>
      </tbody>
    </>)</DataTable>;
```
