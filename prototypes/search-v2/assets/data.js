/*
 * 原型示例数据。形状贴近父任务 design.md 的接口：
 * - sites[]：站点登记 + sitehub.json 声明的 sections + 当前版本（GET /api/v1/sites）
 * - sites[].releases[]：发布记录（GET /api/v1/sites/{site}/releases）；by 是上传 token 的名称（admin token 显示 admin），公开接口不返回 token 前缀
 * - documents[]：Meilisearch documents 索引里的文档（GET /api/v1/search 的命中项，未含高亮）；组件的 when 是「什么时候用」，
 *   正式实现取组件描述首句，用于分区 llms.txt 的组件清单
 * 时间以 NOW 为基准计算相对时间，保证截图稳定。
 */
window.SITEHUB = {
  now: '2026-10-13T15:00:00+08:00',
  baseDomain: 'docs.example.internal',
  publicUrl: 'https://docs.example.internal',
  defaultPreset: 'ui-kit',
  presets: [
    { name: 'ui-kit', label: 'ui-kit', note: '中性灰底、蓝色主操作' },
    { name: 'duty-desk', label: '值班台', note: '灰绿纸面、石板墨' },
  ],

  sites: [
    {
      name: 'lifeops-dev',
      title: 'lifeops 开发文档',
      description: '设计讲解、组件目录与 API 文档，一次发布，三处版本一致。',
      tags: ['lifeops'],
      sections: [
        { path: '/', type: 'starlight', title: '设计讲解', docs: 52, description: '管理端的设计决定与实现讲解' },
        { path: '/storybook/', type: 'storybook', title: '组件目录', docs: 41, description: '@lifeops/ui 组件的用法、props 与 story' },
        { path: '/api-docs/', type: 'openapi', title: 'API 文档', docs: 55, spec: '/api-docs/openapi.yaml', description: 'lifeops Core 的 HTTP 接口' },
      ],
      current: 'r-0192f3a1',
      indexStatus: 'indexed',
      releases: [
        { id: 'r-0192f3a1', revision: 'a41c9e2', dirty: false, message: '组件目录补 props 表', publishedAt: '2026-10-13T13:12:00+08:00', indexStatus: 'indexed', files: 2184, bytes: 19293798, docs: 148, by: 'CI 发布' },
        { id: 'r-0192ee40', revision: '7d03b5f', dirty: true, message: '本地预览：深色模式截图', publishedAt: '2026-10-13T09:40:00+08:00', indexStatus: 'indexed', files: 2179, bytes: 19168220, docs: 146, by: '本地发布' },
        { id: 'r-0192e9b7', revision: '7d03b5f', dirty: false, message: '设计讲解：主题与 token', publishedAt: '2026-10-12T22:05:00+08:00', indexStatus: 'indexed', files: 2179, bytes: 19160004, docs: 146, by: 'CI 发布' },
        { id: 'r-0192e5c2', revision: '3be1180', dirty: false, message: 'API 文档拆分 Habit schema', publishedAt: '2026-10-12T17:31:00+08:00', indexStatus: 'failed', indexError: 'openapi：/api-docs/openapi.yaml 第 214 行引用的 #/components/schemas/Habit 不存在', files: 2171, bytes: 19011370, docs: 0, by: 'CI 发布' },
        { id: 'r-0192d0aa', revision: '91fa0c4', dirty: false, message: '首次发布', publishedAt: '2026-10-11T10:02:00+08:00', indexStatus: 'indexed', files: 2098, bytes: 18350921, docs: 131, by: '本地发布' },
      ],
    },
    {
      name: 'ui-kit',
      title: 'ui-kit 组件目录',
      description: '跨项目组件与主题契约。组件只读 --ui-* 变量，外观由各项目主题决定。',
      tags: ['组件库'],
      sections: [{ path: '/', type: 'storybook', title: '组件目录', docs: 34, description: '跨项目 React 组件与主题契约' }],
      current: 'r-0192f0d3',
      indexStatus: 'indexed',
      releases: [
        { id: 'r-0192f0d3', revision: 'd8274c1', dirty: false, message: 'tokens：补 controlHeight', publishedAt: '2026-10-13T11:20:00+08:00', indexStatus: 'indexed', files: 412, bytes: 6082311, docs: 34, by: 'CI 发布' },
        { id: 'r-0192d9e1', revision: '3870257', dirty: false, message: 'monorepo 拆包', publishedAt: '2026-10-11T19:44:00+08:00', indexStatus: 'indexed', files: 398, bytes: 5871022, docs: 31, by: 'CI 发布' },
      ],
    },
    {
      name: 'xdl-docs',
      title: 'xdl 使用文档',
      description: '命令行下载工具：安装、配置与命令参考。',
      tags: ['命令行工具'],
      sections: [{ path: '/', type: 'starlight', title: '文档', docs: 27, description: '安装、配置与命令参考' }],
      current: 'r-0192c411',
      indexStatus: 'indexed',
      releases: [
        { id: 'r-0192c411', revision: 'f19a2d0', dirty: false, message: '命令参考：xdl get', publishedAt: '2026-10-08T16:03:00+08:00', indexStatus: 'indexed', files: 233, bytes: 3120554, docs: 27, by: 'CI 发布' },
      ],
    },
    {
      name: 'sitehub-api',
      title: 'sitehub API',
      description: '发布、站点、搜索与主题接口；OpenAPI 3.1 契约。',
      tags: ['sitehub', '自托管'],
      sections: [{ path: '/', type: 'openapi', title: 'API 参考', docs: 23, spec: '/openapi.yaml', description: '发布、站点、搜索与主题接口' }],
      current: 'r-0192f2b8',
      indexStatus: 'indexing',
      releases: [
        { id: 'r-0192f2b8', revision: '55d6d58', dirty: false, message: '补 /themes 与 /search', publishedAt: '2026-10-13T14:51:00+08:00', indexStatus: 'indexing', files: 6, bytes: 412870, docs: 0, by: 'CI 发布' },
        { id: 'r-0192ef11', revision: 'b178ab0', dirty: false, message: '发布接口初稿', publishedAt: '2026-10-13T10:15:00+08:00', indexStatus: 'indexed', files: 6, bytes: 398112, docs: 19, by: 'CI 发布' },
      ],
    },
    {
      name: 'ops-handbook',
      title: '运维手册',
      description: '家里服务器的接入、备份与证书续期记录。',
      tags: ['自托管'],
      sections: [{ path: '/', type: 'html', title: '全部页面', docs: 18, description: '未声明分区，整站按通用 HTML 提取' }],
      manifest: false,
      current: 'r-0192a7f0',
      indexStatus: 'indexed',
      releases: [
        { id: 'r-0192a7f0', revision: 'c02e6b1', dirty: false, message: '备份：VACUUM INTO 快照', publishedAt: '2026-10-02T21:30:00+08:00', indexStatus: 'indexed', files: 64, bytes: 842113, docs: 18, by: '本地发布' },
      ],
    },
    {
      name: 'mcphub-docs',
      title: 'MCPHub 文档',
      description: '自建 MCP 能力平面：工具注册、鉴权与调用约定。',
      tags: ['自托管', 'Agent'],
      sections: [
        { path: '/', type: 'starlight', title: '指南', docs: 21, description: '接入、注册工具与鉴权' },
        { path: '/api/', type: 'openapi', title: '管理 API', docs: 0, spec: '/api/openapi.json', description: 'MCPHub 管理接口' },
      ],
      current: 'r-0192f1c9',
      indexStatus: 'failed',
      indexError: 'sitehub.json：sections[1].spec 指向的 /api/openapi.json 不在产物中。修正清单后重新发布，或运行 sitehub release reindex mcphub-docs。',
      fallbackRelease: 'r-0192b3d4',
      releases: [
        { id: 'r-0192f1c9', revision: 'e7a0c55', dirty: false, message: '加入管理 API 文档', publishedAt: '2026-10-13T12:08:00+08:00', indexStatus: 'failed', indexError: 'sitehub.json：sections[1].spec 指向的 /api/openapi.json 不在产物中', files: 301, bytes: 4410923, docs: 0, by: 'CI 发布' },
        { id: 'r-0192b3d4', revision: '0c9d1e2', dirty: false, message: '工具注册指南', publishedAt: '2026-10-05T18:22:00+08:00', indexStatus: 'indexed', files: 288, bytes: 4215870, docs: 21, by: 'CI 发布' },
      ],
    },
  ],

  /* 搜索文档：kind ∈ page | heading | component | operation；hierarchy 不含站点（站点由 site 字段给出）。 */
  documents: [
    // lifeops-dev / 设计讲解（starlight）
    { site: 'lifeops-dev', section: '/', kind: 'page', path: '/design/theme/', title: '主题与 token', hierarchy: ['设计', '主题与 token'], content: '管理端只用一套语义颜色名：paper、panel、ink、rule 与三种信号色。主题切换只改 html 上的 data-theme，组件不重新渲染；深色模式提亮信号色，纸面与墨色互换。' },
    { site: 'lifeops-dev', section: '/', kind: 'heading', path: '/design/theme/', anchor: 'dark-mode', title: '深色模式切换', hierarchy: ['设计', '主题与 token', '深色模式切换'], content: '首帧前的内联脚本读取 localStorage 里的主题偏好，缺省时跟随系统；这样刷新时不会先闪一下浅色。' },
    { site: 'lifeops-dev', section: '/', kind: 'heading', path: '/design/theme/', anchor: 'type-scale', title: '字号阶梯', hierarchy: ['设计', '主题与 token', '字号阶梯'], content: '页面只用 caption、meta、label、body、item、title、page、metric 这几档，不写任意字号；选档时只判断这是什么文字。' },
    { site: 'lifeops-dev', section: '/', kind: 'page', path: '/design/buttons/', title: '按钮层级', hierarchy: ['设计', '按钮层级'], content: '每屏最多一个墨色主按钮（Button variant="primary"）；次要操作用描边按钮，危险操作只在确认弹窗里出现红色。' },
    { site: 'lifeops-dev', section: '/', kind: 'page', path: '/guides/publish/', title: '发布开发文档站', hierarchy: ['指南', '发布开发文档站'], content: 'CI 构建三个产物后合并到一个目录，根目录放 sitehub.json 声明 section，再用 sitehub publish 上传；发布成功后搜索索引自动更新。' },
    { site: 'lifeops-dev', section: '/', kind: 'heading', path: '/guides/publish/', anchor: 'rollback', title: '回滚到上一版本', hierarchy: ['指南', '发布开发文档站', '回滚到上一版本'], content: 'sitehub release rollback lifeops-dev 会激活上一个 ready 版本；激活只更新数据库指针，没有空窗期，索引随后重建。' },
    // lifeops-dev / 组件目录（storybook）
    { site: 'lifeops-dev', section: '/storybook/', kind: 'component', path: '/storybook/?path=/docs/inputs-button--docs', title: 'Button', when: '需要触发一个操作时用；每屏最多一个主按钮，危险操作放进确认弹窗。', hierarchy: ['Inputs', 'Button'], content: '主操作、次操作与危险操作三种层级；loading 时保留按钮宽度，避免布局跳动。Props：variant、size、loading、disabled、icon。' },
    { site: 'lifeops-dev', section: '/storybook/', kind: 'component', path: '/storybook/?path=/docs/today-checkinbutton--docs', title: 'CheckinButton', when: 'Today 列表里给行动打卡时用，按行动类型自动选择一键完成或打开抽屉。', hierarchy: ['Today', 'CheckinButton'], content: '打卡按钮：check 一键完成，duration 与 count 打开底部抽屉。触控目标不小于 44px。Props：action、onCheckin。' },
    { site: 'lifeops-dev', section: '/storybook/', kind: 'component', path: '/storybook/?path=/docs/theme-themetoggle--docs', title: 'ThemeToggle', when: '需要让用户切换浅色、深色或跟随系统时用。', hierarchy: ['Theme', 'ThemeToggle'], content: '切换浅色、深色与跟随系统；偏好写入 localStorage，主题只改 data-theme 属性。Props：value、onChange。' },
    { site: 'lifeops-dev', section: '/storybook/', kind: 'component', path: '/storybook/?path=/docs/feedback-receipttoast--docs', title: 'ReceiptToast', when: '一次操作完成后需要回执与撤销入口时用，不用于错误提示。', hierarchy: ['Feedback', 'ReceiptToast'], content: '打卡后的回执：行动名、+XP、+Coin、连续天数与撤销按钮，几秒后收进最近操作。' },
    // lifeops-dev / API 文档（openapi）
    { site: 'lifeops-dev', section: '/api-docs/', kind: 'operation', method: 'POST', path: '/api-docs/#tag/checkins/POST/api/v1/checkins', title: '/api/v1/checkins', hierarchy: ['Checkins', '记录一次打卡'], content: '为行动追加一条打卡事件，返回 Core 计算后的 XP、Coin 与连续天数。请求体：actionId、value、occurredAt。' },
    { site: 'lifeops-dev', section: '/api-docs/', kind: 'operation', method: 'DELETE', path: '/api-docs/#tag/checkins/DELETE/api/v1/checkins/{id}', title: '/api/v1/checkins/{id}', hierarchy: ['Checkins', '撤销打卡'], content: '追加一条撤销事件，不删除原事件；回执上的撤销按钮调用此接口。' },
    { site: 'lifeops-dev', section: '/api-docs/', kind: 'operation', method: 'GET', path: '/api-docs/#tag/preferences/GET/api/v1/preferences/theme', title: '/api/v1/preferences/theme', hierarchy: ['Preferences', '读取主题偏好'], content: '返回账号级主题偏好（preset、mode），用于跨设备同步；浏览器本地偏好优先。' },
    // ui-kit（storybook）
    { site: 'ui-kit', section: '/', kind: 'component', path: '/?path=/docs/react-button--docs', title: 'Button', hierarchy: ['react', 'Button'], content: '不依赖第三方 UI 库的按钮；颜色只读 --ui-primary、--ui-on-primary 等变量，外观由使用方主题决定。Props：variant、size、asChild。' },
    { site: 'ui-kit', section: '/', kind: 'component', path: '/?path=/docs/react-copybutton--docs', title: 'CopyButton', hierarchy: ['react', 'CopyButton'], content: '复制文本到剪贴板，成功后图标变为对勾并读出「已复制」。Props：value、label。' },
    { site: 'ui-kit', section: '/', kind: 'component', path: '/?path=/docs/react-segmentedcontrol--docs', title: 'SegmentedControl', hierarchy: ['react', 'SegmentedControl'], content: '两到五个互斥选项，键盘左右键切换；常用于视图切换，如按站点分组与混排。Props：options、value、onChange。' },
    { site: 'ui-kit', section: '/', kind: 'page', path: '/?path=/docs/tokens-theme--docs', title: '主题契约', hierarchy: ['tokens', '主题契约'], content: '契约是名字：颜色名、字号档位名、圆角名。项目可以直接用默认主题，也可以按同一套名字给出自己的取值。' },
    // xdl-docs（starlight）
    { site: 'xdl-docs', section: '/', kind: 'page', path: '/start/install/', title: '安装', hierarchy: ['开始', '安装'], content: '下载对应平台的二进制放进 PATH，或用 go install 安装；运行 xdl version 确认。' },
    { site: 'xdl-docs', section: '/', kind: 'heading', path: '/start/config/', anchor: 'token', title: '配置访问 token', hierarchy: ['开始', '配置', '配置访问 token'], content: '需要登录的来源从环境变量 XDL_TOKEN 或 --token-file 读取 token，不写进配置文件。' },
    { site: 'xdl-docs', section: '/', kind: 'page', path: '/reference/get/', title: 'xdl get', hierarchy: ['命令参考', 'xdl get'], content: '下载单个地址或列表文件；--jobs 控制并发，--theme 设置进度条主题（plain、compact）。' },
    // sitehub-api（openapi）
    { site: 'sitehub-api', section: '/', kind: 'operation', method: 'POST', path: '/#tag/releases/POST/api/v1/sites/{site}/releases', title: '/api/v1/sites/{site}/releases', hierarchy: ['Releases', '上传并发布新版本'], content: '请求体为 tar.gz，查询参数 revision、dirty、message、activate；超过上传上限返回 413，与当前版本相同返回 unchanged。' },
    { site: 'sitehub-api', section: '/', kind: 'operation', method: 'POST', path: '/#tag/releases/POST/api/v1/sites/{site}/releases/{id}/activate', title: '/api/v1/sites/{site}/releases/{id}/activate', hierarchy: ['Releases', '激活指定版本'], content: '把站点当前版本指向该 release，用于回滚；激活后重新建立搜索索引。需要 site:<name>:publish 或 admin 作用域。' },
    { site: 'sitehub-api', section: '/', kind: 'operation', method: 'GET', path: '/#tag/search/GET/api/v1/search', title: '/api/v1/search', hierarchy: ['Search', '聚合搜索'], content: '参数 q、site、section、kind、limit、offset；返回高亮片段与层级。Meilisearch 不可用时返回 503。' },
    { site: 'sitehub-api', section: '/', kind: 'operation', method: 'GET', path: '/#tag/themes/GET/api/v1/themes', title: '/api/v1/themes', hierarchy: ['Themes', '列出主题预设'], content: '返回部署方配置的主题预设名称与默认预设；预设的 CSS 变量由 /themes.css 提供。' },
    { site: 'sitehub-api', section: '/', kind: 'page', path: '/#tag/releases', title: 'Releases', hierarchy: ['Releases'], content: '上传、激活与查询发布记录。激活即更新数据库指针，回滚是一次更新，没有文件系统切换。' },
    // ops-handbook（html，无 sitehub.json）
    { site: 'ops-handbook', section: '/', kind: 'page', path: '/backup.html', title: '备份与恢复', hierarchy: ['备份与恢复'], content: '每晚对 sitehub 的 data_dir 做快照；SQLite 用 VACUUM INTO 生成一致副本，再与 releases 目录一起同步到 NAS。' },
    { site: 'ops-handbook', section: '/', kind: 'heading', path: '/backup.html', anchor: 'restore', title: '恢复 sitehub 数据目录', hierarchy: ['备份与恢复', '恢复 sitehub 数据目录'], content: '停服务，替换 data_dir，启动后运行 sitehub release reindex --all 重建搜索索引。' },
    { site: 'ops-handbook', section: '/', kind: 'page', path: '/certs.html', title: '证书续期', hierarchy: ['证书续期'], content: '泛域名证书由 Caddy 用 DNS 验证自动续期；*.docs.example.internal 与门户共用一张证书。' },
    // mcphub-docs（当前版本索引失败，结果来自上一版本）
    { site: 'mcphub-docs', section: '/', kind: 'page', path: '/guides/register/', title: '注册工具', hierarchy: ['指南', '注册工具'], content: '在 MCPHub 注册一个 MCP server 后，所有客户端通过同一个地址发现它的工具；token 与主题等配置不在客户端重复填写。', stale: true },
    { site: 'mcphub-docs', section: '/', kind: 'heading', path: '/guides/register/', anchor: 'auth', title: '为工具配置访问 token', hierarchy: ['指南', '注册工具', '为工具配置访问 token'], content: 'token 存在 MCPHub 的 secret 里，调用时注入请求头；客户端配置里只写 MCPHub 地址。', stale: true },
  ],
};
