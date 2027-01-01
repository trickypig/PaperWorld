import { Cut, TAU, choose, clamp, cream, gold, group, random, red, shade, shadow, glow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { cottage, cups, exits, fieldGate, pathDistance, paths, props, ring, stones, stump, trees } from './grove.js'

const timber = '#5b312d', oak = '#88442d', bark = '#54303a', tin = '#a9b4b8'
const leaves = ['#e69a2e', '#d9792a', '#efb53d', '#c9602a', '#b9a137', '#e2882b']
const grass = ['#6f8038', '#93983c', '#b9a53a', '#587337', '#a8a243']
const earth = ['#b48a4e', '#ab8149', '#bd9456', '#a67b47', '#b88e50']
const [north] = exits
// The height of the road above the orchard.
const rise = 1.2

export function apple(m, x, y, z, s, color = red) {
  m.rings(x, y, z, [[0, 0.07 * s], [0.09 * s, 0.17 * s], [0.22 * s, 0.17 * s], [0.31 * s, 0.07 * s]], 7, color)
  m.beam([x, y + 0.29 * s, z], [x + 0.04 * s, y + 0.42 * s, z], 0.022 * s, timber, 4)
  m.blade([x, y + 0.33 * s, z], [x + 0.2 * s, y + 0.42 * s, z], 0.055 * s, '#7c8f3a')
}

// A low round crown of folded leaves with apples around the front and sides.
function crown(m, r, x, y, z, s) {
  const folds = choose(r, [
    ['#8e4a26', '#bd6a26', '#d88b2c'], ['#8a3f27', '#b9552a', '#d2752c'], ['#87552a', '#b8812c', '#d6a338'],
  ])
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 5, out = i < 5 ? 0.86 : 0
    const cx = x + Math.sin(a) * out * s, cz = z + Math.cos(a) * out * s
    const cy = y + (i < 5 ? r() * 0.3 : 0.72) * s
    m.rings(cx, cy, cz, [[0, 0.52 * s], [0.42 * s, 0.98 * s], [0.94 * s, 0.8 * s], [1.3 * s, 0.24 * s]], 8,
      folds, r())
    for (let k = 0; k < 23; k++) {
      const turn = r() * TAU, lift = r()
      const w = (0.95 - lift * lift * 0.62) * s
      const from = [cx + Math.sin(turn) * w, cy + (0.32 + lift * 0.86) * s, cz + Math.cos(turn) * w]
      const reach = (0.3 + r() * 0.24) * s
      m.blade(from, [from[0] + Math.sin(turn) * reach, from[1] + (r() - 0.3) * reach, from[2] + Math.cos(turn) * reach],
        0.15 * s, choose(r, leaves), [0, 0.05 * s, 0], [0, 1, 0])
    }
  }
  // Most of the apples face the camera, from the hem of the crown up to its shoulder.
  for (let i = 0; i < 15; i++) {
    const a = r() * 4.4 - 2.2, lift = i / 15
    const w = (1.72 - lift * lift * 0.62) * s
    apple(m, x + Math.sin(a) * w, y + (0.1 + lift * 1.12) * s, z + Math.cos(a) * w, 0.95 * s, i % 4 ? red : '#e2342c')
  }
}

export function appleTree(parent, { x, s, size }, r) {
  const g = group(parent, x, 0, -s), m = new Cut()
  const lean = r() * 0.5 - 0.25
  m.beam([0, 0, 0], [lean, 0.95, 0.05], 0.34, bark, 7, 0.23)
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + r()
    m.beam([lean, 0.85, 0.05], [Math.sin(a) * 0.95, 2, Math.cos(a) * 0.95], 0.17, bark, 6, 0.08)
    m.beam([0, 0.14, 0], [Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55], 0.14, bark, 5, 0.04)
  }
  crown(m, r, 0, 1.42, 0, 1)
  m.mesh(g)
  shadow(g, 0, 0, 3.1)
  g.scale.setScalar(size)
  g.rotation.y = r() * 0.8 - 0.4
  return g
}

