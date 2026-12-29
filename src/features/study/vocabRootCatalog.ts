export type AffixKind = 'root' | 'prefix' | 'suffix'

export interface VocabRootExample {
  word: string
  gloss: string
  breakdown: string
}

export interface VocabRootEntry {
  id: string
  affix: string
  kind: AffixKind
  meaning: string
  origin: string
  examples: VocabRootExample[]
}

export const KAOYAN_VOCAB_ROOTS: readonly VocabRootEntry[] = [
  { id: 'r_spect', affix: 'spect / spic', kind: 'root', meaning: '看、观察', origin: '拉丁语', examples: [{ word: 'inspect', gloss: '检查，视察', breakdown: 'in(向内) + spect(看)' }, { word: 'perspective', gloss: '视角，观点', breakdown: 'per(穿透) + spect(看) + ive' }, { word: 'conspicuous', gloss: '显而易见的', breakdown: 'con(共同) + spic(看) + uous' }] },
  { id: 'r_dict', affix: 'dict / dic', kind: 'root', meaning: '说、宣称', origin: '拉丁语', examples: [{ word: 'contradict', gloss: '反驳，矛盾', breakdown: 'contra(相反) + dict(说)' }, { word: 'predict', gloss: '预测', breakdown: 'pre(提前) + dict(说)' }] },
  { id: 'r_duc', affix: 'duc / duct', kind: 'root', meaning: '引导、带来', origin: '拉丁语', examples: [{ word: 'deduce', gloss: '推断', breakdown: 'de(向下) + duc(引导)' }, { word: 'induce', gloss: '诱导，引起', breakdown: 'in(向内) + duc(引导)' }] },
  { id: 'r_fer', affix: 'fer', kind: 'root', meaning: '携带、承载', origin: '拉丁语', examples: [{ word: 'confer', gloss: '商讨，授予', breakdown: 'con(共同) + fer(带)' }, { word: 'defer', gloss: '推迟，顺从', breakdown: 'de(向下) + fer(带)' }] },
  { id: 'r_port', affix: 'port', kind: 'root', meaning: '运送、港口', origin: '拉丁语', examples: [{ word: 'portable', gloss: '便携的', breakdown: 'port(运) + able' }, { word: 'deport', gloss: '驱逐出境', breakdown: 'de(离开) + port(运)' }] },
  { id: 'r_tract', affix: 'tract', kind: 'root', meaning: '拉、拖', origin: '拉丁语', examples: [{ word: 'abstract', gloss: '抽象的，摘要', breakdown: 'abs(离开) + tract(拉)' }, { word: 'distract', gloss: '分散注意力', breakdown: 'dis(分开) + tract(拉)' }] },
  { id: 'r_vis', affix: 'vis / vid', kind: 'root', meaning: '看见', origin: '拉丁语', examples: [{ word: 'revise', gloss: '修订，复习', breakdown: 're(再) + vis(看)' }, { word: 'evident', gloss: '明显的', breakdown: 'e(出) + vid(看) + ent' }] },
  { id: 'r_scrib', affix: 'scrib / script', kind: 'root', meaning: '写', origin: '拉丁语', examples: [{ word: 'prescribe', gloss: '规定，开处方', breakdown: 'pre(预先) + scrib(写)' }, { word: 'manuscript', gloss: '手稿', breakdown: 'manu(手) + script(写)' }] },
  { id: 'r_vers', affix: 'vers / vert', kind: 'root', meaning: '转、改变', origin: '拉丁语', examples: [{ word: 'adverse', gloss: '不利的', breakdown: 'ad(向) + vers(转)' }, { word: 'controversial', gloss: '有争议的', breakdown: 'contro(反对) + vers(转)' }] },
  { id: 'r_press', affix: 'press', kind: 'root', meaning: '压、挤压', origin: '拉丁语', examples: [{ word: 'suppress', gloss: '压制，抑制', breakdown: 'sup(向下) + press(压)' }, { word: 'compress', gloss: '压缩', breakdown: 'com(共同) + press(压)' }] },
  { id: 'r_struct', affix: 'struct', kind: 'root', meaning: '建造、构建', origin: '拉丁语', examples: [{ word: 'construct', gloss: '构建', breakdown: 'con(共同) + struct(建)' }, { word: 'obstruct', gloss: '阻碍', breakdown: 'ob(对着) + struct(建)' }] },
  { id: 'r_grad', affix: 'grad / gress', kind: 'root', meaning: '走、步', origin: '拉丁语', examples: [{ word: 'degrade', gloss: '降级，退化', breakdown: 'de(向下) + grad(步)' }, { word: 'aggressive', gloss: '侵略性的，进取的', breakdown: 'ag(加强) + gress(走)' }] },
  { id: 'r_pel', affix: 'pel / puls', kind: 'root', meaning: '推动、驱使', origin: '拉丁语', examples: [{ word: 'compel', gloss: '强迫', breakdown: 'com(加强) + pel(推)' }, { word: 'repel', gloss: '排斥，击退', breakdown: 're(向后) + pel(推)' }] },
  { id: 'r_tend', affix: 'tend / tent / tens', kind: 'root', meaning: '伸展、趋向', origin: '拉丁语', examples: [{ word: 'contend', gloss: '竞争，声称', breakdown: 'con(共同) + tend(伸)' }, { word: 'intensive', gloss: '密集的，强化的', breakdown: 'in(加强) + tens(伸)' }] },
  { id: 'p_pre', affix: 'pre-', kind: 'prefix', meaning: '在……之前，预先', origin: '拉丁语', examples: [{ word: 'precede', gloss: '先于', breakdown: 'pre(前) + cede(走)' }, { word: 'precaution', gloss: '预防措施', breakdown: 'pre(前) + caution(小心)' }] },
  { id: 'p_sub', affix: 'sub-', kind: 'prefix', meaning: '在……下面，次级', origin: '拉丁语', examples: [{ word: 'subordinate', gloss: '下级的，从属的', breakdown: 'sub(下) + ordinate(顺序)' }, { word: 'subtle', gloss: '微妙的', breakdown: 'sub(下) + tle(织)' }] },
]

export function filterVocabRoots(
  query: string,
  kind: 'all' | AffixKind = 'all'
): VocabRootEntry[] {
  const q = String(query || '').trim().toLowerCase()
  return KAOYAN_VOCAB_ROOTS.filter((item) => {
    if (kind !== 'all' && item.kind !== kind) return false
    if (!q) return true
    const exText = item.examples.map((e) => `${e.word} ${e.gloss} ${e.breakdown}`).join(' ')
    return `${item.affix} ${item.meaning} ${exText}`.toLowerCase().includes(q)
  })
}

export function buildVocabRootsMarkdown(
  items: readonly VocabRootEntry[],
  title = '考研英语高频词根词缀速查记忆卡'
): string {
  const lines: string[] = [
    `# ${title}`,
    ``,
    `共收录 **${items.length}** 组高频词根/词缀。`,
    ``,
    `| 词根/词缀 | 类型 | 核心释义 | 高频派生例词与拆解 |`,
    `| :--- | :--- | :--- | :--- |`,
  ]
  const kindLabel: Record<AffixKind, string> = { root: '词根', prefix: '前缀', suffix: '后缀' }
  for (const item of items) {
    const exStr = item.examples.map((e) => `\`${e.word}\`（${e.gloss}：${e.breakdown}）`).join('<br/>')
    lines.push(`| **${item.affix}** | ${kindLabel[item.kind]} | ${item.meaning} | ${exStr} |`)
  }
  lines.push(``)
  return lines.join('\n')
}
