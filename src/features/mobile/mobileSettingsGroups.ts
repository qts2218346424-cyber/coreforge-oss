export interface MobileSettingsNavItem {
  id: string
  label: string
  keywords: string[]
  badge?: string
  adminOnly?: boolean
}

export interface BuildSettingsNavOptions {
  isAdmin: boolean
  includeMobileGuide?: boolean
  includeDeveloper?: boolean
}

export function buildSettingsNavItems(options: BuildSettingsNavOptions): MobileSettingsNavItem[] {
  const items: MobileSettingsNavItem[] = [
    {
      id: 'student',
      label: '备考偏好',
      keywords: ['备考', '头像', '主题', '护眼', '宠物', '提醒', 'student', 'theme', 'pet'],
    },
    {
      id: 'doctor',
      label: '环境体检',
      keywords: ['体检', '诊断', '智能体', '代理', 'doctor', 'diagnostics', 'ai'],
    },
  ]

  if (options.includeMobileGuide) {
    items.push({
      id: 'mobile',
      label: '跨端指南',
      keywords: ['手机', '平板', '二维码', '跨端', 'mobile', 'pwa', 'qr'],
    })
  }

  if (options.includeDeveloper && options.isAdmin) {
    items.push({
      id: 'developer',
      label: '深度定制',
      keywords: ['开发者', '自定义', '插件', '接口', 'developer', 'api', 'custom'],
      badge: 'Pro',
      adminOnly: true,
    })
  }

  if (options.isAdmin) {
    items.push({
      id: 'system',
      label: '系统底座',
      keywords: ['系统', '模型', '存储', '管理员', 'system', 'admin', 'server'],
      adminOnly: true,
    })
  }

  return items
}

export function filterSettingsNavItems(
  items: readonly MobileSettingsNavItem[],
  keyword: string,
): MobileSettingsNavItem[] {
  const normalized = String(keyword ?? '').trim().toLowerCase()
  if (!normalized) return [...items]
  return items.filter((item) => {
    if (item.label.toLowerCase().includes(normalized)) return true
    if (item.id.toLowerCase().includes(normalized)) return true
    return item.keywords.some((kw) => kw.toLowerCase().includes(normalized))
  })
}

export function resolveActiveSettingsNavIndex(
  items: readonly MobileSettingsNavItem[],
  activeId: string,
): number {
  const idx = items.findIndex((item) => item.id === activeId)
  return idx >= 0 ? idx : 0
}
