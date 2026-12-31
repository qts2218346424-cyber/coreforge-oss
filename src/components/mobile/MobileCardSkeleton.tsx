import { useMemo } from 'react'
import {
  buildMobileSkeletonBlocks,
  getSkeletonAnimationClass,
  type MobileSkeletonVariant,
} from '../../features/mobile/mobileSkeletonLayout'

export interface MobileCardSkeletonProps {
  variant?: MobileSkeletonVariant
  count?: number
  reducedMotion?: boolean
  hint?: string
}

export default function MobileCardSkeleton({
  variant = 'card',
  count = 3,
  reducedMotion = false,
  hint,
}: MobileCardSkeletonProps) {
  const blocks = useMemo(() => buildMobileSkeletonBlocks(variant, count), [variant, count])
  const animCls = getSkeletonAnimationClass(reducedMotion)

  return (
    <div
      className={`md:hidden space-y-3 ${animCls}`}
      aria-hidden={!hint}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="h-6 w-32 rounded-full bg-slate-200/80 dark:bg-slate-700/60" />
        <div className="h-6 w-14 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
      </div>

      <div className="space-y-3">
        {blocks.map((block) => (
          <div
            key={block.id}
            style={{
              width: `${block.widthPercent}%`,
              height: `${block.heightPx}px`,
            }}
            className={`bg-slate-200/65 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/50 ${
              block.rounded === 'full'
                ? 'rounded-full'
                : block.rounded === 'md'
                  ? 'rounded-md'
                  : 'rounded-2xl'
            }`}
          />
        ))}
      </div>

      {hint && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
          {hint}
        </p>
      )}
    </div>
  )
}
