import { useRef } from 'react'
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import {
  formatAudioVolumePct,
  toggleMuteVolume,
} from '../../features/mobile/mobileAudioControls'
import { triggerSafeHaptic } from '../../features/mobile/mobileToastQueue'

export interface MobileAudioControlBarProps {
  trackTitle?: string
  isPlaying: boolean
  volume: number
  onTogglePlay: () => void
  onPrev: () => void
  onNext: () => void
  onVolumeChange: (nextVolume: number) => void
}

/**
 * 移动端自习声场吸底迷你控制条（自动避让底部导航栏，全 40px+ 触控热区）
 */
export default function MobileAudioControlBar({
  trackTitle,
  isPlaying,
  volume,
  onTogglePlay,
  onPrev,
  onNext,
  onVolumeChange,
}: MobileAudioControlBarProps) {
  const lastNonZeroRef = useRef(volume > 0 ? volume : 0.6)
  if (volume > 0) lastNonZeroRef.current = volume

  if (!trackTitle) return null
  const isMuted = volume <= 0

  return (
    <div
      aria-label="移动端自习声场迷你控制条"
      className="fixed inset-x-3 bottom-[calc(var(--cf-mobile-bottom-offset,4.25rem)+0.5rem)] z-30 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/85 bg-white/92 px-3 py-2 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#161923]/92 md:hidden"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-bold text-slate-900 dark:text-zinc-100">{trackTitle}</div>
        <div className="text-[10px] text-slate-500 tabular-nums dark:text-zinc-400">
          {isPlaying ? '正在播放' : '已暂停'} · 音量 {formatAudioVolumePct(volume)}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            onPrev()
          }}
          aria-label="上一首"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-slate-700 active:scale-95 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          <SkipBack className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('medium', true)
            onTogglePlay()
          }}
          aria-label={isPlaying ? '暂停播放' : '继续播放'}
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl bg-slate-900 text-white active:scale-95 dark:bg-indigo-600"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            onNext()
          }}
          aria-label="下一首"
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-slate-700 active:scale-95 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          <SkipForward className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            triggerSafeHaptic('light', true)
            const res = toggleMuteVolume(volume, lastNonZeroRef.current)
            lastNonZeroRef.current = res.lastNonZero
            onVolumeChange(res.volume)
          }}
          aria-label={isMuted ? '取消静音' : '静音'}
          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-slate-600 active:scale-95 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-white/10"
        >
          {isMuted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