function ground(parent, r) {
  const m = new Cut()
  m.quad([-50, 0, 14], [50, 0, 14], [50, 0, -19], [-50, 0, -19], '#87903f')
  // The bank up to the road, with the painted lane running along the top.
  m.quad([-50, 0, -19], [50, 0, -19], [50, rise, -21.2], [-50, rise, -21.2], '#8f9140')
  m.quad([-50, rise, -21.2], [50, rise, -21.2], [50, rise, -60], [-50, rise, -60], '#a09a44')
  m.quad([-50, rise + 0.02, -22.3], [50, rise + 0.02, -22.3], [50, rise + 0.02, -24.9], [-50, rise + 0.02, -24.9], '#dcb87c')
  for (let i = 0; i < 9; i++) {
    const a = 19.1 + i * 0.27
    m.box(north.x + r() * 0.2, (a - 19) * rise / 2.2 + 0.03, -a, 1.9 + r() * 0.4, 0.09, 0.2, choose(r, ['#94633f', '#a16f45', '#87593b']), 0, 0.4)
  }
  for (let i = 0; i < 700; i++) {
    const x = r() * 56 - 28, s = 19 + r() * 3, h = 0.16 + r() * 0.34
    if (Math.abs(x - north.x) < 1.3) continue
    const y = Math.min(rise, (s - 19) * rise / 2.2), color = choose(r, grass)
    for (let k = -1; k <= 1; k++) m.blade([x, y, -s], [x + k * h * 0.6, y + h, -s + r() * 0.3], h * 0.2, color)
  }
  // Trodden earth on the paths and around the dance floor, with mown grass between.
  for (const line of paths)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i], n = Math.ceil(Math.hypot(bx - ax, bs - as) / 0.3)
      for (let j = 0; j < n; j++) {
        const s = as + ((bs - as) * j) / n
        if (s < 18.9) m.tube(ax + ((bx - ax) * j) / n, 0.003, -s, 0.86 + r() * 0.2, 0.006, '#af8449', 9)
      }
    }
  for (let i = 0; i < 5600; i++) {
    const x = r() * 46 - 23, s = r() * 27 - 6.5
    const d = pathDistance(x, s) + 0.32 * Math.sin(x * 2.1 + s) - 0.25 * r()
    const floor = Math.hypot(x - ring.x, s - ring.s)
    if (d < 0.95 && s < 18.9)
      m.tube(x, 0.004 + r() * 0.012, -s, 0.09 + r() * r() * 0.3, 0.012, choose(r, earth), 5 + Math.floor(r() * 4))
    else if (floor < 1.75 && r() < 0.8)
      m.tube(x, 0.004 + r() * 0.012, -s, 0.2 + r() * 0.24, 0.012, choose(r, ['#c4a75c', '#b99a55', '#cdb468']), 6)
    else if (r() < 0.24)
      m.tube(x, 0.002, -s, 0.16 + 0.34 * r(), 0.004, choose(r, ['#7d8a3b', '#949a45', '#a09c48']), 6)
  }
  for (let i = 0; i < 3900; i++) {
    const x = r() * 44 - 22, s = r() * 26 - 6
    if (pathDistance(x, s) < 1.05 || Math.hypot(x - ring.x, s - ring.s) < 1.85) continue
    const h = 0.13 + r() * 0.34, color = choose(r, grass)
    for (let k = -1; k <= 1; k++)
      m.blade([x, 0, -s], [x + k * h * 0.6, h * (1 - r() * 0.4), -s + r() * 0.3], h * 0.2, color)
    if (r() < 0.12) m.tube(x, h * 0.75, -s, 0.075 + r() * 0.05, 0.08, choose(r, [cream, '#fff6df', gold]), 5, 0.04)
  }
  for (const { x, s, size } of trees)
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU, d = (0.6 + r() * 1.5) * size
      const fx = x + Math.sin(a) * d, fs = s + Math.cos(a) * d
      if (i < 3) apple(m, fx, 0.01, -fs, 0.8, choose(r, [red, '#d42d2b', '#a4262f']))
      else m.blade([fx, 0.05, -fs], [fx + 0.24, 0.06, -fs + 0.12], 0.09, choose(r, leaves), [0, 0.04, 0], [0, 1, 0])
    }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// The corner of Frog Pool, seen through the gap to the east.
