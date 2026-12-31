import { useState } from 'react'
import { Check, Share2 } from 'lucide-react'
import {
  buildMobileSharePayload,
  formatClipboardShareText,
  isNativeShareSupported,
} from '../../features/mobile/mobileShareSheet'

export interface MobileShareTriggerProps {
  title?: string
  path?: string
  noteSnippet?: string
}

export default function MobileShareTrigger({
  title,
  path,
  noteSnippet,
}: MobileShareTriggerProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const payload = buildMobileSharePayload({
      title,
      path: path ?? (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'),
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      noteSnippet,
    })

    if (isNativeShareSupported()) {
      try {
        await navigator.share(payload)
        return
      } catch {
        // user cancelled or share unavailable, fallback to clipboard
      }
    }

    try {
      await navigator.clipboard?.writeText?.(formatClipboardShareText(payload))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      aria-label="分享当前页面链接"
      className="md:hidden min-h-[34px] px-3 rounded-full border border-slate-200/90 dark:border-white/15 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-md inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-500" />
          <span className="text-emerald-600 dark:text-emerald-400">已复制链接</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>分享</span>
        </>
      )}
    </button>
  )
}
