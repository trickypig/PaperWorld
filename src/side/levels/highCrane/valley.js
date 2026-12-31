import { Cut, TAU, choose, glow, gold, group, ink, red } from '../../../paper.js'
import { lantern, tree } from '../../../village.js'
import { oak, wood } from '../../../clearings/west/farm.js'
import { parchment, receding, rubble, sheet, starlight, sunlit, torn } from '../../../clearings/oldQuarry/stone.js'

const deep = -10
const grass = ['#a59a4c', '#8a8a45', '#c4a650']

// Torn sheets of stone under a ledge, with the top one cut to the width the knight can stand on.
export function outcrop(m, r, { x, y, width }, { depth = 1.2, green = false } = {}) {
  const half = width / 2 - 0.06
  sheet(m, r, torn(r, { x, s: 0.1, width: half, depth, power: 7 }, 32, 0.08), y - 0.62, y, sunlit, { top: '#dcae8b', foil: 0.3 })
  for (let k = 0, top = y - 0.62; top > deep; k++, top -= 1.7)
    sheet(m, r, torn(r, { x: x + (r() - 0.5) * 0.3, s: 0.3 + k * 0.14, width: half + 0.1 + k * 0.2, depth: depth + 0.05 + k * 0.12, power: 5 }, 30, 0.3),
      Math.max(deep, top - 1.7), top, k > 2 ? receding : sunlit, { foil: 0.16 })
  for (let i = 0; i < width * 2; i++) {
    const u = x + (r() - 0.5) * (width - 0.5)
    if (r() < 0.5) rubble(m, r, u, y, -0.75 - r() * 0.3, 0.05 + r() * 0.12)
    else for (const k of [-1, 0, 1]) m.blade([u, y, -0.9], [u + k * 0.14, y + 0.2 + r() * 0.3, -0.85], 0.05, choose(r, green ? ['#7e8a3c', '#a09f48', '#c98a3a'] : grass))
  }
}