function shore(parent, r) {
  const m = new Cut()
  const rim = (grow) => Array.from({ length: 14 }, (_, i) => {
    const a = (i * TAU) / 14, w = 1 + 0.09 * Math.sin(i * 2.3)
    return [27 + Math.sin(a) * (6.2 * w + grow), 0.02, -3.6 + Math.cos(a) * (5 * w + grow)]
  })
  const bank = rim(0.35), water = rim(0)
  for (let i = 0; i < 14; i++) {
    const k = (i + 1) % 14
    m.triangle([27, 0.02, -3.6], bank[i], bank[k], '#cdb06b')
    m.triangle([27, 0.05, -3.6], [water[i][0], 0.05, water[i][2]], [water[k][0], 0.05, water[k][2]], '#2f9fae')
  }
  for (let i = 0; i < 26; i++)
    m.box(27 + (r() - 0.5) * 8.4, 0.07, -3.6 + (r() - 0.5) * 6, 0.2 + r() * 0.8, 0.012, 0.06, choose(r, ['#69ccd2', '#b8e1ce']))
  for (const [x, z, s] of [[23.4, -2.8, 0.62], [24.7, -5.1, 0.78], [25.2, -2.2, 0.5]])
    m.tube(x, 0.07, z, s, 0.05, '#7f9c45', 9)
  for (let i = 0; i < 44; i++) {
    const [x, , z] = bank[7 + (i % 7)]
    const u = x + r() * 1.2 - 0.6, v = z + r() * 1.6 - 0.8, h = 0.9 + r() * 1.1
    m.blade([u, 0, v], [u + r() * 0.5 - 0.25, h, v], 0.07, choose(r, ['#5d7a3a', '#7d8c3b', '#476a3c']))
    if (i % 4 === 0) {
      m.beam([u, 0, v], [u, h + 0.25, v], 0.025, '#66783a', 4)
      m.tube(u, h + 0.05, v, 0.075, 0.38, '#7b3f2c', 6)
    }
  }
  m.mesh(parent)
}

function boundaries(parent, r) {
  const m = new Cut()
  function fence(x, s, length, ns = false, missing = []) {
    const dx = ns ? 0 : 1, ds = ns ? 1 : 0
    for (let i = 0; i <= length; i += 1.5) {
      const tilt = (r() - 0.5) * 0.18
      m.box(x + dx * i, 0.47, -s - ds * i, 0.17, 0.98, 0.17, '#6b3b31', tilt)
      if (i + 1.5 > length) continue
      for (const h of [0.34, 0.72]) {
        if (missing.includes(i) && h > 0.5) continue
        const drop = (r() - 0.5) * 0.09
        m.beam([x + dx * i, h - drop, -s - ds * i], [x + dx * (i + 1.5), h + drop, -s - ds * (i + 1.5)], 0.065, '#9b5f3c', 4)
      }
    }
  }
  fence(-16.7, 16.8, 9, false, [3])
  fence(-4.3, 16.8, 21, false, [6, 15])
  fence(-16.7, -3.2, 20, true, [4.5])
  fence(16.4, -3.2, 5.4, true)
  fence(16.4, 5.8, 11, true, [3])
  // Something heavy came through here. The rails still lie where they fell.
  m.box(-7.75, 0.35, -16.8, 0.18, 0.74, 0.18, '#6b3b31', 0.5)
  m.box(-4.35, 0.35, -16.6, 0.18, 0.74, 0.18, '#6b3b31', -0.34)
  m.beam([-7.7, 0.1, -16.3], [-6.7, 0.08, -15.2], 0.07, '#9b5f3c', 4)
  m.beam([-4.5, 0.1, -16.2], [-4.2, 0.42, -15.1], 0.07, '#9b5f3c', 4)

  // A dry stone wall to the south, with a field gate to the land beyond.
  for (let x = -16.6; x < 16.6; x += 0.62) {
    if (Math.abs(x - fieldGate.x) < fieldGate.width / 2 + 0.2) continue
    for (let j = 0; j < 2; j++)
      m.box(x + (j ? 0.3 : 0) + r() * 0.06, 0.18 + j * 0.31, -fieldGate.s + r() * 0.08, 0.56 + r() * 0.1, 0.3, 0.42 - j * 0.07,
        choose(r, ['#8a7a78', '#776a72', '#9a8880', '#837278']), (r() - 0.5) * 0.1)
  }
  const w = fieldGate.width / 2
  for (const side of [-1, 1]) m.box(fieldGate.x + side * w, 0.6, -fieldGate.s, 0.22, 1.24, 0.24, timber)
  // It has swung open, out over the field.
  const hinge = [fieldGate.x + w, -fieldGate.s], tip = [hinge[0] + 0.9, hinge[1] + w * 1.75]
  for (const y of [0.3, 0.6, 0.9]) m.beam([hinge[0], y, hinge[1]], [tip[0], y, tip[1]], 0.055, '#a86a40', 4)
  m.beam([hinge[0], 0.26, hinge[1]], [tip[0], 0.94, tip[1]], 0.05, '#a86a40', 4)
  m.mesh(parent)

  for (const [x, s, size] of [
    [-19.5, 1, 0.9], [-19, 8, 1.05], [-20, 14, 0.9], [-15, 19.6, 0.6], [4, 19.4, 0.56], [12, 19.8, 0.66],
    [19.5, 11, 0.85], [20, 16, 1], [-18.5, -5.5, 0.66], [20.5, -7.5, 0.6],
  ]) tree(parent, x, -s, r, size)
  for (let i = 0; i < 25; i++) {
    const x = i * 1.9 - 23
    // Leave a gap so the gate stands clear above the trees.
    const s = 27 + r() * 5, small = Math.abs(x - north.x) < 4
    tree(parent, x, -s - (small ? 4 : 0), r, 0.7 + r() * 0.5, r() < 0.55)
  }
}

