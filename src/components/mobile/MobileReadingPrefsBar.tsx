import { useEffect, useState } from 'react'
import { Type } from 'lucide-react'
import {
  buildMobileReadingCssVars,
  loadMobileReadingPrefs,
  saveMobileReadingPrefs,
  stepMobileFontScale,
  type MobileLineHeight,
  type MobileReadingPrefs,
} from '../../features/mobile/mobileReadingPrefs'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

const SCALE_LABELS = {
  sm: '小',
  base: '标准',
  lg: '大',
  xl: '特大',
} as const

const LH_OPTIONS: Array<{ id: MobileLineHeight; label: string }> = [
  { id: 'compact', label: '紧凑' },
  { id: 'normal', label: '舒适' },
  { id: 'relaxed', label: '宽松' },
]

/**
 * 移动端阅读字号与行距调节卡片（即时预览 + 全局 CSS 变量持久化）
 */
export default function MobileReadingPrefsBar() {
  const [prefs, setPrefs] = useState<MobileReadingPrefs>(() => loadMobileReadingPrefs())

  useEffect(() => {
    const vars = buildMobileReadingCssVars(prefs)
    if (typeof document !== 'undefined') {
      for (const [k, v] of Object.entries(vars)) {
        document.documentElement.style.setProperty(k, v)
      }
    }
    saveMobileReadingPrefs(prefs)
  }, [prefs])

  const vars = buildMobileReadingCssVars(prefs)

  return (
    <section
      aria-label="移动端阅读排版偏好"
      className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#161922]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-zinc-100">
          <Type className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          阅读字号与行距偏好
        </span>
        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          当前：{SCALE_LABELS[prefs.fontScale]}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/5">
          <button
            type="button"
            disabled={prefs.fontScale === 'sm'}
            onClick={() => {
              triggerSafeHaptic('light', true)
              setPrefs((p) => ({ ...p, fontScale: stepMobileFontScale(p.fontScale, -1) }))
            }}
            className="min-h-[40px] min-w-[44px] cursor-pointer rounded-lg px-2.5 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            A-
          </button>
          <span className="min-w-[42px] text-center text-xs font-semibold text-slate-600 dark:text-zinc-300">
            {SCALE_LABELS[prefs.fontScale]}
          </span>
          <button
            type="button"
            disabled={prefs.fontScale === 'xl'}
            onClick={() => {
              triggerSafeHaptic('light', true)
              setPrefs((p) => ({ ...p, fontScale: stepMobileFontScale(p.fontScale, 1) }))
            }}
            className="min-h-[40px] min-w-[44px] cursor-pointer rounded-lg px-2.5 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            A+
          </button>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/5">
          {LH_OPTIONS.map((opt) => {
            const active = prefs.lineHeight === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerSafeHaptic('light', true)
                  setPrefs((p) => ({ ...p, lineHeight: opt.id }))
                }}
                className={`min-h-[40px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232736] dark:text-zinc-100'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <p
        style={{
          fontSize: `calc(14px * ${vars['--cf-mobile-read-scale']})`,
          lineHeight: vars['--cf-mobile-read-lh'],
        }}
        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-slate-700 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-300"
      >
        排版预览：把核心知识点拆解成高频考点与错因闭环，每天稳步推进一点点。
      </p>
    </section>
  )
}
