/**
 * 移动端 7 日水平周历条纯计算引擎
 */

export interface WeekDayCell {
  isoDate: string
  dayNum: number
  weekdayLabel: string
  isToday: boolean
  isWeekend: boolean
}

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function buildMobileWeekDays(
  anchorDate: Date,
  weekOffset = 0,
  todayDate: Date = new Date()
): WeekDayCell[] {
  const base = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate())
  const dayOfWeek = base.getDay() // 0=周日, 1=周一...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const safeOffset = Number.isFinite(weekOffset) ? Math.trunc(weekOffset) : 0
  base.setDate(base.getDate() + diffToMonday + safeOffset * 7)

  const todayIso = toIsoDate(todayDate)
  const cells: WeekDayCell[] = []
  for (let i = 0; i < 7; i += 1) {
    const cur = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)
    cells.push({
      isoDate: toIsoDate(cur),
      dayNum: cur.getDate(),
      weekdayLabel: WEEKDAY_LABELS[i],
      isToday: toIsoDate(cur) === todayIso,
      isWeekend: i >= 5,
    })
  }
  return cells
}

export function formatMobileWeekRange(days: ReadonlyArray<WeekDayCell>): string {
  if (days.length === 0) return ''
  const first = days[0].isoDate.split('-')
  const last = days[days.length - 1].isoDate.split('-')
  if (first.length < 3 || last.length < 3) return ''
  return `${Number(first[1])}月${Number(first[2])}日 – ${Number(last[1])}月${Number(last[2])}日`
}
