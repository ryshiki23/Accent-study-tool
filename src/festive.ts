/*
 * 季節限定のホーム（Claude Design の festive.js を TS に移植）
 *   - 12/7：誕生日パーティー（部屋）。ケーキをタップするとろうそくが消えて窓の外に花火
 *   - それ以外の 12 月：クリスマスマーケット（雪・屋台・ツリー）
 * seaside と同じ作法：<canvas width="94" height="190"> に描き、CSS で拡大 + image-rendering: pixelated。
 *
 *   drawParty(ctx, fr, time, mood, blowFrame)
 *     blowFrame : ケーキをタップしたときの fr（未タップは null）。
 *                 タップ後 0–24 フレーム（3 秒）窓の外で花火、猫は happy でジャンプ、40 フレーム（5 秒）後にろうそくが再点灯
 *   drawMarket(ctx, fr, time, mood)
 *   festiveCat(kind, mood) → 16×16。等級に関係なく誕生日はパーティー帽 + 蝶ネクタイ、クリスマスはサンタ帽 + マフラー
 *   festivalOf(now)  → 'birthday' | 'xmas' | null（日本時間の暦の日付）
 *   CAKE_HIT         → ケーキのタップ領域（canvas 座標）
 */
import { paintSprite, type CatMood, type TimeOfDay } from './seaside'

type Cell = string | 0
type Grid = Cell[][]
type PartyMood = 'normal' | 'happy' | 'sad' | 'sleep'
export type Festival = 'birthday' | 'xmas'

const N = 16
const W = 94
const H = 190
const G = (): Grid => Array.from({ length: N }, () => Array<Cell>(N).fill(0))
function R(g: Grid, x: number, y: number, w: number, h: number, c: Cell) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < N && j >= 0 && j < N) g[j][i] = c
}
function P(g: Grid, pts: number[][], c: Cell) {
  for (const [x, y] of pts) if (x >= 0 && x < N && y >= 0 && y < N) g[y][x] = c
}
function outline(g: Grid, c: string): Grid {
  const o = g.map((r) => r.slice())
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (g[y][x]) continue
      if (
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          const X = x + dx
          const Y = y + dy
          return X >= 0 && X < N && Y >= 0 && Y < N && g[Y][X]
        })
      )
        o[y][x] = c
    }
  return o
}
const ZZ = [[13, 0], [14, 0], [15, 0], [14, 1], [13, 2], [14, 2], [15, 2]]
const CAT = {
  o: '#3A2E4F', f: '#FFF3E4', F: '#EBCFB4', st: '#F2994A', ear: '#F7A1B5', e: '#3A2E4F', n: '#E8708F', c: '#F7B3C2', w: '#FFFFFF',
  tear: '#8FD3F4', z: '#8C93B8', red: '#D9363E', redD: '#A8262F', green: '#2F8F5B', snow: '#FFFFFF', hatA: '#F27FA5', hatB: '#5AA9F0', hatC: '#F6C445', bow: '#F27FA5', bowD: '#C9507A',
}

/** 季節衣装の猫。xmas = サンタ帽 + マフラー、birthday = パーティー帽 + 蝶ネクタイ。等級に関係なく全員この衣装 */
export function festiveCat(kind: Festival, mood: CatMood): Grid {
  const g = G()
  const C = CAT
  R(g, 3, 4, 10, 1, C.f); R(g, 2, 5, 12, 7, C.f); P(g, [[2, 5], [13, 5], [2, 11], [13, 11]], 0)
  P(g, [[3, 2], [3, 3], [4, 3], [5, 3], [12, 2], [12, 3], [11, 3], [10, 3]], C.f); P(g, [[4, 3], [11, 3]], C.ear)
  P(g, [[7, 4], [8, 4], [7, 5], [8, 5], [5, 5], [10, 5]], C.st)
  R(g, 4, 12, 8, 3, C.f); P(g, [[6, 13], [7, 13], [8, 13], [9, 13]], C.w); P(g, [[7, 14], [8, 14]], C.F)
  P(g, [[12, 13], [13, 12], [13, 11], [14, 10]], C.st)
  if (kind === 'xmas') {
    R(g, 5, 3, 6, 1, C.snow) // 帽子の白いふち
    R(g, 6, 2, 5, 1, C.red); R(g, 7, 1, 4, 1, C.red); R(g, 9, 0, 2, 1, C.red)
    P(g, [[10, 2], [10, 1]], C.redD)
    P(g, [[11, 0], [11, 1]], C.snow) // ぽんぽん
    R(g, 4, 12, 8, 1, C.red); P(g, [[5, 12], [8, 12], [11, 12]], C.green) // マフラー
    P(g, [[9, 13], [9, 14]], C.red); P(g, [[10, 13]], C.redD); P(g, [[10, 14]], C.green)
  } else {
    R(g, 6, 3, 4, 1, C.hatA); R(g, 7, 2, 2, 1, C.hatB); R(g, 7, 1, 2, 1, C.hatA); P(g, [[7, 0], [8, 0]], C.hatC)
    P(g, [[9, 3]], '#D85A8A')
    P(g, [[6, 12], [9, 12], [6, 13], [9, 13]], C.bow); P(g, [[7, 12], [8, 12]], C.bowD) // 蝶ネクタイ
  }
  if (mood === 'normal') { P(g, [[5, 8], [5, 9], [10, 8], [10, 9]], C.e); P(g, [[4, 10], [11, 10]], C.c); P(g, [[7, 10], [8, 10]], C.n) }
  if (mood === 'happy') { P(g, [[4, 9], [5, 8], [6, 9], [9, 9], [10, 8], [11, 9]], C.e); P(g, [[4, 10], [11, 10]], C.c); P(g, [[7, 10], [8, 10], [7, 11], [8, 11]], C.n) }
  if (mood === 'sad') { P(g, [[5, 9], [6, 8], [10, 9], [9, 8]], C.e); P(g, [[4, 10], [4, 11]], C.tear); P(g, [[11, 10]], C.c); P(g, [[7, 10], [8, 10]], C.e) }
  if (mood === 'sleep' || mood === 'blink') { P(g, [[4, 9], [5, 9], [10, 9], [11, 9]], C.e); P(g, [[4, 10], [11, 10]], C.c); P(g, [[7, 10], [8, 10]], C.n) }
  const o = outline(g, C.o)
  if (mood === 'sleep') P(o, ZZ, C.z)
  return o
}