// Cider Gate, on the road above. It's the landmark that leads back.
function ciderGate(parent) {
  const g = group(parent, north.x, rise, -21.8), m = new Cut()
  for (const side of [-1, 1]) {
    m.box(side * 1.75, 1.7, 0, 0.36, 3.4, 0.36, '#70382f')
    m.box(side * 1.75, 0.3, 0, 0.62, 0.6, 0.62, '#806a6c')
    m.beam([side * 1.7, 2.5, 0], [side * 0.9, 3.25, 0], 0.1, timber, 4)
  }
  m.box(0, 3.4, 0, 4.7, 0.34, 0.4, '#8b4232')
  m.box(0, 3.68, 0, 5.1, 0.16, 0.7, red)
  m.box(0, 2.72, 0.08, 1.7, 0.78, 0.12, '#f3c77a')
  for (const side of [-1, 1]) m.box(side * 0.65, 3.2, 0.08, 0.05, 0.3, 0.05, timber)
  apple(m, 0, 2.47, 0.24, 1.5)
  m.mesh(g)
  lantern(g, 2.25, 2.35, 0.1, 0.72)
}

function ruin(parent, r) {
  const g = group(parent, cottage.x, 0, -cottage.s), m = new Cut()
  const w = cottage.half, d = cottage.depth, h = 2.75, peak = 2.05, run = w + 0.42
  const plaster = '#d9b083'
  g.rotation.y = cottage.angle
  m.box(0, h / 2, -d / 2, w * 2, h, d, plaster)
  m.box(0, 0.28, -d / 2, w * 2 + 0.14, 0.56, d + 0.14, '#75656a')
  for (const z of [0, -d]) m.triangle([-w, h, z], [w, h, z], [0, h + peak, z], plaster)
  for (const z of [0.03, -d - 0.03]) {
    for (const x of [-w + 0.08, -0.82, 0.82, w - 0.08]) m.box(x, h / 2, z, 0.2, h, 0.16, timber)
    m.box(0, h, z, w * 2 + 0.2, 0.22, 0.2, timber)
    m.box(0, h + peak / 2, z, 0.17, peak, 0.16, timber)
  }
  // Bare brick where the plaster has come away.
  for (let i = 0; i < 13; i++)
    m.box(-1.9 + (i % 4) * 0.3 + r() * 0.05, 0.7 + Math.floor(i / 4) * 0.17, 0.02, 0.27, 0.14, 0.08, choose(r, ['#a9583f', '#96493a', '#b9694a']))
  // Windows boarded over, and a door off its top hinge.
  for (const [x, y, size] of [[-1.56, 1.62, 0.8], [1.56, 1.62, 0.8], [0, h + 0.62, 0.62]]) {
    m.box(x, y, 0.07, size + 0.18, size + 0.22, 0.12, timber)
    m.box(x, y, 0.14, size, size, 0.03, '#33243a')
    for (const tilt of [0.3, -0.24]) m.box(x, y + tilt * 0.55, 0.19, size + 0.24, 0.17, 0.06, '#a7714a', tilt)
  }
  m.box(0, 1.02, 0.06, 1.24, 2.04, 0.1, '#2d2035')
  m.box(0, 2.06, 0.1, 1.5, 0.17, 0.2, timber)
  for (let i = 0; i < 4; i++) m.box(-0.34 + i * 0.25, 0.94, 0.28 + i * 0.09, 0.24, 1.8, 0.09, i % 2 ? oak : '#773921', -0.13, 0, -0.35)
  m.box(0, 0.1, 0.45, 1.7, 0.2, 0.75, '#8b7674')

  // Slates over the roof, with a hole where the apple tree has pushed through.
  const pitch = Math.atan2(peak + 0.36, run), slope = Math.hypot(run, peak + 0.36)
  const hole = (side, along, z) => side > 0 && ((along - slope * 0.45) / 1.05) ** 2 + ((z + 2.25) / 1.3) ** 2 < 1
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 8; k++) {
        const along = (j + 0.5) * (slope / 7), z = 0.28 - (k + 0.5) * ((d + 0.56) / 8)
        if (hole(side, along, z)) continue
        const slipped = r() < 0.1 ? 0.2 : 0
        m.box(side * (along + slipped * 0.5) * Math.cos(pitch), h + peak + 0.16 - (along + slipped * 0.5) * Math.sin(pitch), z,
          slope / 7 + 0.09, 0.11, (d + 0.56) / 8 - 0.02, choose(r, ['#4a3950', '#54445c', '#635472', '#5a5a58', '#5f6548']),
          -side * (pitch - 0.05), 0, slipped)
      }
    m.beam([0, h + peak + 0.05, 0.3], [side * run, h - 0.31, 0.3], 0.11, timber, 4)
  }
  for (const z of [-1.4, -2.3, -3.1]) m.beam([0.1, h + peak - 0.1, z], [run - 0.2, h - 0.1, z], 0.07, timber, 4)
  m.box(0, h + 0.02, -d / 2, w * 2 - 0.2, 0.05, d - 0.2, '#33243a')
  // The chimney leans away from the tree.
  m.box(-1.45, h + 1.72, -3.2, 0.62, 2.1, 0.68, '#7d4c4b', 0.09)
  m.box(-1.55, h + 2.72, -3.2, 0.8, 0.2, 0.84, '#5c3a42', 0.09)
  m.beam([1.1, h, -2.2], [1.3, h + 2.1, -2.2], 0.22, bark, 6, 0.15)
  crown(m, r, 1.35, h + 1.35, -2.2, 0.86)
  // Ivy climbs the corner of the house.
  for (let i = 0; i < 70; i++) {
    const y = r() * r() * 3 + 0.05, side = r() < 0.72 ? 1 : -1
    const x = side * (w - r() * (0.95 - y * 0.24))
    m.blade([x, y, 0.16], [x + r() * 0.3 - 0.15, y - 0.22, 0.24], 0.1, choose(r, ['#5e7437', '#7a8a3a', '#4b6538', '#b9572c']))
  }
  m.mesh(g)
  shadow(g, 0, -d / 2, 8, 7)
  return g
}

