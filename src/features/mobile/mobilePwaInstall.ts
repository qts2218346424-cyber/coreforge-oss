/**
 * 移动端 PWA 添加到主屏幕平台检测与静默期引擎（纯函数）
 */

export type PwaInstallPlatform = 'ios_safari' | 'android_chromium' | 'standalone' | 'other'

export const PWA_DISMISS_STORAGE_KEY = 'coreforge_pwa_prompt_dismissed_at_v1'

export function detectPwaInstallPlatform(input: {
  userAgent: string
  isStandalone?: boolean
}): PwaInstallPlatform {
  if (input.isStandalone) return 'standalone'
  const ua = String(input.userAgent || '').toLowerCase()
  const isIos = /iphone|ipad|ipod/.test(ua)
  const isSafari = isIos && /safari/.test(ua) && !/crios|fxios|edgios|micromessenger/.test(ua)
  if (isSafari) return 'ios_safari'
  if (/android/.test(ua) && /chrome|chromium|edga|samsungbrowser/.test(ua)) {
    return 'android_chromium'
  }
  return 'other'
}

export function shouldShowPwaInstallPrompt(input: {
  platform: PwaInstallPlatform
  dismissedAtMs?: number | null
  nowMs?: number
  cooldownDays?: number
}): boolean {
  if (input.platform === 'standalone' || input.platform === 'other') return false
  const dismissed = input.dismissedAtMs
  if (dismissed === null || dismissed === undefined || !Number.isFinite(dismissed) || dismissed <= 0) {
    return true
  }
  const now = Number.isFinite(input.nowMs) ? input.nowMs! : Date.now()
  const days = Number.isFinite(input.cooldownDays) && input.cooldownDays! > 0 ? input.cooldownDays! : 7
  return now - dismissed >= days * 86400 * 1000
}

export function buildPwaInstallInstruction(platform: PwaInstallPlatform): {
  title: string
  steps: string[]
} {
  if (platform === 'ios_safari') {
    return {
      title: '添加到 iPhone 主屏幕，像原生 App 一样秒开',
      steps: ['1. 点击 Safari 底部工具栏「分享」图标', '2. 下滑选择「添加到主屏幕」即可'],
    }
  }
  if (platform === 'android_chromium') {
    return {
      title: '安装到手机桌面，全屏沉浸刷题',
      steps: ['1. 点击下方「立即安装」或浏览器菜单', '2. 选择「安装应用 / 添加到主屏幕」'],
    }
  }
  return { title: '', steps: [] }
}