// ---------- 色ユーティリティ ----------
const hx = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const toHex = (a: number[]) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()
const mix = (a: string, b: string, t: number) => {
  const A = hx(a)
  const B = hx(b)
  return toHex(A.map((v, i) => v + (B[i] - v) * t))
}
const mul = (a: string, m: number[]) => toHex(hx(a).map((v, i) => v * m[i]))

interface Light {
  tint: [string, number] | null
  mul: number[]
  rim: [string, number] | null
  side: number
}

/** 時間帯の光。tint: 全体を寄せる色と割合 / mul: 明るさ / rim: 光が当たる側の縁の色と割合（side: 1 = 右, -1 = 左） */
const MARKET_LIGHTS: Record<TimeOfDay, Light> = {
  morning: { tint: ['#DCE6FF', 0.12], mul: [1, 1, 1], rim: ['#FFFFFF', 0.35], side: -1 },
  noon: { tint: null, mul: [1, 1, 1], rim: ['#FFFFFF', 0.25], side: 1 },
  evening: { tint: ['#FFE2C4', 0.06], mul: [0.97, 0.95, 0.93], rim: ['#FFC46E', 0.5], side: 1 },
}
const ROOM_LIGHTS: Record<TimeOfDay, Light> = {
  morning: { tint: ['#FFF1DC', 0.08], mul: [1, 1, 1], rim: ['#FFFFFF', 0.4], side: 1 },
  noon: { tint: null, mul: [1, 1, 1], rim: ['#FFFFFF', 0.3], side: 1 },
  evening: { tint: ['#FFE2C4', 0.06], mul: [0.97, 0.95, 0.93], rim: ['#FFC27A', 0.5], side: 1 },
}

function litSprite(g: Grid, L: Light): Grid {
  const O = CAT.o
  const Ww = g[0].length
  return g.map((row, y) =>
    row.map((c, x) => {
      if (!c) return 0
      let v = c
      if (L.tint) v = mix(v, L.tint[0], L.tint[1])
      v = mul(v, L.mul)
      if (L.rim && c !== O) {
        const nx = x + L.side
        const n = nx >= 0 && nx < Ww ? g[y][nx] : 0
        if (!n || n === O) v = mix(v, L.rim[0], L.rim[1])
      }
      return v
    }),
  )
}

type Fill = (x: number, y: number, w: number, h: number, c: string) => void
function F(ctx: CanvasRenderingContext2D): Fill {
  return (x, y, w, h, c) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
}
function disc(f: Fill, cx: number, cy: number, r: number, c: string) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * 0.6) f(cx + dx, cy + dy, 1, 1, c)
}
function zz(ctx: CanvasRenderingContext2D, x: number, y: number, fr: number, color: string) {
  const f = F(ctx)
  for (let i = 0; i < 2; i++) {
    const p = ((fr >> 1) + i * 10) % 20
    const X = x + (p >> 3)
    const Y = y - (p >> 1)
    ;[[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => f(X + a, Y + b, 1, 1, color))
  }
}
function bands(f: Fill, cols: string[], y0: number, h: number) {
  cols.forEach((c, i) => f(0, y0 + i * h, W, h, c))
  for (let i = 1; i < cols.length; i++) for (let x = i % 2; x < W; x += 2) f(x, y0 + i * h - 1, 1, 1, cols[i])
}
function sag(x0: number, y0: number, x1: number, y1: number, s: number, t: number) {
  return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * 4 * t * (1 - t)]
}

