import { describe, expect, it } from 'vitest'
import { festivalOf, festiveCat } from './festive'

describe('季節テーマ（日本時間の 0 時で切り替わる）', () => {
  it.each([
    ['2026-11-30T14:59:00Z', null], // 11/30 23:59 JST
    ['2026-11-30T15:00:00Z', 'xmas'], // 12/1 0:00 JST
    ['2026-12-06T14:59:00Z', 'xmas'], // 12/6 23:59 JST
    ['2026-12-06T15:00:00Z', 'birthday'], // 12/7 0:00 JST
    ['2026-12-07T14:59:00Z', 'birthday'], // 12/7 23:59 JST
    ['2026-12-07T15:00:00Z', 'xmas'], // 12/8 0:00 JST
    ['2026-12-31T14:59:00Z', 'xmas'], // 12/31 23:59 JST
    ['2026-12-31T15:00:00Z', null], // 1/1 0:00 JST
    ['2027-12-07T05:00:00Z', 'birthday'], // 来年も
  ])('%s → %s', (iso, expected) => {
    expect(festivalOf(new Date(iso))).toBe(expected)
  })
})

describe('季節の猫', () => {
  it('誕生日はパーティー帽（頭のてっぺんに金色）', () => {
    const g = festiveCat('birthday', 'normal')
    expect(g).toHaveLength(16)
    expect(g[0][7]).toBe('#F6C445')
  })
  it('クリスマスはサンタ帽（白いぽんぽん）', () => {
    expect(festiveCat('xmas', 'normal')[0][11]).toBe('#FFFFFF')
  })
})
