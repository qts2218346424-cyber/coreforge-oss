import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMobileDiagnosticsReport } from './mobileDiagnosticsReport.ts'

test('标准触控在线移动端获得 A+ 满分', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 390,
    viewportHeight: 844,
    dpr: 3,
    touchSupported: true,
    online: true,
    oledEnabled: true,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: true,
  })
  assert.equal(res.score, 100)
  assert.equal(res.grade, 'A+')
  assert.ok(res.items.every((it) => it.ok))
})

test('离线状态扣分并标注离线模式', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 390,
    viewportHeight: 844,
    dpr: 2,
    touchSupported: true,
    online: false,
    oledEnabled: false,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: false,
  })
  assert.equal(res.score, 85)
  assert.equal(res.grade, 'A')
  assert.equal(res.items.find((i) => i.key === 'network')?.ok, false)
})

test('过窄视口触发视口告警并降级分数', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 260,
    viewportHeight: 420,
    dpr: 2,
    touchSupported: true,
    online: true,
    oledEnabled: false,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: false,
  })
  assert.equal(res.items.find((i) => i.key === 'viewport')?.ok, false)
  assert.equal(res.grade, 'A')
})

test('离线且窄屏降级为 B 级', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 240,
    viewportHeight: 360,
    dpr: 1,
    touchSupported: false,
    online: false,
    oledEnabled: false,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: false,
  })
  assert.equal(res.grade, 'B')
})

test('OLED、省流与减弱动效状态条目准确反映', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 412,
    viewportHeight: 915,
    dpr: 2.6,
    touchSupported: true,
    online: true,
    oledEnabled: true,
    dataSaverActive: true,
    reducedMotion: true,
    standalonePwa: false,
  })
  assert.equal(res.items.find((i) => i.key === 'oled')?.value, '已开启')
  assert.equal(res.items.find((i) => i.key === 'saver')?.value, '生效中')
  assert.equal(res.items.find((i) => i.key === 'motion')?.value, '已开启')
})

test('负数或 0 视口值不抛错且安全钳位', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: -100,
    viewportHeight: Number.NaN,
    dpr: 0,
    touchSupported: true,
    online: true,
    oledEnabled: false,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: false,
  })
  assert.ok(res.items.find((i) => i.key === 'viewport')?.value.startsWith('0 × 0'))
})

test('textReport 包含健康分、评级与全部检查项', () => {
  const res = buildMobileDiagnosticsReport({
    viewportWidth: 390,
    viewportHeight: 844,
    dpr: 3,
    touchSupported: true,
    online: true,
    oledEnabled: false,
    dataSaverActive: false,
    reducedMotion: false,
    standalonePwa: true,
  })
  assert.ok(res.textReport.includes('100 分'))
  assert.ok(res.textReport.includes('A+'))
  assert.ok(res.textReport.includes('主屏幕独立 App'))
})