/** 形象の位置。seaside と同じ（吹き出し・カードの位置をそのまま使える） */
const CAT_POS = { x: 6, y: 86, scale: 2 }
function drawCat(ctx: CanvasRenderingContext2D, fr: number, kind: Festival, mood: PartyMood | 'party', light: Light, shadow: string) {
  let m: CatMood = mood === 'party' ? 'happy' : mood
  let dy = 0
  if (mood === 'normal' && fr % 32 < 2) m = 'blink'
  if (mood === 'happy') {
    const J = [0, -2, -4, -2, 0]
    const p = fr % 24
    dy = p < 5 ? J[p] : 0
  }
  if (mood === 'party') {
    const J = [0, -2, -4, -2, 0, 0, 0, 0]
    dy = J[fr % 8]
  }
  const f = F(ctx)
  ctx.globalAlpha = 0.28
  f(CAT_POS.x + 6, 117, 20, 1, shadow); f(CAT_POS.x + 9, 118, 14, 1, shadow)
  ctx.globalAlpha = 1
  paintSprite(ctx, litSprite(festiveCat(kind, m), light), CAT_POS.x, CAT_POS.y + dy, CAT_POS.scale)
  if (mood === 'sleep') zz(ctx, CAT_POS.x + 30, CAT_POS.y + 2, fr, '#FFFFFF')
}

interface Room {
  wall: string; stripe: string; sky: string[]; sun?: [number, number, string, string]; cloud?: 1; stars?: 1; moon?: [number, number]
  frame: string; frameD: string; curtain: string; curtainD: string; cloth: string; clothD: string
  floor: string; floorD: string; shadow: string; glow: 0 | 1
}
const RM: Record<TimeOfDay, Room> = {
  morning: { wall: '#FCEFE4', stripe: '#F6E2D4', sky: ['#BCD3F1', '#CCDCF2', '#E0E3EF', '#F2E4DC', '#F9E0CB'], sun: [80, 74, '#FFF6D8', '#FCE9C6'],
    frame: '#FFFFFF', frameD: '#E6D7CC', curtain: '#F4A7B9', curtainD: '#E48BA2', cloth: '#FFFFFF', clothD: '#EEDFE6',
    floor: '#B0836A', floorD: '#987058', shadow: '#5A3E44', glow: 0 },
  noon: { wall: '#FFF3DF', stripe: '#F9E5C9', sky: ['#5FA6E6', '#70AFE9', '#86BDEE', '#A2CDF2', '#BCDCF5'], sun: [82, 42, '#FFFBEA', '#D6ECFB'], cloud: 1,
    frame: '#FFFFFF', frameD: '#EAD9C2', curtain: '#F4A7B9', curtainD: '#E48BA2', cloth: '#FFFFFF', clothD: '#F0E2D4',
    floor: '#B88A6C', floorD: '#9E7459', shadow: '#5A4234', glow: 0 },
  evening: { wall: '#ECDDF0', stripe: '#E1D0EA', sky: ['#3E3D86', '#4E479A', '#6E55A2', '#9A66A8', '#C97FA8'], stars: 1, moon: [56, 44],
    frame: '#FBF6FF', frameD: '#D4C4E2', curtain: '#E894B0', curtainD: '#CF7799', cloth: '#FBF6FF', clothD: '#E2D4EC',
    floor: '#8E6A6C', floorD: '#775759', shadow: '#2E2440', glow: 1 },
}
const GLASS = { x: 51, y: 37, w: 37, h: 47 }
/** ケーキのタップ領域（canvas 座標。375 幅の画面では left 216 / top 392 / 128×80） */
export const CAKE_HIT = { x: 54, y: 98, w: 32, h: 20 }
const FLAGS = ['#F27FA5', '#F6C445', '#5AA9F0', '#5CC98A', '#B48CF0']
const CANDLES = [61, 67, 73]
const BURSTS: [number, number, number, string][] = [[0, 61, 50, '#FFD54A'], [5, 78, 58, '#F27FA5'], [9, 60, 68, '#6FE0F0'], [13, 76, 45, '#A6F07A'], [17, 69, 57, '#FFFFFF'], [20, 58, 46, '#F6A14A']]
/** タップ後、ろうそくが再点灯するまでのフレーム数（125ms × 40 = 5 秒） */
export const RELIGHT_FRAMES = 40

function inGlass(x: number, y: number) {
  return x >= GLASS.x && x < GLASS.x + GLASS.w && y >= GLASS.y && y < GLASS.y + GLASS.h
}