function yard(parent, r) {
  const m = new Cut()
  for (const { type, x, s } of props) {
    if (type === 'crate') {
      m.box(x, 0.06, -s, 0.86, 0.08, 0.66, oak)
      for (const y of [0.17, 0.38]) {
        for (const side of [-1, 1]) {
          m.box(x, y, -s + side * 0.33, 0.88, 0.16, 0.05, '#b87a49')
          m.box(x + side * 0.42, y, -s, 0.05, 0.16, 0.66, '#a4683f')
        }
      }
      for (let i = 0; i < 14; i++) apple(m, x + (r() - 0.5) * 0.62, 0.22 + r() * 0.18, -s + (r() - 0.5) * 0.42, 0.85, choose(r, [red, '#dc342c', '#e6a52f']))
    } else {
      m.box(x, 0.56, -s, 1.25, 0.08, 0.8, oak, 0.12)
      for (const side of [-1, 1]) {
        m.box(x, 0.74, -s + side * 0.42, 1.35, 0.34, 0.06, '#a4683f', 0.12)
        m.beam([x + 0.4, 0.6, -s + side * 0.36], [x + 1.5, 0.52, -s + side * 0.36], 0.05, timber, 5)
        m.beam([x + 0.5, 0.6, -s + side * 0.3], [x + 0.55, 0, -s + side * 0.3], 0.05, timber, 5)
      }
      m.beam([x - 0.72, 0.34, -s - 0.07], [x - 0.72, 0.34, -s + 0.07], 0.34, timber, 10)
      m.beam([x - 0.72, 0.34, -s - 0.1], [x - 0.72, 0.34, -s + 0.1], 0.1, gold, 8)
      for (let i = 0; i < 12; i++) apple(m, x + (r() - 0.5) * 0.9, 0.62 + r() * 0.2, -s + (r() - 0.5) * 0.5, 0.95)
    }
    shadow(parent, x, -s, 1.9)
  }
  m.tube(stump.x, 0, -stump.s, 0.56, 0.5, bark, 9, 0.46)
  m.tube(stump.x, 0.5, -stump.s, 0.44, 0.03, '#d9a56c', 9)
  shadow(parent, stump.x, -stump.s, 1.8)
  for (const { x, s, size } of stones) {
    m.rings(x, 0, -s, [[0, size * 1.1, size], [0.5 * size + 0.1, size, size * 0.86], [size * 1.35, size * 0.55, size * 0.46]], 6,
      ['#7c717f', choose(r, ['#9a8f93', '#8c8089'])], r())
    m.tube(x - size * 0.2, size * 1.33, -s, size * 0.32, 0.03, '#8c983f', 5)
  }
  // A picker's ladder, left against a tree by the cottage.
  const rest = trees.filter(o => o.s > 8 && o.x < -3).sort((a, b) => a.x ** 2 - b.x ** 2)[0]
  if (rest) {
    const at = t => [rest.x + 0.95 - t * 0.5, t * 2.5, -rest.s + 1.55 - t * 0.55]
    for (const side of [-0.22, 0.22]) {
      const [a, b] = [at(0), at(1)]
      m.beam([a[0] + side, a[1], a[2]], [b[0] + side * 0.8, b[1], b[2]], 0.045, '#c08a52', 5)
    }
    for (let i = 1; i < 7; i++) {
      const [x, y, z] = at(i / 7)
      m.beam([x - 0.22, y, z], [x + 0.22, y, z], 0.034, '#a9713f', 4)
    }
  }
  m.mesh(parent)
}

