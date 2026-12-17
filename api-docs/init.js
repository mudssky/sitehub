/**
 * 使用相对契约地址，可挂载到任意目录前缀；不注入站点 origin 或代理。
 * Agent / MCP 在本地主机名下也必须显式禁用，避免把契约上传到外部服务。
 * 主题与系统字体由本地 theme.css 提供，不加载 Scalar 字体服务。
 */
Scalar.createApiReference('#app', {
  url: './openapi.yaml',
  withDefaultFonts: false,
  agent: { disabled: true },
  mcp: { disabled: true },
  telemetry: false,
  showDeveloperTools: 'never',
  hideClientButton: true,
  theme: 'none',
  layout: 'modern',
  documentDownloadType: 'yaml',
  persistAuth: false,
  defaultOpenAllTags: false,
})