export function drawParty(ctx: CanvasRenderingContext2D, fr: number, time: TimeOfDay, mood: PartyMood, blowFrame: number | null) {
  const T = RM[time] || RM.evening
  const f = F(ctx)
  const age = blowFrame == null ? -1 : fr - blowFrame
  const lit = age < 0 || age >= RELIGHT_FRAMES
  ctx.clearRect(0, 0, W, H)
  // 壁
  f(0, 0, W, 118, T.wall)
  for (let x = 3; x < W; x += 6) f(x, 0, 2, 118, T.stripe)
  // 窓
  f(GLASS.x - 3, GLASS.y - 3, GLASS.w + 6, GLASS.h + 6, T.frame)
  f(GLASS.x - 3, GLASS.y + GLASS.h + 2, GLASS.w + 6, 1, T.frameD)
  T.sky.forEach((c, i) => f(GLASS.x, GLASS.y + i * 10, GLASS.w, i === T.sky.length - 1 ? GLASS.h - i * 10 : 10, c))
  for (let i = 1; i < T.sky.length; i++) for (let x = GLASS.x + (i % 2); x < GLASS.x + GLASS.w; x += 2) f(x, GLASS.y + i * 10 - 1, 1, 1, T.sky[i])
  if (T.sun) {
    const [x, y, c, g] = T.sun
    for (let dy = -6; dy <= 6; dy++)
      for (let dx = -6; dx <= 6; dx++) {
        const d = dx * dx + dy * dy
        const X = x + dx
        const Y = y + dy
        if (inGlass(X, Y) && d <= 30) f(X, Y, 1, 1, d <= 13 ? c : g)
      }
  }
  if (T.cloud)
    [[54, 52], [70, 64]].forEach(([x, y], i) => {
      const X = GLASS.x + (((x - GLASS.x) + (fr >> 4) + i * 9) % (GLASS.w + 10)) - 6
      for (let k = 0; k < 9; k++) if (inGlass(X + k, y)) f(X + k, y, 1, 1, '#FFFFFF')
      for (let k = 2; k < 6; k++) if (inGlass(X + k, y - 1)) f(X + k, y - 1, 1, 1, '#FFFFFF')
    })
  if (T.stars)
    [[55, 40], [63, 47], [80, 41], [84, 52], [58, 58], [74, 39], [66, 70]].forEach(([x, y], i) => {
      if (((fr >> 2) + i * 3) % 6 !== 0) f(x, y, 1, 1, '#FFF6D0')
    })
  if (T.moon) {
    const [x, y] = T.moon
    disc(f, x, y, 3, '#FFF6DE'); disc(f, x + 2, y - 1, 2, T.sky[0])
  }
  // 遠くの屋根
  for (let x = GLASS.x; x < GLASS.x + GLASS.w; x++) {
    const t = 76 + ((x * 7) % 5 === 0 ? -3 : 0) + (x % 11 < 5 ? -1 : 0)
    f(x, t, 1, GLASS.y + GLASS.h - t, time === 'evening' ? '#3A3570' : mix(T.sky[4], '#7C86B8', 0.45))
  }
  if (time === 'evening') for (let i = 0; i < 6; i++) f(GLASS.x + 3 + i * 6, 79 + (i % 2), 1, 1, '#FFE39A')
  // 花火
  if (age >= 0 && age < 26)
    BURSTS.forEach(([st, cx, cy, c]) => {
      const t = age - st
      if (t >= 0 && t < 3) {
        const y = Math.round(GLASS.y + GLASS.h - 2 - ((t + 1) * (GLASS.y + GLASS.h - 2 - cy)) / 3)
        if (inGlass(cx, y)) {
          f(cx, y, 1, 1, '#FFFFFF')
          if (inGlass(cx, y + 1)) f(cx, y + 1, 1, 2, mix(c, T.sky[2], 0.5))
        }
      }
      if (t >= 3 && t < 12) {
        const k = t - 3
        const r = Math.min(k + 1, 7) * 1.5
        const drop = k > 5 ? (k - 5) * 0.7 : 0
        if (k === 0) {
          f(cx - 1, cy - 1, 3, 3, '#FFFFFF')
          return
        }
        for (let a = 0; a < 12; a++) {
          if (k > 6 && a % 2) continue
          const ang = (a * Math.PI) / 6
          const x = Math.round(cx + Math.cos(ang) * r)
          const y = Math.round(cy + Math.sin(ang) * r + drop)
          if (inGlass(x, y)) {
            f(x, y, 1, 1, k > 7 ? mix(c, T.sky[1], 0.4) : c)
            if (k < 5 && inGlass(x, y + 1)) f(x, y + 1, 1, 1, mix(c, T.sky[1], 0.5))
          }
          const x2 = Math.round(cx + Math.cos(ang) * r * 0.55)
          const y2 = Math.round(cy + Math.sin(ang) * r * 0.55 + drop)
          if (k < 7 && inGlass(x2, y2)) f(x2, y2, 1, 1, mix(c, '#FFFFFF', 0.5))
        }
      }
    })
  f(GLASS.x + 18, GLASS.y, 1, GLASS.h, T.frame); f(GLASS.x, GLASS.y + 23, GLASS.w, 1, T.frame)
  f(GLASS.x - 5, GLASS.y + GLASS.h + 3, GLASS.w + 10, 2, T.frame); f(GLASS.x - 5, GLASS.y + GLASS.h + 5, GLASS.w + 10, 1, T.frameD)
  // カーテン
  ;[[43, 7], [88, 6]].forEach(([x0, w]) => {
    for (let x = 0; x < w; x++) f(x0 + x, 30, 1, 60 - ((x0 < 60 ? w - x : x) % 3), x % 2 ? T.curtainD : T.curtain)
    f(x0, 70, w, 2, T.curtainD)
  })
  f(42, 29, 52, 2, T.frameD)
  // ガーランド（三角の旗）
  for (let i = 0; i <= 47; i++) {
    const [x, y] = sag(0, 25, 94, 27, 5, i / 47)
    f(Math.round(x), Math.round(y), 2, 1, '#8C7A9A')
  }
  for (let i = 0; i < 13; i++) {
    const [x, y] = sag(0, 25, 94, 27, 5, (i * 7 + 4) / 94)
    const X = Math.round(x) - 2
    const Y = Math.round(y) + 1
    const sw = ((fr >> 3) + i) % 4 === 0 ? 1 : 0
    for (let r = 0; r < 5; r++) f(X + Math.floor(r / 2) + (r > 2 ? sw : 0), Y + r, 5 - 2 * Math.floor(r / 2), 1, FLAGS[i % 5])
  }
  // 風船
  ;([[9, 48, '#F27FA5'], [20, 41, '#6FB6F0'], [31, 51, '#F6C445']] as [number, number, string][]).forEach(([x, y0, c], i) => {
    const y = y0 + (((fr >> 3) + i) % 4 < 2 ? 0 : 1)
    for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) if ((dx * dx) / 18 + (dy * dy) / 28 <= 1) f(x + dx, y + dy, 1, 1, dx + dy > 3 ? mul(c, [0.85, 0.85, 0.9]) : c)
    f(x - 2, y - 3, 1, 2, '#FFFFFF'); f(x, y + 6, 1, 1, mul(c, [0.8, 0.8, 0.85]))
    for (let k = 7; k < 30; k++) f(x + (((k >> 2) + i) % 2), y + k, 1, 1, '#9C8AA8')
  })
  // テーブル（クロス）
  f(0, 118, W, 2, T.cloth); f(0, 120, W, 13, T.cloth)
  for (let x = 4; x < W; x += 9) f(x, 121, 2, 12, T.clothD)
  for (let x = 0; x < W; x += 6) { f(x + 1, 133, 4, 1, T.cloth); f(x + 2, 134, 2, 1, T.cloth) }
  // 床
  f(0, 135, W, 55, T.floor); f(0, 133, W, 2, mul(T.floor, [0.8, 0.8, 0.8]))
  for (let y = 141; y < H; y += 7) {
    f(0, y, W, 1, T.floorD)
    for (let x = ((y / 7) % 2) * 11 + 3; x < W; x += 22) f(x, y - 6, 1, 6, T.floorD)
  }
  // ケーキ
  f(55, 116, 28, 2, '#EEF1F8'); f(55, 117, 28, 1, '#D3D9E8')
  f(57, 109, 24, 7, '#FFF3E4'); f(78, 109, 3, 7, '#EBCFB4')
  f(57, 109, 24, 1, '#F7A1B5')
  ;[58, 61, 64, 69, 72, 76, 79].forEach((x, i) => f(x, 110, 1, 1 + (i % 2), '#F7A1B5'))
  ;[58, 64, 70, 76].forEach((x) => { f(x, 107, 2, 2, '#E5484D'); f(x, 106, 1, 1, '#4FA584') })
  CANDLES.forEach((x, i) => {
    f(x, 104, 2, 5, i % 2 ? '#6FB6F0' : '#F7A1B5'); f(x, 105, 2, 1, '#FFFFFF'); f(x, 107, 2, 1, '#FFFFFF')
    f(x, 103, 1, 1, '#3A2E4F')
    if (lit) {
      if (T.glow) { ctx.globalAlpha = 0.28; disc(f, x, 101, 3, '#FFE7A8'); ctx.globalAlpha = 1 }
      const fl = (fr + i) % 3
      f(x, 101, 2, 2, '#FFD54A'); f(x + (fl === 1 ? 1 : 0), 100, 1, 1, '#FFE98A'); f(x, 102, 1, 1, '#FF9A3C')
    } else if (age >= 0 && age < 12) {
      ctx.globalAlpha = 0.7 - age * 0.05
      f(x + ((age >> 1) % 2), 101 - age, 1, 1, '#BDB4C8'); f(x + 1 - ((age >> 1) % 2), 102 - age, 1, 1, '#BDB4C8')
      ctx.globalAlpha = 1
    }
  })
  if (blowFrame == null) {
    // 「タップしてね」の小さな矢印
    const b = (fr >> 2) % 2
    ;[[0, 0], [0, 1], [0, 2], [-1, 3], [0, 3], [1, 3], [0, 4]].forEach(([a, c]) => f(88 + a, 98 + c + b, 1, 1, '#F27FA5'))
  }
  // 猫
  const m = age >= 0 && age < 24 ? 'party' : mood
  const L: Light = { ...ROOM_LIGHTS[time] }
  if (time === 'evening' && !lit) L.rim = null
  drawCat(ctx, fr, 'birthday', m, L, T.shadow)
}

