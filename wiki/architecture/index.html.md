<!-- source: sitehub release  -->

# 架构

- [运行时组装与 HTTP 边界](https://mudssky.github.io/sitehub/wiki/architecture/runtime/) - 定位 serve 的依赖组装顺序与启动告警、Host 分流、认证中间件、探针语义、后台 worker 集合与优雅关闭顺序。
- [SQLite 状态与文件代次](https://mudssky.github.io/sitehub/wiki/architecture/storage/) - 数据库与文件存储的职责边界：状态表全景、三种代次不可混用、current/content 指针语义，以及 finishProcessing 晋升事务与失败恢复。


## Backlinks

- [代码 Wiki](/sitehub/wiki/)
