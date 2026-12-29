import { useMemo, useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronUp, Copy, Download, ShieldCheck, XCircle } from 'lucide-react'
import type { AppSettings } from '../../services/api'
import {
  buildSettingsDiagnosticsMarkdown,
  evaluateSettingsDiagnostics,
  type DiagnosticCheckStatus,
} from '../../utils/settingsDiagnostics'

interface SettingsDiagnosticsCardProps {
  settings: AppSettings | null
  vaultConfigured: boolean
  aiConfigured: boolean
  proxy: string
  examProfileConfigured: boolean
  examProfileSummary: string
  isStandalone: boolean
}

export default function SettingsDiagnosticsCard({
  settings,
  vaultConfigured,
  aiConfigured,
  proxy,
  examProfileConfigured,
  examProfileSummary,
  isStandalone,
}: SettingsDiagnosticsCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const report = useMemo(
    () =>
      evaluateSettingsDiagnostics({
        vaultConfigured,
        aiConfigured,
        endpointCount: settings?.ai?.endpoints?.length ?? 0,
        proxyConfigured: Boolean(proxy && proxy.trim()),
        examProfileConfigured,
        examProfileSummary,
        isStandalone,
        rawSettings: settings,
      }),
    [settings, vaultConfigured, aiConfigured, proxy, examProfileConfigured, examProfileSummary, isStandalone]
  )

  const renderIcon = (status: DiagnosticCheckStatus) => {
    if (status === 'ok') return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
    if (status === 'warn') return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
    return <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
  }

  const handleCopy = async () => {
    const md = buildSettingsDiagnosticsMarkdown(report)
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // 忽略剪贴板权限异常
    }
  }

  const handleDownload = () => {
    const md = buildSettingsDiagnosticsMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `CoreForge脱敏诊断快照_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bento-card rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                  配置完整性自检与脱敏排障快照
                </span>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                  就绪度 {report.readinessPercent}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                正常 {report.okCount} · 提示 {report.warnCount} · 缺失 {report.missingCount} · 导出快照自动脱敏不含任何密钥
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已复制' : '复制脱敏快照'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              导出 MD
            </button>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              {expanded ? '收起' : '查看明细'}
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${report.readinessPercent}%` }}
          />
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {report.checks.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 flex items-start gap-2"
              >
                {renderIcon(item.status)}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</div>
                  {item.suggestion && (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                      建议：{item.suggestion}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <pre className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-900 text-slate-200 p-3 text-[11px] overflow-x-auto max-h-48">
            {JSON.stringify(report.redactedSummary, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
