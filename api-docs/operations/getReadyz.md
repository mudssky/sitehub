<!-- source: sitehub release  -->

# GET /readyz

就绪探针

检查 SQLite 可写、data\_dir 可写（关键依赖，失败返回 503）与 Meilisearch（非关键，失败只把 status 记为 degraded）。 响应只有固定的状态字段，失败原因只写服务端日志。

## Responses

### 200

就绪（可能处于降级状态）

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| checks | object | true |  |
| status | string enum(ok, degraded, unavailable) | true | \`ok\` 全部正常；\`degraded\` 非关键依赖失败（仍接收流量）；\`unavailable\` 关键依赖失败（503）。 |

### 503

关键依赖不可用

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| checks | object | true |  |
| status | string enum(ok, degraded, unavailable) | true | \`ok\` 全部正常；\`degraded\` 非关键依赖失败（仍接收流量）；\`unavailable\` 关键依赖失败（503）。 |
