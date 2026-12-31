import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Copy, ShieldCheck, AlertTriangle } from 'lucide-react'
import { buildMobileDiagnosticsReport } from '../../features/mobile/mobileDiagnosticsReport'

export default function MobileDiagnosticsCard() {
  const [copied, setCopied] = useState(false)

  const report = useMemo(() => {
    const isBrowser = typeof window !== 'undefined'
    const ds = isBrowser ? document.documentElement.dataset : {}
    const standalone =
      isBrowser &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches
    return buildMobileDiagnosticsReport({
      viewportWidth: isBrowser ? window.innerWidth : 390,
      viewportHeight: isBrowser ? window.innerHeight : 844,
      dpr: isBrowser ? window.devicePixelRatio || 1 : 1,
      touchSupported:
        isBrowser && ('ontouchstart' in window || navigator.maxTouchPoints > 0),
      online: isBrowser ? navigator.onLine : true,
      oledEnabled: ds.mobileOled === 'true',
      dataSaverActive: ds.mobileDataSaver === 'true',
      reducedMotion: ds.mobileReducedMotion === 'true',
      standalonePwa: standalone,
    })
  }, [])

  const handleCopy = () => {
    navigator.clipboard?.writeText?.(report.textReport)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-xs space-y-3"
      aria-label="移动端适配实时自检"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>移动端适配自检</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold font-mono">
          {report.score}分 · {report.grade}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-1.5">
        {report.items.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50/90 dark:bg-slate-800/60 text-[11px]"
          >
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
              {item.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              )}
              {item.label}
            </span>
            <span className="font-mono text-slate-800 dark:text-slate-100 truncate">
              {item.value}
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="w-full min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span>已复制自检报告</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>复制自检报告</span>
          </>
        )}
      </button>
    </div>
  )
}
