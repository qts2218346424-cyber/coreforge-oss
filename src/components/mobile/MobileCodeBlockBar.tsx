import { Check, Copy, Type, WrapText } from 'lucide-react'
import {
  describeCodeLength,
  getMobileCodeFontLabel,
  type MobileCodeFontSize,
} from '../../features/mobile/mobileCodeBlockPrefs'

export interface MobileCodeBlockBarProps {
  language: string
  lineCount: number
  wrap: boolean
  fontSize: MobileCodeFontSize
  copied: boolean
  onToggleWrap: () => void
  onCycleFontSize: () => void
  onCopy: () => void
}

export default function MobileCodeBlockBar({
  language,
  lineCount,
  wrap,
  fontSize,
  copied,
  onToggleWrap,
  onCycleFontSize,
  onCopy,
}: MobileCodeBlockBarProps) {
  return (
    <div
      className="md:hidden flex items-center justify-between gap-1.5 bg-[#11161d] border-b border-slate-800/80 px-2.5 py-1.5 select-none"
      aria-label="移动端代码块阅读工具条"
    >
      <span className="text-[10px] text-slate-400 truncate font-mono">
        {language} · {describeCodeLength(lineCount)}
      </span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          aria-pressed={wrap}
          onClick={onToggleWrap}
          className={`min-h-[30px] px-2 rounded-md text-[10px] font-medium inline-flex items-center gap-1 border transition-colors cursor-pointer ${
            wrap
              ? 'bg-indigo-600/90 border-indigo-500 text-white'
              : 'bg-slate-800/80 border-slate-700 text-slate-300'
          }`}
        >
          <WrapText className="w-3 h-3" />
          <span>{wrap ? '已换行' : '换行'}</span>
        </button>

        <button
          type="button"
          onClick={onCycleFontSize}
          aria-label="切换代码字号"
          className="min-h-[30px] px-2 rounded-md text-[10px] font-medium inline-flex items-center gap-1 border border-slate-700 bg-slate-800/80 text-slate-300 cursor-pointer"
        >
          <Type className="w-3 h-3" />
          <span>{getMobileCodeFontLabel(fontSize)}</span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          aria-label="复制全部代码"
          className="min-h-[30px] px-2 rounded-md text-[10px] font-medium inline-flex items-center gap-1 border border-slate-700 bg-slate-800/80 text-slate-200 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
