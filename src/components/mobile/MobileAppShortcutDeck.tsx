import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpenCheck,
  FileEdit,
  LayoutGrid,
  MessageCircle,
  Network,
  RotateCcw,
  Timer,
} from 'lucide-react'
import {
  DEFAULT_MOBILE_APP_SHORTCUTS,
  loadShortcutUsage,
  rankMobileShortcuts,
  recordShortcutHit,
  saveShortcutUsage,
  type ShortcutUsageMap,
} from '../../features/mobile/mobileAppShortcuts'

function renderIcon(id: string) {
  if (id === 'quiz') return <BookOpenCheck className="w-4 h-4 text-indigo-600" />
  if (id === 'editor') return <FileEdit className="w-4 h-4 text-sky-600" />
  if (id === 'pomodoro') return <Timer className="w-4 h-4 text-amber-600" />
  if (id === 'retest') return <RotateCcw className="w-4 h-4 text-rose-600" />
  if (id === 'chat') return <MessageCircle className="w-4 h-4 text-emerald-600" />
  return <Network className="w-4 h-4 text-violet-600" />
}

export default function MobileAppShortcutDeck() {
  const navigate = useNavigate()
  const [usage, setUsage] = useState<ShortcutUsageMap>(() => loadShortcutUsage())

  const shortcuts = useMemo(
    () => rankMobileShortcuts(DEFAULT_MOBILE_APP_SHORTCUTS, usage),
    [usage],
  )

  const handleLaunch = (id: string, path: string) => {
    const next = recordShortcutHit(usage, id)
    setUsage(next)
    saveShortcutUsage(next)
    navigate(path)
  }

  return (
    <section
      className="md:hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-slate-900/90 p-3 shadow-xs space-y-2.5"
      aria-label="移动端常用功能快捷入口"
    >
      <div className="flex items-center gap-1.5 px-0.5 text-xs font-bold text-slate-800 dark:text-slate-100">
        <LayoutGrid className="w-3.5 h-3.5 text-indigo-500" />
        <span>常用快捷启动</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {shortcuts.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleLaunch(item.id, item.path)}
            className="min-h-[56px] p-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
          >
            {renderIcon(item.id)}
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
