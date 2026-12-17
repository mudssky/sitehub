<!-- source: sitehub release  -->

# GET /version

构建信息

## Responses

### 200

构建时注入的版本信息

#### application/json

Schema: object

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| commit | string | true | 源码提交；未知为 unknown。 |
| date | string | true | 构建时间（RFC 3339，来自 SOURCE\_DATE\_EPOCH）；未知为 unknown。 |
| version | string | true | 发布版本；本地构建为 dev。 |
