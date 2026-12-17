<!-- source: sitehub release  -->

# GET /healthz

存活探针

进程能处理请求即 200，不检查下游。

## Responses

### 200

存活

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| status | string enum(ok) | true |  |