const cupTree = 0.86

// A cup on a string beneath one branch, and the apple that keeps falling into it.
function chime(parent, cup, r) {
  const { x, s, treeX, treeS, height } = cup
  const body = appleTree(parent, { x: treeX, s: treeS, size: cupTree }, r)
  const limb = group(parent), m = new Cut(), top = 2.72
  m.beam([treeX, 1.5, -treeS], [x, top, -s], 0.12, bark, 6, 0.05)
  for (let i = 0; i < 6; i++) {
    const a = r() * TAU
    m.blade([x, top, -s], [x + Math.sin(a) * 0.4, top + 0.1 + r() * 0.2, -s + Math.cos(a) * 0.4], 0.12, choose(r, leaves), [0, 0.04, 0], [0, 1, 0])
  }
  m.mesh(limb)
  const swing = group(limb, x, top, -s), c = new Cut()
  const y = height - top
  for (const side of [-1, 1]) c.beam([0, 0, 0], [side * 0.2, y + 0.31, 0], 0.012, cream, 4)
  c.rings(0, y, 0, [[0, 0.14], [0.05, 0.17], [0.31, 0.23]], 10, tin)
  c.tube(0, y + 0.28, 0, 0.245, 0.045, '#dfe5e2', 10)
  c.tube(0, y + 0.316, 0, 0.19, 0.012, '#55444f', 10)
  c.box(0, y + 0.15, 0.215, 0.1, 0.13, 0.03, red)
  c.mesh(swing).scale.set(1.35, 1, 1.35)
  const fruit = new Cut()
  apple(fruit, 0, -0.15, 0, 0.95)
  const ball = fruit.mesh(limb, x, top - 0.12, -s)
  shadow(parent, x, -s, 0.75)

  const rim = height + 0.4, fall = 0.42
  const away = Math.atan2(ring.x - x, ring.s - s)
  let age = Infinity, struck = true, near = false
  return {
    body,
    limb,
    drop() {
      if (age > 3.4) {
        age = 0
        struck = false
      }
    },
    // Returns true as the apple hits the cup.
    update(dt, distance, reduce) {
      if (distance < 1.5 && !near) this.drop()
      near = distance < (near ? 1.9 : 1.5)
      age += dt
      const rung = !struck && age >= fall
      if (rung) struck = true
      const since = age - fall
      swing.rotation.z = reduce || since < 0 || since > 3 ? 0 : 0.34 * Math.sin(since * 9) * Math.exp(-since * 2)
      const t = Math.max(0, since)
      ball.visible = !reduce || age > 3.4
      if (age < fall) ball.position.set(x, top - 0.12 - (top - 0.12 - rim) * (age / fall) ** 2, -s)
      else if (age < 2.4) {
        // Hop out of the cup toward the ring, bounce once and roll to a stop.
        const land = 0.62, d = Math.min(t, 1.4) * 0.72
        const arc = t < land ? rim * (1 - (t / land) ** 2) + 1.7 * (t / land) * (1 - t / land)
          : t < 1 ? 0.7 * Math.sin(((t - land) / (1 - land)) * Math.PI) * 0.4 : 0
        ball.position.set(x + Math.sin(away) * d, 0.16 + arc, -s - Math.cos(away) * d)
        ball.rotation.z = t < 1.4 ? -t * 6 : -8.4
        ball.scale.setScalar(clamp((2.4 - age) * 4, 0.001, 1))
      } else {
        // A new apple swells on the branch.
        ball.position.set(x, top - 0.12, -s)
        ball.rotation.z = 0
        ball.scale.setScalar(clamp(age - 2.4, 0.001, 1))
      }
      return rung
    },
  }
}