// =====================================================================
// クリスマスマーケット
// =====================================================================
interface Market {
  sky: string[]; sun?: [number, number, number, string, string]; moon?: [number, number]
  far: string; farD: string; win: string; plaza: string; plazaD: string
  wood: string; woodD: string; woodL: string; back: string; awnR: string; awnW: string
  tree: string; treeD: string; ground: string; groundL: string; snowGround: string; glow: 0 | 1; shadow: string
}
const MK: Record<TimeOfDay, Market> = {
  morning: { sky: ['#B9CDEB', '#C8D7EE', '#D7DFEF', '#E5E5EE', '#F1E5E1', '#F7E1D3'], sun: [16, 50, 5, '#FFF6DE', '#FCE8C8'],
    far: '#A9B2D6', farD: '#96A0CA', win: '#D7DDF0', plaza: '#E9EEF8', plazaD: '#D3DCEE',
    wood: '#9A6448', woodD: '#764A35', woodL: '#C08A66', back: '#6E4A3E', awnR: '#D9484F', awnW: '#FFF4EA',
    tree: '#2F7A5A', treeD: '#235F47', ground: '#3A4468', groundL: '#46517A', snowGround: '#F4F7FC', glow: 0, shadow: '#1E2440' },
  noon: { sky: ['#5FA6E6', '#72B1EA', '#86BDEE', '#9CC9F1', '#B4D6F4', '#CCE3F6'], sun: [30, 44, 4, '#FFFBEA', '#D6ECFB'],
    far: '#8FB0CE', farD: '#7C9DBF', win: '#C9DCEB', plaza: '#EEF5FB', plazaD: '#D5E3F0',
    wood: '#A26A4B', woodD: '#7B4D36', woodL: '#C99470', back: '#734C3E', awnR: '#E0474F', awnW: '#FFFFFF',
    tree: '#2E7D5B', treeD: '#22624A', ground: '#34476A', groundL: '#3F5479', snowGround: '#FFFFFF', glow: 0, shadow: '#1A2840' },
  evening: { sky: ['#A99BD9', '#BCA3DC', '#D2AFDA', '#E5BBD8', '#F1C7D6', '#F5D2D2'], moon: [30, 40],
    far: '#7E6FAE', farD: '#6C5E9E', win: '#FFE39A', plaza: '#DCD6EE', plazaD: '#C6BEE2',
    wood: '#82533F', woodD: '#5F3C30', woodL: '#A9775A', back: '#55392F', awnR: '#C63E4C', awnW: '#F3E3E2',
    tree: '#2A6A50', treeD: '#1F5340', ground: '#2E2A4F', groundL: '#38335C', snowGround: '#E8E4F4', glow: 1, shadow: '#120F26' },
}
const BULBS = ['#F25C5C', '#F6C445', '#5CC98A', '#5AA9F0']
const TOWN = [[0, 10, 14], [9, 8, 19], [16, 10, 12], [30, 12, 16], [42, 9, 21], [50, 12, 14], [61, 9, 17], [69, 11, 13], [79, 8, 19], [86, 10, 15]]
const TREE_LIGHTS = [[74, 52], [78, 57], [72, 62], [80, 66], [75, 70], [69, 74], [83, 77], [77, 81], [71, 86], [66, 90], [81, 91], [86, 96], [74, 97], [69, 101], [79, 103]]