// The terraces of the pit rise behind the climb. The upper ones stop first, so the valley opens
// a little at a time on the way to the crane.
export function pitWall(parent, r) {
  const m = new Cut()
  const tiers = [
    [-26, 63, 7, -3.4], [-26, 59, 8.4, -0.4], [-26, 54, 9.8, 2.6], [-26, 48.5, 11.2, 5.2], [-26, 41, 12.6, 7.2], [-26, 17, 14, 8.6],
  ]
  let low = deep - 3
  tiers.forEach(([from, to, s, high], k) => {
    sheet(m, r, torn(r, { x: (from + to) / 2, s: s + 6, width: (to - from) / 2, depth: 6, power: 7 }, 96, 1.1), low, high, k % 2 ? receding : sunlit, { foil: 0.24 - k * 0.02 })
    for (let i = 0; i < (to - from) / 3; i++) {
      const x = from + 3 + r() * (to - from - 6)
      if (r() < 0.65) rubble(m, r, x, high, -s - 0.6 - r(), 0.18 + r() * 0.4, k % 2 ? receding : sunlit)
      else for (const b of [-1, 0, 1]) m.blade([x, high, -s - 0.5], [x + b * 0.25, high + 0.5 + r() * 0.4, -s - 0.4], 0.09, choose(r, grass))
    }
    low = high
  })
  // Old workings, still lit.
  for (const [x, y, z] of [[-4, 2.6, -9.7], [15.8, -0.4, -8.3], [30, 5.2, -11.1], [44.5, 2.6, -9.7]]) {
    m.rings(x, y, z, [[0, 1.05, 0.12], [1.3, 1.05, 0.12], [1.95, 0.6, 0.12]], 12, '#33243f')
    for (const side of [-1, 1]) m.box(x + side * 1.12, y + 0.85, z + 0.16, 0.24, 1.9, 0.26, wood)
    m.box(x, y + 1.86, z + 0.18, 2.8, 0.26, 0.32, oak)
    lantern(parent, x + 1.55, y + 0.95, z + 0.4, 0.55)
  }
  // Ladders between the terraces.
  for (const [x, y, z, h] of [[6.5, -0.4, -9.5, 3], [22.5, 2.6, -11, 2.6], [37, -0.4, -9.5, 3]]) {
    for (const side of [-0.28, 0.28]) m.beam([x + side, y, z + 0.5], [x + side, y + h + 0.5, z], 0.05, oak, 4)
    for (let i = 1; i < h * 2.6; i++) m.box(x, y + i * 0.38, z + 0.5 - i * 0.38 / h * 0.5, 0.56, 0.06, 0.06, wood)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// Lantern Wood far below, and paper-thin mist between the hills.
export function woods(parent, r) {
  const land = new Cut()
  for (let x = 48; x < 132; x += 5.4) {
    land.rings(x + r() * 3, deep, -20, [[0, 8, 3], [5 + r() * 2, 5.4, 2], [7.4 + r() * 1.6, 0.6]], 9, ['#6f4a6b', '#87587a'])
    land.rings(x + r() * 3, deep - 1, -13.5, [[0, 7, 3], [4.4 + r(), 4.6, 2], [6 + r(), 0.5]], 9, ['#8d3f4e', '#a8485a'])
    land.rings(x + r() * 3, deep - 2, -8, [[0, 6, 3], [3.4 + r(), 4.4, 2], [5 + r(), 0.7]], 9, ['#7a3a38', '#94503c'])
  }
  for (let i = 0; i < 700; i++) {
    const x = 50 + r() * 80, back = r() < 0.5, y = back ? -6 + r() * 1.8 : -8.8 + r() * 2.4, z = back ? -11.6 - r() * 1.5 : -5.8 - r() * 2
    land.blade([x, y, z], [x + r() - 0.5, y + 0.7 + r() * 0.8, z + 0.3], 0.34, choose(r, ['#c93f35', '#d9622f', '#e08a35', '#a92e3c', '#8f2738']))
  }
  land.mesh(parent, 0, 0, 0, undefined, false)
  for (let i = 0; i < 16; i++) tree(group(parent, 0, -8.6 + r(), 0), 52 + i * 4.6 + r() * 3, -9.5 - r() * 3, r, 0.7 + r() * 0.5, i % 3 > 0)
  for (let i = 0; i < 12; i++) glow(parent, 60 + r() * 60, -4.6 + r() * 1.4, -7.4 - r() * 3, 0.9)
  return [[-16.5, -1.6], [-10.4, -4.4]].map(([z, y], i) => {
    const m = new Cut()
    for (let x = 48; x < 134; x += 4.4)
      m.rings(x + r() * 2, y, z, [[0, 3.3, 0.5], [0.4 + r() * 0.4, 2.7, 0.4], [0.8 + r() * 0.5, 0.8, 0.2]], 9, ['#f0b9a0', '#f7cdaf'])
    return { mesh: m.mesh(parent, 0, 0, 0, undefined, false), pace: 0.22 + i * 0.1 }
  })
}

// The guardian of Sentinel Vale, asleep between here and Crown Hall. Close up he is a whole level.
export function guardian(parent, r) {
  const g = group(parent, 87, -4.5, -11.5), body = new Cut(), head = new Cut()
  g.name = 'guardian'
  // He lies with his head toward the crane.
  g.scale.set(-1.15, 1.15, 1.15)
  const stone = '#9aa09c', pale = '#e6dfc6', dark = '#4c5560', moss = ['#7f9a2f', '#a3b03a', '#5f7a2c']
  body.rings(0, 0, 0, [[0, 7.4, 3], [3.4, 7, 3], [6, 5.2, 2.5], [7.4, 2.6, 1.5], [7.9, 0.4]], 16, [dark, stone, '#b4b5aa', pale])
  for (const [y, w, d] of [[3.3, 7.1, 3.05], [5.9, 5.3, 2.55]]) body.rings(0, y - 0.12, 0, [[0, w, d], [0.24, w, d]], 16, gold)
  for (let i = 0; i < 90; i++) {
    const a = r() * 2 - 1
    body.blade([a * 4.6, 6.2 + (1 - a * a) * 1.2, 1.4], [a * 4.9 + r() - 0.5, 4.8 + r(), 2.5], 0.32, choose(r, moss))
  }
  // One arm lies across the hills, its fingers open.
  body.beam([-6.4, 2.4, 2.4], [-10.6, 0.9, 3.2], 1.7, stone, 10, 1.25)
  body.beam([-7.6, 1.95, 2.6], [-8, 1.8, 2.7], 1.72, gold, 10)
  body.rings(-11.6, -0.4, 3.3, [[0, 1.7, 1.2], [1, 1.6, 1.1], [1.7, 0.8, 0.6]], 9, [stone, pale])
  for (let i = 0; i < 4; i++) body.beam([-12.4, 0.8 - i * 0.12, 2.6 + i * 0.5], [-14.6 + i * 0.3, -0.1, 2.9 + i * 0.5], 0.36, i % 2 ? pale : stone, 7, 0.24)
  const chest = body.mesh(g, 0, 0, 0, undefined, false)
  // His helm rests on his shoulder with the visor half open.
  head.rings(0, 0, 0, [[0, 2.5, 2.3], [0.5, 2.9, 2.6], [3, 3, 2.7], [4.8, 2.4, 2.2], [6, 1.3, 1.3], [6.5, 0.3]], 14, [dark, stone, '#b4b5aa', stone, pale])
  const brow = [[-2.9, 4, 1.5], [0.4, 3.3, 3.5], [3, 4, 1.3]], chin = [[-2.8, 1.5, 1.6], [0.3, 0.9, 3.3], [2.9, 1.5, 1.4]]
  for (let i = 0; i < 2; i++) {
    head.quad(brow[i], brow[i + 1], chin[i + 1], chin[i], pale)
    head.beam(brow[i], brow[i + 1], 0.16, gold, 5)
    head.beam(chin[i], chin[i + 1], 0.13, gold, 5)
    for (let k = 1; k < 6; k++) {
      const at = (a, b, u, v) => a.map((n, j) => n + (b[j] - n) * u + (j === 2 ? 0.08 : 0) + (chin[i][j] + (chin[i + 1][j] - chin[i][j]) * u - (n + (b[j] - n) * u)) * v)
      head.beam(at(brow[i], brow[i + 1], k / 6, 0.22), at(brow[i], brow[i + 1], k / 6, 0.8), 0.13, ink, 4)
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = r() * 2 - 1
    head.blade([a * 2, 5.6, 0.8], [a * 2.5, 4.2 + r() * 0.8, 2.1], 0.24, choose(r, moss))
  }
  const helm = head.mesh(g, 7.4, 2.6, 2.4, undefined, false)
  helm.scale.setScalar(1.25)
  helm.rotation.set(0.12, -0.12, -0.36)
  return t => {
    const breath = (1 - Math.cos(t * TAU / 4.8)) / 2
    chest.scale.y = 1 + breath * 0.045
    helm.position.y = 2.6 + breath * 0.16
  }
}

// The Fox Shrine's roof among the maples, up the trail.
export function shrine(parent, r) {
  const g = group(parent, 100.4, 6, -10), m = new Cut()
  g.name = 'shrine'
  const hill = new Cut()
  hill.rings(1, -17, 0, [[0, 13, 5], [11, 9, 4], [15.6, 6.6, 3.4], [17, 5.2, 2.8]], 14, ['#7c4152', '#94503c', '#a5653f'])
  hill.mesh(g, 0, 0, 0, undefined, false)
  m.box(0, 0.25, 0, 6.6, 0.5, 4, '#8d8794')
  m.box(0, 0.6, 0, 5.8, 0.25, 3.5, parchment)
  m.box(0, 1.9, -0.6, 4.2, 2.5, 1.8, '#f0d9ae')
  m.box(0, 1.75, 0.34, 1.3, 2.1, 0.08, '#4b3345')
  for (const x of [-2.4, -0.95, 0.95, 2.4]) m.tube(x, 0.7, 1.2, 0.17, 2.6, red, 8)
  m.box(0, 3.28, 1.2, 5.6, 0.24, 0.3, '#8f1f30')
  // Two sweeping tiers with upturned corners.
  for (const [y, w, d, h] of [[3.3, 4.6, 2.7, 1.5], [4.8, 3, 1.8, 1.7]]) {
    const curve = u => 0.75 * Math.abs(u) ** 3
    for (let i = -6; i < 6; i++) {
      const a = i / 6, b = (i + 1) / 6, tone = i % 2 ? '#36605f' : '#41716c'
      m.quad([a * w, y + curve(a), d], [b * w, y + curve(b), d], [b * w * 0.5, y + h, 0], [a * w * 0.5, y + h, 0], tone)
      m.quad([a * w, y + curve(a), -d], [b * w, y + curve(b), -d], [b * w * 0.5, y + h, 0], [a * w * 0.5, y + h, 0], tone)
      m.beam([a * w, y + curve(a), d], [b * w, y + curve(b), d], 0.09, gold, 5)
    }
    m.beam([-w * 0.52, y + h, 0], [w * 0.52, y + h, 0], 0.15, gold, 6)
  }
  // Two ears on the ridge say whose shrine it is.
  for (const side of [-1, 1]) m.blade([side * 1.25, 6.4, 0], [side * 1.55, 7.6, 0], 0.4, '#e0762f')
  m.mesh(g, 0, 0, 0, undefined, false)
  for (const side of [-1, 1]) lantern(g, side * 1.75, 2.1, 1.5, 0.8)
  glow(g, 0, 2, 1, 5)
  for (const [x, z, size, pine] of [[-5.6, -1.6, 0.95, true], [-3.9, -3, 1.1, false], [5.6, -2, 1, false], [7.9, 0.4, 0.9, true]]) tree(g, x, z, r, size, pine)
}
