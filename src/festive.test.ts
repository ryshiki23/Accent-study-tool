import { describe, expect, it } from 'vitest'
import { festiveCat, isBirthday } from './festive'

describe('誕生日（日本時間の 0 時で切り替わる）', () => {
  it.each([
    ['2026-12-06T14:59:00Z', false], // 12/6 23:59 JST
    ['2026-12-06T15:00:00Z', true], // 12/7 0:00 JST
    ['2026-12-07T14:59:00Z', true], // 12/7 23:59 JST
    ['2026-12-07T15:00:00Z', false], // 12/8 0:00 JST
    ['2027-12-07T05:00:00Z', true], // 来年も
  ])('%s → %s', (iso, expected) => {
    expect(isBirthday(new Date(iso))).toBe(expected)
  })
})

describe('誕生日の猫', () => {
  it('16×16、パーティー帽（頭のてっぺんに金色）', () => {
    const g = festiveCat('normal')
    expect(g).toHaveLength(16)
    expect(g[0][7]).toBe('#F6C445')
  })
})
