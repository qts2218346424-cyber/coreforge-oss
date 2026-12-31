export interface MobileEnvSnapshot {
  viewportWidth: number
  viewportHeight: number
  dpr: number
  touchSupported: boolean
  online: boolean
  oledEnabled: boolean
  dataSaverActive: boolean
  reducedMotion: boolean
  standalonePwa: boolean
}

export interface MobileDiagnosticItem {
  key: string
  label: string
  value: string
  ok: boolean
}

export interface MobileDiagnosticsResult {
  score: number
  grade: 'A+' | 'A' | 'B'
  items: MobileDiagnosticItem[]
  textReport: string
}

export function buildMobileDiagnosticsReport(
  snapshot: MobileEnvSnapshot,
): MobileDiagnosticsResult {
  const vw = Number.isFinite(snapshot.viewportWidth)
    ? Math.max(0, Math.round(snapshot.viewportWidth))
    : 0
  const vh = Number.isFinite(snapshot.viewportHeight)
    ? Math.max(0, Math.round(snapshot.viewportHeight))
    : 0
  const dpr = Number.isFinite(snapshot.dpr)
    ? Math.max(1, Math.round(snapshot.dpr * 100) / 100)
    : 1

  const viewportOk = vw >= 320 && vh >= 480
  let score = 100
  if (!viewportOk) score -= 18
  if (!snapshot.online) score -= 15
  if (!snapshot.touchSupported) score -= 5
  if (snapshot.standalonePwa) score += 2
  score = Math.min(100, Math.max(0, score))

  const grade: 'A+' | 'A' | 'B' = score >= 95 ? 'A+' : score >= 82 ? 'A' : 'B'

  const items: MobileDiagnosticItem[] = [
    {
      key: 'viewport',
      label: '视口尺寸',
      value: `${vw} × ${vh} (@${dpr}x)`,
      ok: viewportOk,
    },
    {
      key: 'network',
      label: '网络状态',
      value: snapshot.online ? '在线畅通' : '离线模式',
      ok: snapshot.online,
    },
    {
      key: 'touch',
      label: '触控能力',
      value: snapshot.touchSupported ? '支持多点触控' : '未检测到触控',
      ok: snapshot.touchSupported,
    },
    {
      key: 'pwa',
      label: '运行形态',
      value: snapshot.standalonePwa ? '主屏幕独立 App' : '移动浏览器网页',
      ok: true,
    },
    {
      key: 'oled',
      label: 'OLED 纯黑',
      value: snapshot.oledEnabled ? '已开启' : '未开启',
      ok: true,
    },
    {
      key: 'saver',
      label: '省流模式',
      value: snapshot.dataSaverActive ? '生效中' : '标准画质',
      ok: true,
    },
    {
      key: 'motion',
      label: '减弱动效',
      value: snapshot.reducedMotion ? '已开启' : '完整动效',
      ok: true,
    },
  ]

  const textReport = [
    `CoreForge 移动端健康自检：${score} 分（${grade}）`,
    ...items.map((it) => `- ${it.label}：${it.value}`),
  ].join('\n')

  return { score, grade, items, textReport }
}
