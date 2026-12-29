import { useMemo, useState } from 'react'
import { Award, Check, Copy, Download, Flame } from 'lucide-react'
import {
  buildPomodoroMilestoneMarkdown,
  evaluatePomodoroMilestones,
  type FocusLogLike,
} from '../../features/study/pomodoroMilestones'

interface PomodoroMilestoneCardProps {
  logs: FocusLogLike[]
}

const TARGET_PRESETS = [300, 600, 900, 1200]

export default function PomodoroMilestoneCard({ logs }: PomodoroMilestoneCardProps) {
  const [targetMinutes, setTargetMinutes] = useState(600)
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () => evaluatePomodoroMilestones(logs, targetMinutes),
    [logs, targetMinutes]
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPomodoroMilestoneMarkdown(report))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // 忽略剪贴板异常
    }
  }

  const handleDownload = () => {
    const md = buildPomodoroMilestoneMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `专注里程碑报告_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-slate-200/80 bg-white shadow-xs p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white shrink-0">
            <Award className="w-4 h-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900">专注里程碑与周目标</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <Flame className="w-3 h-3" />
                连续 {report.streakDays} 天
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              本周 {report.weekMinutes} / {report.weeklyTargetMinutes} 分钟（{report.weeklyPercent}%）· 已解锁 {report.unlockedCount}/{report.badges.length} 枚徽章
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TARGET_PRESETS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTargetMinutes(t)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                targetMinutes === t
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}m
            </button>
          ))}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
          >
            <Download className="w-3 h-3" />
            导出
          </button>
        </div>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-300"
          style={{ width: `${report.weeklyPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {report.badges.map((b) => (
          <div
            key={b.id}
            className={`rounded-xl border p-2.5 text-center space-y-1 ${
              b.unlocked
                ? 'border-amber-300 bg-amber-50/70 text-amber-900'
                : 'border-slate-200 bg-slate-50/70 text-slate-400'
            }`}
          >
            <div className="text-xs font-bold">{b.title}</div>
            <div className="text-[10px] font-mono">{b.thresholdMinutes}m</div>
          </div>
        ))}
      </div>
    </div>
  )
}