// Now and then an apple rolls in from the broken fence and stops by the cottage.
function rollingApple(parent) {
  const m = new Cut()
  apple(m, 0, -0.17, 0, 1.1, '#e2342c')
  const ball = m.mesh(parent)
  const line = paths[0].slice(0, 4), spans = line.slice(1).map(([x, s], i) => Math.hypot(x - line[i][0], s - line[i][1]))
  const total = spans.reduce((a, b) => a + b)
  let age = 0
  return (dt, reduce) => {
    age = (age + dt) % 15
    const t = reduce ? 1 : Math.min(1, age / 6)
    let d = total * (1 - (1 - t) ** 2), i = 0
    while (i < spans.length - 1 && d > spans[i]) d -= spans[i++]
    const k = d / spans[i], [ax, as] = line[i], [bx, bs] = line[i + 1]
    ball.position.set(ax + (bx - ax) * k + 0.4, 0.2 + Math.abs(Math.sin(t * 19)) * 0.3 * (1 - t), -(as + (bs - as) * k))
    ball.rotation.x = (total * (1 - (1 - t) ** 2)) / 0.19
    ball.scale.setScalar(reduce ? 1 : clamp((15 - age) * 2, 0.001, 1))
  }
}

function dragonflies(parent) {
  const flies = [[17.6, 5.9, '#2b8fa3'], [19.4, 2.2, '#c2333a'], [16.9, 2, '#e0a02f']].map(([x, s, color], i) => {
    const g = group(parent, x, 1.2, -s), body = new Cut(), wing = new Cut()
    body.beam([0, 0, 0.12], [0, 0, -0.5], 0.05, color, 5, 0.02)
    body.beam([0, 0, 0.12], [0, 0, 0.24], 0.075, shade(color, 0.7), 6)
    body.mesh(g)
    for (const side of [-1, 1])
      for (const z of [0.04, -0.12]) wing.blade([0, 0.03, z], [side * 0.46, 0.05, z - 0.06], 0.07, '#d8f1ea', [0, 0, 0], [0, 1, 0])
    return { g, wings: wing.mesh(g), x, s, i }
  })
  return (t, reduce) => {
    if (reduce) return
    for (const { g, wings, x, s, i } of flies) {
      const a = t * 0.8 + i * 2
      g.position.set(x + Math.sin(a) * 1.1, 1.2 + Math.sin(t * 2.3 + i) * 0.24, -s + Math.sin(a * 1.7) * 0.7)
      g.rotation.y = Math.atan2(Math.cos(a), Math.cos(a * 1.7))
      wings.scale.y = 1 + Math.sin(t * 50 + i) * 6
    }
  }
}

