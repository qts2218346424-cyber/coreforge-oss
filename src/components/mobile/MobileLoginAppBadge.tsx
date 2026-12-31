import { Smartphone } from 'lucide-react'

/**
 * 移动端登录页底部原生 App 体验与免缩放提示胶囊
 */
export default function MobileLoginAppBadge() {
  return (
    <div className="mt-3 flex items-center justify-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-medium text-slate-600 shadow-2xs backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 md:hidden">
      <Smartphone className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
      <span>已开启移动端防缩放与键盘自适应 · 可添加到主屏幕</span>
    </div>
  )
}
