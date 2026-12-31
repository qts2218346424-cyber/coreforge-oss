/**
 * 移动端网络质量与离线提示横幅判定引擎（纯函数）
 */

export type MobileNetworkQuality = 'online' | 'slow' | 'offline'

export interface MobileNetworkStatus {
  quality: MobileNetworkQuality
  showBanner: boolean
  title: string
  detail: string
}

export function evaluateMobileNetwork(input: {
  isOnline: boolean
  effectiveType?: string
  rttMs?: number
}): MobileNetworkStatus {
  if (!input.isOnline) {
    return {
      quality: 'offline',
      showBanner: true,
      title: '当前处于离线模式',
      detail: '已缓存页面与草稿仍可继续浏览，联网后自动恢复同步',
    }
  }
  const eff = String(input.effectiveType || '').trim().toLowerCase()
  const rtt = Number.isFinite(input.rttMs) ? Math.max(0, input.rttMs!) : 0
  if (eff === 'slow-2g' || eff === '2g' || rtt >= 900) {
    return {
      quality: 'slow',
      showBanner: true,
      title: '当前网络较慢',
      detail: '已为你优先保留本地交互，提交与保存可能需要更长时间',
    }
  }
  return {
    quality: 'online',
    showBanner: false,
    title: '网络已连接',
    detail: '',
  }
}
