export type MobileEmptyScene =
  | 'mistakes-due'
  | 'mistakes-all'
  | 'notes'
  | 'search'
  | 'flashcards'

export interface MobileEmptyPreset {
  scene: MobileEmptyScene
  title: string
  subtitle: string
  primaryLabel: string
}

const PRESETS: Record<MobileEmptyScene, Omit<MobileEmptyPreset, 'scene'>> = {
  'mistakes-due': {
    title: '今日到期错题已清空',
    subtitle: '复习节奏保持得很稳，可以切回全部错题继续巩固',
    primaryLabel: '查看全部错题',
  },
  'mistakes-all': {
    title: '还没有录入习题册错题',
    subtitle: '刷题遇到卡壳时，随时记录题号与错因方便间隔重做',
    primaryLabel: '刷新列表',
  },
  notes: {
    title: '当前目录暂无笔记',
    subtitle: '新建随手记或整理真题复盘，打造个人知识库',
    primaryLabel: '新建笔记',
  },
  search: {
    title: '未找到匹配结果',
    subtitle: '试试缩短关键词，或切换学科标签重新检索',
    primaryLabel: '清空检索词',
  },
  flashcards: {
    title: '今天没有待复习闪卡',
    subtitle: '可以休息片刻，或浏览全部卡片提前预热',
    primaryLabel: '浏览全部闪卡',
  },
}

export function getMobileEmptyPreset(
  scene: MobileEmptyScene,
  overrides?: Partial<Omit<MobileEmptyPreset, 'scene'>>,
): MobileEmptyPreset {
  const base = PRESETS[scene] ?? PRESETS.notes
  const pick = (overrideVal: string | undefined, fallback: string) => {
    const clean = typeof overrideVal === 'string' ? overrideVal.trim() : ''
    return clean || fallback
  }
  return {
    scene,
    title: pick(overrides?.title, base.title),
    subtitle: pick(overrides?.subtitle, base.subtitle),
    primaryLabel: pick(overrides?.primaryLabel, base.primaryLabel),
  }
}

export function resolveMistakeEmptyScene(statusFilter: string): MobileEmptyScene {
  return statusFilter === 'due' ? 'mistakes-due' : 'mistakes-all'
}
