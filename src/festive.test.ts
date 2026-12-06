import { describe, expect, it } from 'vitest'
import { festiveCat, isBirthday } from './festive'
import { studyToday } from './date'

describe('誕生日（日本時間・4 時で日付が変わる）', () => {
  it.each([
    ['2026-12-06T18:59:00Z', false], // 12/7 3:59 JST → まだ 12/6 扱い
    ['2026-12-06T19:00:00Z', true], // 12/7 4:00 JST
    ['2026-12-07T14:59:00Z', true], // 12/7 23:59 JST
    ['2026-12-07T18:59:00Z', true], // 12/8 3:59 JST → まだ 12/7 扱い
    ['2026-12-07T19:00:00Z', false], // 12/8 4:00 JST
    ['2027-12-07T05:00:00Z', true], // 来年も
  ])('%s → %s', (iso, expected) => {
    expect(isBirthday(studyToday(new Date(iso)))).toBe(expected)
  })
})

describe('誕生日の猫', () => {
  it('16×16、パーティー帽（頭のてっぺんに金色）', () => {
    const g = festiveCat('normal')
    expect(g).toHaveLength(16)
    expect(g[0][7]).toBe('#F6C445')
  })
})
