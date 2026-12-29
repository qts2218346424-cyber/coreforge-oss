export interface FocusAudioPreset {
  id: string
  name: string
  scene: string
  recommendedMinutes: number
  recommendedVolume: number
  tip: string
}

export const FOCUS_AUDIO_PRESETS: FocusAudioPreset[] = [
  {
    id: 'deep-quiz',
    name: '深夜刷题',
    scene: '低频柔和雨声 + 轻音量',
    recommendedMinutes: 45,
    recommendedVolume: 0.45,
    tip: '隔离环境杂音，保持 45 分钟整套模拟题专注力。',
  },
  {
    id: 'math-proof',
    name: '高数推导',
    scene: '纯净白噪音 + 极轻底噪',
    recommendedMinutes: 60,
    recommendedVolume: 0.35,
    tip: '减少旋律干扰，专注长链公式演算与中值定理构造。',
  },
  {
    id: 'english-morning',
    name: '英语晨读',
    scene: '清晨微风/咖啡馆背景',
    recommendedMinutes: 30,
    recommendedVolume: 0.4,
    tip: '唤醒大脑状态，配合单词速刷与长难句精析。',
  },
  {
    id: 'politics-recite',
    name: '政治背诵',
    scene: '稳态环境声 + 记忆窗口',
    recommendedMinutes: 40,
    recommendedVolume: 0.35,
    tip: '40 分钟分段背诵，定时自动静音提示阶段复述。',
  },
  {
    id: 'exam-calm',
    name: '考前冥想',
    scene: '舒缓自然声 + 呼吸放松',
    recommendedMinutes: 15,
    recommendedVolume: 0.5,
    tip: '降低焦虑与心率，15 分钟结束后自动静音休息。',
  },
]

export function clampAudioVolume(volume: number): number {
  const num = Number(volume)
  if (!Number.isFinite(num)) return 0.5
  return Math.round(Math.max(0, Math.min(1, num)) * 100) / 100
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function recommendPresetByHour(hour: number): FocusAudioPreset {
  const h = ((Math.floor(Number(hour) || 0) % 24) + 24) % 24
  if (h >= 6 && h < 10) return FOCUS_AUDIO_PRESETS[2] // 英语晨读
  if (h >= 10 && h < 14) return FOCUS_AUDIO_PRESETS[1] // 高数推导
  if (h >= 14 && h < 18) return FOCUS_AUDIO_PRESETS[3] // 政治背诵
  if (h >= 18 && h < 22) return FOCUS_AUDIO_PRESETS[0] // 深夜刷题
  return FOCUS_AUDIO_PRESETS[4] // 考前冥想/助眠
}