function bulb(ctx: CanvasRenderingContext2D, f: Fill, x: number, y: number, c: string, on: boolean, glow: 0 | 1) {
  if (on && glow) { ctx.globalAlpha = 0.35; f(x - 1, y - 1, 3, 3, '#FFE7A8'); ctx.globalAlpha = 1 }
  f(x, y, 1, 1, on ? c : mul(c, [0.55, 0.55, 0.6]))
}

export function drawMarket(ctx: CanvasRenderingContext2D, fr: number, time: TimeOfDay, mood: PartyMood) {
  const T = MK[time] || MK.evening
  const f = F(ctx)
  ctx.clearRect(0, 0, W, H)
  bands(f, T.sky, 0, 14)
  if (T.sun) { const [x, y, r, c, g] = T.sun; disc(f, x, y, r + 2, g); disc(f, x, y, r, c) }
  if (T.moon) { const [x, y] = T.moon; disc(f, x, y, 4, '#FFF6DE'); disc(f, x + 2, y - 1, 3, T.sky[3]) }
  // 遠くの町並み（屋根に雪）
  TOWN.forEach(([x, w, h], i) => {
    const top = 82 - h
    f(x, top, w, h, i % 2 ? T.farD : T.far)
    for (let k = 0; k < 3; k++) f(x + k, top - 3 + k, w - 2 * k, 1, k === 0 ? T.snowGround : i % 2 ? T.farD : T.far)
    f(x, top - 1, w, 1, T.snowGround)
    for (let yy = top + 3; yy < 80; yy += 4) for (let xx = x + 2; xx < x + w - 1; xx += 3) if ((xx + yy + i) % 2 === 0) f(xx, yy, 1, 2, T.win)
  })
  f(26, 48, 3, 30, T.farD); f(27, 42, 1, 6, T.farD); f(26, 45, 3, 1, T.farD); f(27, 47, 1, 1, T.win) // 教会の尖塔
  f(0, 82, W, 36, T.plaza)
  for (let x = 0; x < W; x += 2) f(x, 82, 1, 1, T.plazaD)
  for (let i = 0; i < 18; i++) f((i * 23) % W, 86 + ((i * 11) % 30), 2, 1, T.plazaD)
  // ツリー
  const cx = 76
  ;[[44, 16, 5], [56, 18, 8], [69, 19, 11], [82, 24, 14]].forEach(([y0, h, hw]) => {
    for (let y = 0; y < h; y++) {
      const half = Math.round(1 + ((hw - 1) * y) / (h - 1))
      f(cx - half, y0 + y, half + 1, 1, T.tree); f(cx + 1, y0 + y, half, 1, T.treeD)
    }
    for (let x = -hw; x <= hw; x += 3) f(cx + x, y0 + h - 1, 2, 1, T.snowGround)
  })
  f(74, 106, 5, 12, T.woodD); f(74, 106, 2, 12, T.wood)
  TREE_LIGHTS.forEach(([x, y], i) => bulb(ctx, f, x, y, BULBS[i % 4], ((fr >> 2) + i) % 5 !== 0, T.glow))
  const sOn = (fr >> 3) % 2 === 0
  const star = sOn ? '#FFE066' : '#F6C445'
  if (T.glow) { ctx.globalAlpha = 0.3; disc(f, cx, 41, 3, '#FFE7A8'); ctx.globalAlpha = 1 }
  f(cx - 1, 41, 3, 1, star); f(cx, 40, 1, 3, star)
  if (sOn) { f(cx - 2, 41, 1, 1, '#FFF3B0'); f(cx + 2, 41, 1, 1, '#FFF3B0'); f(cx, 39, 1, 1, '#FFF3B0') }
  // 雪だるま
  disc(f, 88, 113, 5, '#FFFFFF'); disc(f, 88, 104, 3, '#FFFFFF')
  for (let y = 109; y <= 118; y++) f(91, y, 2, 1, T.plazaD)
  f(87, 103, 1, 1, '#2E2A4F'); f(89, 103, 1, 1, '#2E2A4F'); f(85, 105, 2, 1, '#F28C38')
  f(85, 107, 7, 1, '#D9363E'); f(90, 108, 1, 2, '#D9363E')
  f(86, 99, 5, 1, '#2E2A4F'); f(87, 96, 3, 3, '#2E2A4F')
  // 屋台
  f(0, 76, 57, 30, T.back)
  for (let y = 79; y < 105; y += 4) f(0, y, 57, 1, mul(T.back, [0.86, 0.86, 0.86]))
  ;[87, 96].forEach((y) => { f(3, y, 51, 1, T.woodL); f(3, y + 1, 51, 1, T.woodD) })
  ;([[6, 83, '#C98A4B'], [10, 84, '#E5484D'], [14, 83, '#C98A4B'], [20, 84, '#F6C445'], [25, 83, '#5CC98A'], [31, 84, '#E5484D'], [36, 83, '#C98A4B'], [42, 84, '#5AA9F0'], [48, 83, '#F6C445'],
    [7, 92, '#F27FA5'], [13, 93, '#FFFFFF'], [19, 92, '#C98A4B'], [27, 93, '#5AA9F0'], [33, 92, '#F6C445'], [40, 93, '#F27FA5'], [46, 92, '#FFFFFF']] as [number, number, string][])
    .forEach(([x, y, c]) => f(x, y, 3, 3, c))
  f(6, 59, 42, 9, T.woodD); f(7, 60, 40, 7, T.wood); f(6, 58, 42, 1, T.snowGround)
  for (let i = 0; i < 7; i++) bulb(ctx, f, 10 + i * 6, 63, BULBS[i % 4], ((fr >> 2) + i) % 3 !== 0, T.glow)
  for (let x = 0; x < 57; x++) { const c = Math.floor(x / 3) % 2 ? T.awnW : T.awnR; f(x, 69, 1, 7, c) }
  f(0, 68, 57, 1, T.snowGround)
  for (let st = 0; st < 57; st += 6) { f(st, 76, 3, 1, T.awnR); f(st + 1, 77, 1, 1, T.awnR); f(st + 3, 76, 3, 1, T.awnW); f(st + 4, 77, 1, 1, T.awnW) }
  for (let i = 0; i < 10; i++) bulb(ctx, f, 3 + i * 6, 78, BULBS[(i + 1) % 4], ((fr >> 2) + i + 2) % 4 !== 0, T.glow)
  ;[1, 54].forEach((x) => { f(x, 76, 3, 42, T.woodL); f(x + 2, 76, 1, 42, T.woodD) })
  f(0, 104, 58, 2, T.woodL); f(0, 106, 58, 12, T.wood)
  for (let x = 4; x < 58; x += 5) f(x, 106, 1, 12, T.woodD)
  // ホットドリンクと湯気
  ;([[42, '#D9363E'], [49, '#2F8F5B']] as [number, string][]).forEach(([x, c], k) => {
    f(x, 100, 4, 4, c); f(x, 100, 4, 1, '#FFFFFF'); f(x + 4, 101, 1, 2, c)
    for (let j = 0; j < 3; j++) {
      const p = (fr + j * 4 + k * 2) % 12
      ctx.globalAlpha = Math.max(0, 0.75 - p * 0.06)
      f(x + 1 + ((p >> 2) % 2), 98 - p, 1, 1, '#FFFFFF')
      ctx.globalAlpha = 1
    }
  })
  // ガーランド
  for (let i = 0; i <= 31; i++) {
    const [x, y] = sag(-2, 31, 96, 35, 6, i / 31)
    f(Math.round(x), Math.round(y), 4, 1, '#4A3A5C')
    if (i % 2 === 0) bulb(ctx, f, Math.round(x) + 1, Math.round(y) + 1, BULBS[(i >> 1) % 4], ((fr >> 2) + (i >> 1)) % 4 !== 1, T.glow)
  }
  // 地面
  f(0, 118, W, 3, T.snowGround)
  for (let x = 0; x < W; x += 7) f(x + 2, 117, 3, 1, T.snowGround)
  f(0, 121, W, 69, T.ground)
  for (let y = 128; y < H; y += 8) {
    f(0, y, W, 1, T.groundL)
    for (let x = ((y >> 3) % 2) * 6; x < W; x += 12) f(x, y - 7, 1, 7, T.groundL)
  }
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.55
    f((i * 37 + 5) % W, 123 + ((i * 19) % 66), 1 + (i % 3 === 0 ? 1 : 0), 1, T.snowGround)
    ctx.globalAlpha = 1
  }
  // 猫
  drawCat(ctx, fr, 'xmas', mood, MARKET_LIGHTS[time], T.shadow)
  // 雪
  for (let i = 0; i < 46; i++) {
    const sp = 1 + (i % 3)
    const x = Math.round((i * 41 + Math.sin((fr + i * 7) / 6) * 1.5) % W)
    const y = ((i * 29 + ((fr * sp) >> 1)) % 200) - 6
    ctx.globalAlpha = i % 3 === 0 ? 1 : 0.8
    f(x, y, 1, 1, '#FFFFFF')
    if (i % 7 === 0) { f(x - 1, y, 1, 1, '#FFFFFF'); f(x + 1, y, 1, 1, '#FFFFFF'); f(x, y - 1, 1, 1, '#FFFFFF'); f(x, y + 1, 1, 1, '#FFFFFF') }
    ctx.globalAlpha = 1
  }
}

/**
 * 季節テーマ。日本時間の暦の日付で判定（0 時に切り替わる。復習の「今日」は朝 4 時で変わるが、こちらは 0 時）。
 * 12/7 = 誕生日（優先）、それ以外の 12 月 = クリスマス
 */
export function festivalOf(now: Date = new Date()): Festival | null {
  const jst = new Date(now.getTime() + 9 * 3600 * 1000)
  if (jst.getUTCMonth() !== 11) return null
  return jst.getUTCDate() === 7 ? 'birthday' : 'xmas'
}
