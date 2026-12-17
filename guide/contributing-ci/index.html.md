<!-- source: sitehub release  -->

# 贡献代码与 CI

在仓库根目录完成依赖与工具准备后，提交前运行：

终端窗口

```


pnpm qa
```

该入口先串行构建 md-shell 资源，再执行格式、lint、脚本、Go race、生成物和前端等质量门。不要直接用内部 `qa:run` 绕过资源准备，也不要通过跳过检查或增加超时处理失败。

## PR 会执行哪些检查

CI 有两条质量 lane：`qa` 覆盖项目质量检查，`publish-action` 在独立临时实例中验证发布 action 与重复发布的 unchanged 行为。镜像验证由独立的 `image` job 执行。

| 改动范围 | PR 质量 lane |
|---|---|
| 仅 `web/src/**`、`apps/dev-docs/src/**` 内的改动 | `qa`；`publish-action` 可按范围跳过 |
| 后端、API、脚本、发布 action、md-shell、配置、锁文件，或未知路径 | 两条 lane 全量 |

qa-only 依赖干净检出与 dist 占位，且发布 fixture 不读取或构建这两处源码。若改变 fixture 的依赖，应同时复核范围规则。它只缩小质量 lane，不跳过镜像验证。

原有忽略项仅为 `.trellis/**`、`.agents/**`、`.claude/**`、`.codex/**`；只改这些路径的 PR 不创建此 CI run。不要把 README、AGENTS 或普通 docs 加进忽略项，它们仍参与检查。范围无法可靠判断时全量执行，配置非法时失败。

同仓 PR 可以发布绑定完整源 SHA 的候选镜像，但不部署测试环境。fork PR 跳过全部 job，跳过不代表已通过质量验证。

## 合入 main 后会发生什么

main 只复用符合来源与范围条件、确实执行成功的 PR 检查。PR 中范围外的绿色 job 壳不能当作测试证据：例如 qa-only PR 没有实际执行 `publish-action`，main 必须补跑该 lane。查看日志中的范围、复用理由和实际步骤，不只看 job 颜色。

正常 FF 合并保留 PR 的完整源 SHA。若存在同源候选，main 可晋升同一 digest，省去再次构建；仍会重新拉取正式 digest，检查源码 revision、非 root 与完整冒烟，并生成本次 main run 的新 delivery，再按部署策略交付测试环境。候选缺失时执行完整构建、冒烟和发布，不能用旧候选或 PR delivery 代替。

## 定时运行与耗时判断

每日 UTC 20:45 的自然 schedule 执行全部质量 lane 和本地镜像冒烟，不发布、晋升或部署；手动运行也不授予发布或部署权限。手动成功不能代替自然 schedule 的观察。

镜像 metrics 记录 image 脚本内部阶段，未执行阶段为 `null`。它不含外部晋升 action、排队、整个 workflow 或部署耗时，因此单个 image 总时长不能证明整体收益。比较性能时应保留源提交、事件、attempt、缓存与并发条件，并分别观察排队、实际执行、总墙钟和部署。

本页解释当前实现合同，不代表自然运行、多轮性能样本等验收已全部完成。源码入口为 `.gitea/workflows/ci.yml`、`.gitea/ci-scope.json`；配置与本地复现细节见仓库 `docs/ci.md`。