// The healing apple is a pickup, so it's drawn with the other items. `g` stands where the knight
// picks it up, and the apple rests on the stump behind.
export function healingApple(g, m, { x, s }) {
  apple(m, stump.x - x, stump.height, s - stump.s, 2.1, '#f0b62e')
  glow(g, stump.x - x, stump.height + 0.32, s - stump.s + 0.1, 2.4)
}

// Builds the orchard. The function it returns takes the same arguments as the village's, every frame.
// `heard` is told about sounds: 'cup' with its note, and 'frog'.
export function appleOrchard(parent, heard = () => {}) {
  const r = random(431)
  ground(parent, r)
  boundaries(parent, r)
  shore(parent, r)
  ciderGate(parent)
  yard(parent, r)
  const house = ruin(parent, r)
  const chimes = cups.map(cup => chime(parent, cup, r))
  const folding = [
    ...trees.map(o => ({ ...o, g: appleTree(parent, o, r) })),
    ...cups.map(({ treeX, treeS }, i) => ({ x: treeX, s: treeS, size: cupTree, g: chimes[i].body, limb: chimes[i].limb })),
  ]
  const roll = rollingApple(parent), fly = dragonflies(parent)
  let time = 0, ambient = 3, croak = 2

  return (s, dt, x, reduce) => {
    time += dt
    // Fold down whatever stands between the camera and the knight, or hangs over their head.
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 13)
    for (const o of folding) {
      const behind = s - o.s
      const fold = clamp((behind + 1.8) * 2, 0, 1) * clamp((4.4 - behind) * 1.5, 0, 1) * clamp((2.3 - Math.abs(x - o.x)) * 1.6, 0, 1)
      o.g.scale.y += (o.size * (1 - 0.95 * fold) - o.g.scale.y) * ease
      if (o.limb) o.limb.scale.y = o.g.scale.y / o.size
    }
    const behind = s - cottage.s
    const fold = clamp(behind - 3, 0, 1) * clamp(4.6 - Math.abs(x - cottage.x), 0, 1)
    house.scale.y += (1 - 0.92 * fold - house.scale.y) * ease

    ambient -= dt
    if (ambient < 0) {
      ambient = 4 + r() * 4
      chimes[Math.floor(r() * chimes.length)].drop()
    }
    chimes.forEach((c, i) => {
      if (c.update(dt, Math.hypot(x - cups[i].x, s - cups[i].s), reduce) && Math.hypot(x - ring.x, s - ring.s) < 9)
        heard('cup', cups[i].note)
    })
    croak -= dt
    if (croak < 0) {
      croak = 2.6 + r() * 2.4
      if (x > 6) heard('frog', 118 + r() * 40)
    }
    roll(dt, reduce)
    fly(time, reduce)
  }
}
