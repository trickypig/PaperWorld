import { Cut, TAU, choose, clamp, cream, glow, gold, group, random, red, shadow } from '../../paper.js'
import { house, lantern, maple, tree } from '../../village.js'
import { apple, appleTree } from '../orchard/diorama.js'
import {
  cart, cider, exits, footpathDistance, gate, hedgeGap, lamps, merchant, mill, oakPath, orchardPath, pasture, road,
  roadDistance, tub,
} from './layout.js'

const timber = '#5b312d', oak = '#88442d', plank = '#a8653f', rail = '#9b5f3c', post = '#6b3b31'
const grass = ['#6f8038', '#93983c', '#b9a53a', '#587337', '#a8a243']
const meadow = ['#5d7d3b', '#7c9440', '#90a348', '#4f7338']
const leaves = ['#4f6b35', '#6b8038', '#83903d', '#a9552b', '#c8872f']
const [west, east, south] = exits
// The orchard lies this far below the road.
const drop = 1.7
const edge = -1.2, foot = -3.9
const height = s => (s > edge ? 0 : s < foot ? -drop : (-drop * (edge - s)) / (edge - foot))

// Visit points every `step` along a path, with the direction of travel.
function along(line, step, visit) {
  for (let i = 1; i < line.length; i++) {
    const [ax, as] = line[i - 1], [bx, bs] = line[i]
    const length = Math.hypot(bx - ax, bs - as), n = Math.ceil(length / step)
    for (let j = 0; j < n; j++) visit(ax + ((bx - ax) * j) / n, as + ((bs - as) * j) / n, (bx - ax) / length, (bs - as) / length)
  }
}

function flower(m, r, x, s, h, color) {
  m.beam([x, 0, -s], [x, h, -s], 0.018, '#587337', 3)
  const turn = r() * TAU
  for (let i = 0; i < 5; i++) {
    const a = turn + (i * TAU) / 5
    m.blade([x, h, -s], [x + Math.sin(a) * 0.17, h + 0.07, -s + Math.cos(a) * 0.17], 0.075, color, [0, 0, 0], [0, 1, 0])
  }
  m.tube(x, h, -s, 0.05, 0.06, color === gold ? '#a8532c' : gold, 5)
}

function ground(parent, r) {
  const m = new Cut()
  const strip = (from, to, color) =>
    m.quad([-60, height(from), -from], [60, height(from), -from], [60, height(to), -to], [-60, height(to), -to], color)
  strip(edge, 60, '#9a9a43')
  strip(foot, edge, '#95983f')
  strip(-21.5, foot, '#87903f')
  m.quad([pasture.west, 0.006, -pasture.front], [pasture.east, 0.006, -pasture.front],
    [pasture.east, 0.006, -pasture.back], [pasture.west, 0.006, -pasture.back], '#84973f')

  // The painted road, with two cart ruts and stones along its edges.
  along(road, 0.35, (x, s) => m.tube(x, 0.003, -s, 1.32 + r() * 0.16, 0.012, '#dcb174', 10))
  along(road, 0.3, (x, s, dx, ds) => {
    for (let i = 0; i < 3; i++) {
      const across = (r() - 0.5) * 2.5
      m.box(x - ds * across, 0.02 + r() * 0.006, -(s + dx * across), 0.34 + r() * 0.36, 0.012, 0.24 + r() * 0.24,
        choose(r, ['#e7bf84', '#d6a669', '#e0b478', '#edc98f']), 0, 0, Math.atan2(ds, dx) + (r() - 0.5) * 0.24)
    }
    for (const side of [-1, 1]) {
      const rut = side * 0.52 + (r() - 0.5) * 0.05
      m.box(x - ds * rut, 0.03, -(s + dx * rut), 0.4, 0.006, 0.12, '#bd8a55', 0, 0, Math.atan2(ds, dx))
      if (r() < 0.3 && footpathDistance(x, s) > 1.7) {
        const kerb = side * (1.42 + r() * 0.16)
        m.rings(x - ds * kerb, 0, -(s + dx * kerb), [[0, 0.2, 0.17], [0.12, 0.17, 0.14], [0.17, 0.08]], 6,
          choose(r, ['#b69a86', '#9b8580', '#c9ad90']), r())
      }
    }
  })
  // The muddier path down to the orchard, with log steps in the bank.
  along(orchardPath, 0.3, (x, s) => {
    if (s < edge) return
    m.tube(x, 0.002, -s, 0.86 + r() * 0.2, 0.007, '#b98a50', 9)
    for (let i = 0; i < 3; i++)
      m.tube(x + (r() - 0.5) * 1.5, 0.01, -s + (r() - 0.5) * 0.4, 0.1 + r() * 0.2, 0.008, choose(r, ['#c39658', '#ab7c45', '#cda262']), 6)
  })
  for (let i = 0; i < 9; i++) {
    const s = edge - i * 0.3
    m.box(south.x + r() * 0.16, height(s) + 0.05, -s, 1.9 + r() * 0.4, 0.13, 0.22, choose(r, ['#94633f', '#a16f45', '#87593b']), 0, 0, r() * 0.08)
  }
  for (let i = 0; i < 60; i++)
    m.tube(south.x + (r() - 0.5) * 1.7, -drop + 0.003, -foot + r() * 7, 0.2 + r() * 0.3, 0.01, choose(r, ['#c39658', '#ab7c45', '#b98a50']), 7)

  // A fainter track leads north. Few feet have used it.
  along(oakPath, 0.26, (x, s) => {
    if (r() < 0.62) m.tube(x + (r() - 0.5) * 0.9, 0.004, -s, 0.13 + r() * 0.26, 0.006, choose(r, ['#b9a65a', '#ad9850', '#c2ac62']), 6)
  })

  for (let i = 0; i < 6400; i++) {
    const x = r() * 66 - 33, s = r() * 36 - 7.5
    const lane = roadDistance(x, s), side = footpathDistance(x, s)
    if (lane < 1.5 || side < (s > 9.5 ? 0.45 : 1) || Math.hypot(x - mill.x, s - mill.s) < 3.6) continue
    const field = x > pasture.west && x < pasture.east && s > pasture.front && s < pasture.back
    const h = (field ? 0.1 : 0.14) + r() * (field ? 0.16 : 0.32), y = height(s), color = choose(r, field ? meadow : grass)
    for (let k = -1; k <= 1; k++)
      m.blade([x, y, -s], [x + k * h * 0.6, y + h * (1 - r() * 0.4), -s + r() * 0.3], h * 0.2, color)
  }
  // Wildflowers edge the lane, thickest where nobody walks.
  for (let i = 0; i < 3200; i++) {
    const x = r() * 42 - 21, s = r() * 22 - 0.9, lane = roadDistance(x, s)
    const drift = 0.5 + 0.5 * Math.sin(x * 0.9 + 1.7 * Math.sin(s * 0.7))
    if (lane < 1.55 || lane > 1.7 + drift * 2.2 || footpathDistance(x, s) < 1.05) continue
    if (Math.hypot(x - mill.x, s - mill.s) < 3.9 || r() > 0.62) continue
    flower(m, r, x, s, 0.24 + r() * 0.3, choose(r, drift > 0.55 ? [cream, '#fff6df', gold] : ['#f0633a', '#f58b5a', cream, '#8d6aa8']))
  }
  // Grass worn away around the mill by years of walking.
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU, d = 1.9 + r() * 1.75
    m.tube(mill.x + Math.sin(a) * d, 0.004 + r() * 0.01, -mill.s - Math.cos(a) * d, 0.2 + r() * 0.24, 0.01,
      choose(r, ['#c39658', '#b5874c', '#cda262', '#bd9156']), 6)
  }
  // Windfalls along the trail.
  for (const [x, s] of [[-2.3, 8.4], [-0.9, 5.8], [-2.4, 4.7], [0.3, 3.2], [-1, 1.3], [0.8, -0.5]])
    apple(m, x, 0.01, -s, 0.85, choose(r, [red, '#d42d2b']))
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function fences(parent, r) {
  const m = new Cut()
  function run(ax, as, bx, bs, missing = []) {
    const length = Math.hypot(bx - ax, bs - as), n = Math.round(length / 1.5)
    const at = i => [ax + ((bx - ax) * i) / n, as + ((bs - as) * i) / n]
    for (let i = 0; i <= n; i++) {
      const [x, s] = at(i)
      m.box(x, 0.5, -s, 0.17, 1.04, 0.17, post, (r() - 0.5) * 0.12)
      m.box(x, 1.03, -s, 0.22, 0.06, 0.22, '#8a4f3c')
      if (i === n) continue
      const [u, v] = at(i + 1)
      for (const h of [0.35, 0.76]) {
        if (missing.includes(i) && h > 0.5) continue
        const tilt = (r() - 0.5) * 0.08
        m.beam([x, h - tilt, -s], [u, h + tilt, -v], 0.062, rail, 4)
      }
    }
  }
  run(pasture.west, pasture.front, pasture.east, pasture.front)
  run(pasture.east, pasture.front, pasture.east, pasture.back)
  run(pasture.west, pasture.front, pasture.west, pasture.back)
  run(pasture.west, pasture.back, pasture.east, pasture.back)
  run(west.x - 0.2, -0.5, west.x - 0.2, west.s - 1.9)
  run(east.x + 0.2, -0.5, east.x + 0.2, east.s - 1.9, [3])
  run(west.x - 0.2, -0.5, south.x - 1.9, -0.5, [4])
  run(south.x + 1.9, -0.5, east.x + 0.2, -0.5, [2])
  // The broken fence. Its rails lie where the apples knocked them.
  m.box(-1.55, 0.36, 0.5, 0.18, 0.76, 0.18, post, 0.42)
  m.box(1.6, 0.36, 0.4, 0.18, 0.76, 0.18, post, -0.46)
  m.beam([-1.6, 0.52, 0.45], [-0.95, 0.06, -1], 0.062, rail, 4)
  m.beam([1.7, 0.09, 0.8], [1.25, 0.07, -0.8], 0.062, rail, 4)
  m.beam([1.9, 0.76, 0.5], [1.35, 0.35, 0.4], 0.062, rail, 4)

  // Hay and a drinking trough for the sheep.
  m.box(-9.6, 0.34, -17.6, 2, 0.5, 0.75, oak)
  m.box(-9.6, 0.56, -17.6, 1.76, 0.09, 0.52, '#4ba3ad')
  for (let i = 0; i < 70; i++) {
    const x = -5.8 + (r() - 0.5) * 1.5, z = -17.2 + (r() - 0.5) * 0.9, y = r() * 0.5
    m.blade([x, y, z], [x + (r() - 0.5) * 0.7, y + 0.3, z + (r() - 0.5) * 0.7], 0.06, choose(r, ['#e4b84d', '#d2a03c', '#f0cb68']))
  }
  m.mesh(parent)
}

// A clipped hedge along the north side, and a wattle hurdle across the gap.
function hedge(parent, r) {
  const m = new Cut()
  for (let x = pasture.east + 0.7; x < 19; x += 0.72) {
    if (Math.abs(x - hedgeGap.x) < hedgeGap.half + 0.25) continue
    const z = -hedgeGap.s + (r() - 0.5) * 0.2, h = 1.15 + r() * 0.3
    m.rings(x, 0, z, [[0, 0.5, 0.46], [h * 0.45, 0.66, 0.6], [h * 0.85, 0.52, 0.5], [h, 0.22]], 7, ['#3f5a33', '#526f38', '#6c843d'], r())
    for (let i = 0; i < 26; i++) {
      const a = r() * TAU, y = 0.12 + r() * h * 0.9, d = 0.6 - Math.abs(y / h - 0.45) * 0.4
      const from = [x + Math.sin(a) * d, y, z + Math.cos(a) * d * 0.9]
      m.blade(from, [from[0] + Math.sin(a) * 0.2, y + 0.16, from[2] + Math.cos(a) * 0.2], 0.09, choose(r, leaves), [0, 0.03, 0], [0, 1, 0])
    }
    if (r() < 0.35) for (let i = 0; i < 5; i++) m.tube(x + (r() - 0.5) * 0.8, 0.4 + r() * 0.6, z + 0.56, 0.055, 0.09, red, 5)
  }
  const { x, s, half } = hedgeGap, z = -s
  for (const side of [-1, 1]) m.box(x + side * half, 0.72, z, 0.16, 1.46, 0.16, post, side * 0.05)
  for (let i = 0; i < 7; i++) {
    const u = x - half + 0.18 + i * ((half * 2 - 0.36) / 6)
    m.beam([u, 0.05, z], [u, 1.12, z], 0.045, timber, 5)
  }
  for (let i = 0; i < 8; i++) {
    const y = 0.17 + i * 0.12
    for (let j = 0; j < 6; j++) {
      const u = x - half + (j * half) / 3, bow = (j + i) % 2 ? 0.07 : -0.07
      m.beam([u, y, z - bow], [u + half / 3, y, z + bow], 0.05, choose(r, ['#a87646', '#956139', '#b98852']), 4)
    }
  }
  // A scrap of red cloth marks the way for later.
  m.triangle([x + half, 1.32, z + 0.12], [x + half + 0.09, 0.96, z + 0.14], [x + half + 0.66, 1.05, z + 0.12], red)
  m.mesh(parent)
}

// Lookout Oak, on its hill to the north.
function lookout(parent, r) {
  const g = group(parent, 2.6, 0, -28), m = new Cut()
  m.rings(0, -0.1, 0, [[0, 9, 5.6], [0.6, 6.6, 4], [1.15, 3.2, 2]], 14, ['#8d933f', '#a09c47'])
  m.beam([0, 0.9, 0], [0.2, 4.4, 0], 1.05, '#54303a', 9, 0.66)
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7
    m.beam([Math.sin(a) * 0.6, 1.6, Math.cos(a) * 0.6], [Math.sin(a) * 1.9, 0.95, Math.cos(a) * 1.4], 0.3, '#54303a', 5, 0.06)
    m.beam([0.2, 3.6, 0], [Math.sin(a) * 2.7, 5.6, Math.cos(a) * 1.9], 0.36, '#54303a', 6, 0.14)
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, d = 0.75 * Math.sqrt(i), x = Math.sin(a) * d * 1.5, z = Math.cos(a) * d
    const y = 5.1 + (1 - i / 13) * 2.2, size = 1.35 + r() * 0.4
    m.rings(x, y, z, [[0, size * 0.65], [0.7, size * 1.1], [1.5, size * 0.85], [2.1, size * 0.3]], 8, ['#a8482a', '#cf6b2c', '#e4953a'], r())
    for (let k = 0; k < 11; k++) {
      const turn = r() * TAU
      maple(m, x + Math.sin(turn) * size, y + 0.4 + r() * 1.3, z + Math.cos(turn) * size, 0.5 + r() * 0.4,
        choose(r, ['#e8892f', '#d2612b', '#f0ab3e', '#c24a2b']), r() * TAU)
    }
  }
  // Its ladder and lookout platform.
  m.box(0.1, 4.25, 1.2, 2.7, 0.16, 1.3, plank)
  for (const u of [-1.15, 0, 1.35]) m.box(u, 4.65, 1.8, 0.1, 0.8, 0.1, timber)
  m.box(0.1, 5, 1.8, 2.7, 0.1, 0.1, timber)
  for (const u of [-0.75, -0.2]) m.beam([u - 0.15, 0.9, 2.5], [u, 4.6, 1.85], 0.06, '#d8a463', 5)
  for (let i = 1; i < 9; i++) {
    const t = i / 9, u = -0.62 + t * 0.12
    m.beam([u - 0.3, 0.9 + t * 3.6, 2.5 - t * 0.63], [u + 0.3, 0.9 + t * 3.6, 2.5 - t * 0.63], 0.045, '#c28a4d', 4)
  }
  m.mesh(g)
}

// Birch Bridge, where the road meets the river.
function whiteBridge(parent, r) {
  const m = new Cut(), g = group(parent, 23.2, 0, -17)
  g.rotation.y = 0.47
  // The river runs at right angles to the road.
  m.box(0, 0.012, 0, 5.6, 0.02, 44, '#c9a765')
  m.box(0, 0.026, 0, 4.7, 0.02, 44, '#2f9fae')
  for (let i = 0; i < 90; i++)
    m.box((r() - 0.5) * 4, 0.045, (r() - 0.5) * 42, 0.07, 0.012, 0.3 + r() * 1.1, choose(r, ['#69ccd2', '#b8e1ce', '#1e8799']))
  const n = 16, half = 4.3
  const deck = x => 0.14 + 1.35 * Math.cos((x / half) * (Math.PI / 2))
  const vault = x => (Math.abs(x) < 2.35 ? 1.12 * Math.sqrt(1 - (x / 2.35) ** 2) : 0)
  for (let i = 0; i < n; i++) {
    const a = -half + (i * 2 * half) / n, b = a + (2 * half) / n, mid = (a + b) / 2
    m.quad([a, deck(a), 1.4], [b, deck(b), 1.4], [b, deck(b), -1.4], [a, deck(a), -1.4], i % 2 ? '#f1d4a2' : '#e9c690')
    m.quad([a, vault(a), 1.4], [b, vault(b), 1.4], [b, vault(b), -1.4], [a, vault(a), -1.4], '#745366')
    for (const z of [1.4, -1.4]) {
      m.quad([a, vault(a), z], [b, vault(b), z], [b, deck(b), z], [a, deck(a), z], i % 2 ? '#ffedbf' : '#f3d9ae')
      m.beam([a, deck(a) + 0.62, z], [b, deck(b) + 0.62, z], 0.11, '#fff3d2', 4)
      m.box(mid, deck(mid) + 0.3, z, 0.17, 0.62, 0.17, '#ffe9bd')
    }
  }
  for (const x of [-half, half])
    for (const z of [1.4, -1.4]) {
      m.box(x, 0.65, z, 0.42, 1.3, 0.42, '#f6dcae')
      m.box(x, 1.34, z, 0.54, 0.12, 0.54, gold)
      lantern(g, x, 1.4, z, 0.6)
    }
  m.mesh(g)
  // White birches along the banks.
  const b = new Cut()
  for (const [x, z, h] of [[-3.9, -3.6, 4.4], [-4.6, -5.4, 5], [4.2, -4.4, 4.7], [-3.8, 5.8, 3.9], [4.4, -8, 5]]) {
    b.tube(x, 0, z, 0.2, h, '#fff2cb', 7, 0.11)
    for (let i = 0; i < 7; i++) b.box(x + (r() - 0.5) * 0.2, 0.4 + i * h * 0.12, z + 0.17, 0.18, 0.06, 0.05, '#513746')
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4
      b.rings(x + Math.sin(a) * 0.7, h - 0.9 + i * 0.28, z + Math.cos(a) * 0.7, [[0, 0.5], [0.5, 0.86], [1.15, 0.28]], 7,
        ['#db7722', choose(r, ['#ef9d12', '#f8c132'])], r())
    }
  }
  b.mesh(g)
}

// The gate itself. Its two leaves swing open as the knight comes near, then drift back.
function bigGate(parent, r) {
  const g = group(parent, gate.x, 0, -gate.s), m = new Cut(), w = gate.half
  g.rotation.y = gate.angle
  for (const side of [-1, 1]) {
    const x = side * w
    m.box(x, 0.34, 0, 0.88, 0.68, 0.88, '#806a6c')
    m.box(x, 0.74, 0, 0.98, 0.14, 0.98, '#a48a80')
    for (let i = 0; i < 5; i++) m.box(x + (r() - 0.5) * 0.5, 0.14 + i * 0.12, 0.45, 0.3, 0.1, 0.03, choose(r, ['#968084', '#6f5b61']))
    m.box(x, 2.35, 0, 0.44, 3.2, 0.44, '#70382f')
    m.box(x, 3.02, 0, 0.56, 0.16, 0.56, gold)
    m.beam([x, 2.85, 0], [x - side * 0.95, 3.72, 0], 0.11, timber, 4)
    m.beam([x, 2.95, 0], [x + side * 0.62, 3.72, 0], 0.09, timber, 4)
  }
  m.box(0, 3.78, 0, w * 2 + 1.5, 0.32, 0.42, '#8b4232')
  m.box(0, 4.16, 0, w * 2 + 0.9, 0.14, 0.3, timber)
  // A narrow red roof of folded shingles.
  const run = w + 1
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 13; i++)
        m.box(-run + ((i + 0.5) * run * 2) / 13, 4.72 - j * 0.2, side * (0.14 + j * 0.22), (run * 2) / 13 - 0.02, 0.09, 0.31,
          choose(r, [red, '#a81533', '#cf2a37', '#93162f']), 0, side * 0.72)
    m.triangle([side * run, 4.24, 0.6], [side * run, 4.24, -0.6], [side * run, 4.8, 0], '#d9a06b')
    m.tube(side * run, 4.74, 0, 0.11, 0.3, gold, 6, 0.02)
  }
  m.box(0, 4.83, 0, run * 2 + 0.1, 0.12, 0.16, '#7c1a30')
  m.mesh(g)
  for (const side of [-1, 1]) {
    lantern(g, side * (w + 0.62), 2.55, 0, 0.72)
    shadow(g, side * w, 0, 1.9)
  }
  glow(g, 0, 2.7, 0, 6)

  const sign = group(g, 0, 3.62, 0), c = new Cut()
  for (const side of [-1, 1]) c.box(side * 0.68, -0.13, 0, 0.05, 0.3, 0.05, timber)
  c.box(0, -0.66, 0, 1.86, 0.86, 0.12, timber)
  c.box(0, -0.66, 0, 1.7, 0.7, 0.16, '#f3c77a')
  apple(c, 0, -0.95, 0.16, 1.7)
  apple(c, 0, -0.95, -0.16, 1.7)
  for (const side of [-1, 1]) c.blade([side * 0.34, -0.8, 0.1], [side * 0.7, -0.5, 0.1], 0.09, '#7c8f3a')
  c.mesh(sign)

  const doors = [-1, 1].map(side => {
    const door = group(g, side * (w - 0.24), 0, 0), d = new Cut(), length = w - 0.36
    const x = t => -side * length * t
    for (const y of [0.36, 0.68, 1]) d.box(x(0.5), y, 0, length, 0.12, 0.07, plank)
    for (const t of [0.03, 0.97]) d.box(x(t), 0.72, 0, 0.13, 1.06, 0.12, oak)
    d.beam([x(0.05), 0.32, 0.04], [x(0.95), 1.04, 0.04], 0.05, plank, 4)
    d.mesh(door)
    return { door, side }
  })
  let open = 0.5, time = 0
  return {
    update(dt, x, s, reduce) {
      time += dt
      const distance = Math.hypot(x - gate.x, s - gate.s)
      // The roof covers the road just behind the gate, so fold it while the knight is there.
      const behind = s - gate.s - (x - gate.x) * Math.tan(gate.angle)
      const fold = clamp((behind - 1.1) * 2, 0, 1) * clamp((6.2 - behind) * 1.5, 0, 1) * clamp((3.9 - Math.abs(x - gate.x)) * 1.6, 0, 1)
      g.scale.y += (1 - 0.9 * fold - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 13))
      const target = distance < 5.2 ? 1.72 : 0.5
      open += (target - open) * (reduce ? 1 : 1 - Math.exp(-dt * 5))
      for (const { door, side } of doors) door.rotation.y = -side * open
      sign.rotation.x = reduce ? 0 : 0.07 * Math.sin(time * 1.7)
    },
  }
}

function handcart(parent, r) {
  const g = group(parent, cart.x, 0, -cart.s), m = new Cut()
  g.rotation.y = 0.16
  m.box(0, 0.78, 0, 2.3, 0.12, 1.25, oak)
  for (const side of [-1, 1]) {
    m.box(0, 1.02, side * 0.62, 2.36, 0.4, 0.08, side > 0 ? '#1f7f8c' : '#186573')
    m.box(0, 1.23, side * 0.64, 2.46, 0.08, 0.12, gold)
    m.box(side * 1.15, 1.02, 0, 0.08, 0.4, 1.25, '#1b7280')
    m.beam([-1.1, 0.8, side * 0.5], [-2.15, 0.14, side * 0.42], 0.055, timber, 5)
    // Wheels, with a few spokes.
    const z = side * 0.76
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12, b = ((i + 1) * TAU) / 12, at = t => [0.3 + Math.sin(t) * 0.56, 0.57 + Math.cos(t) * 0.56, z]
      m.beam(at(a), at(b), 0.065, timber, 4)
      if (i % 2) m.beam([0.3, 0.57, z], at(a), 0.035, '#b9824e', 4)
    }
    m.beam([0.3, 0.57, z - 0.08], [0.3, 0.57, z + 0.08], 0.14, gold, 8)
  }
  // Apples heaped at one end, cider barrels at the other.
  for (let i = 0; i < 46; i++) {
    const u = 0.52 + (r() - 0.5) * 1.05, z = (r() - 0.5) * 0.95
    apple(m, u, 1.02 + r() * 0.34 * (1 - Math.abs(z)), z, 0.92, choose(r, [red, '#dc342c', '#e6a52f', '#c9202f']))
  }
  for (const [u, z] of [[-0.72, 0.28], [-0.7, -0.3]]) {
    m.rings(u, 0.84, z, [[0, 0.24], [0.36, 0.31], [0.74, 0.24]], 10, '#a8653f')
    for (const y of [0.98, 1.4]) m.tube(u, y, z, 0.305, 0.06, '#45323f', 10)
    m.tube(u, 1.57, z, 0.21, 0.03, '#d9a56c', 10)
  }
  // A striped awning keeps the sun off.
  for (const u of [-1.05, 1.05]) for (const z of [-0.56, 0.56]) m.beam([u, 1.1, z], [u, 2.42 - z * 0.24, z], 0.045, timber, 5)
  for (let i = 0; i < 9; i++) {
    const u = -1.16 + i * 0.29, paint = i % 2 ? '#ffd998' : red
    m.box(u, 2.44, 0, 0.29, 0.05, 1.5, paint, 0, 0.24)
    m.quad([u - 0.145, 2.27, 0.73], [u + 0.145, 2.27, 0.73], [u + 0.145, 2.07, 0.75], [u - 0.145, 2.07, 0.75], paint)
    m.triangle([u - 0.145, 2.07, 0.75], [u + 0.145, 2.07, 0.75], [u, 1.95, 0.75], paint)
  }
  m.mesh(g)
  shadow(g, 0, 0, 3.4, 2.4)
}

// A hedgehog dozing in the sun. They lift their hat and mug to anyone who stops.
function hedgehog(parent, r) {
  const g = group(parent, merchant.x, 0, -merchant.s), seat = new Cut()
  g.scale.setScalar(1.2)
  seat.rings(0, 0, -0.05, [[0, 0.42], [0.16, 0.46], [0.3, 0.4]], 9, ['#c69a55', '#dab468'])
  seat.mesh(g)
  shadow(g, 0, 0, 1.6)
  const body = group(g, 0, 0.28, 0), b = new Cut()
  b.rings(0, 0, 0, [[0, 0.36, 0.32], [0.3, 0.41, 0.35], [0.62, 0.28, 0.25], [0.72, 0.16]], 10, ['#1f7f8c', '#2590a0', '#1b7280'])
  b.box(0, 0.32, 0.345, 0.2, 0.44, 0.03, '#f0d3a0')
  for (const side of [-1, 1]) {
    b.beam([side * 0.17, 0.06, 0.2], [side * 0.24, -0.06, 0.62], 0.11, '#4b3140', 7, 0.1)
    b.beam([side * 0.24, -0.1, 0.62], [side * 0.26, 0.1, 0.68], 0.105, '#6e402f', 7, 0.09)
  }
  // Spines over the back of the coat.
  for (let i = 0; i < 80; i++) {
    const a = Math.PI + (r() - 0.5) * 3.1, y = 0.06 + r() * 0.66, d = 0.34 - y * 0.12
    const from = [Math.sin(a) * d, y, Math.cos(a) * d]
    b.blade(from, [from[0] * 1.85, y + 0.2, from[2] * 1.85], 0.045, choose(r, ['#5b3d3c', '#7a5344', '#a97c55', '#3f2b35']))
  }
  b.tube(0, 0.64, 0, 0.24, 0.1, red, 9, 0.21)
  b.triangle([0.05, 0.7, 0.23], [0.24, 0.68, 0.2], [0.2, 0.4, 0.38], red)
  b.mesh(body)

  const head = group(body, 0, 0.72, 0), h = new Cut()
  h.rings(0, 0, 0, [[0, 0.2], [0.18, 0.31, 0.29], [0.36, 0.26, 0.24], [0.48, 0.12]], 10, ['#e8c08a', '#dfb27c', '#7a5344'])
  h.beam([0, 0.15, 0.18], [0, 0.11, 0.52], 0.16, '#f0cd98', 8, 0.055)
  h.beam([0, 0.115, 0.5], [0, 0.115, 0.58], 0.06, '#2d1f2c', 7)
  for (const side of [-1, 1]) h.rings(side * 0.24, 0.3, 0.02, [[0, 0.05], [0.07, 0.09, 0.05], [0.15, 0.04]], 7, '#c58d62')
  for (let i = 0; i < 46; i++) {
    const a = Math.PI + (r() - 0.5) * 3.5, y = 0.12 + r() * 0.34, d = 0.27
    const from = [Math.sin(a) * d, y, Math.cos(a) * d]
    h.blade(from, [from[0] * 1.75, y + 0.16, from[2] * 1.75], 0.04, choose(r, ['#5b3d3c', '#7a5344', '#a97c55']))
  }
  h.mesh(head)
  const eyes = [true, false].map(awake => {
    const e = new Cut()
    for (const side of [-1, 1])
      if (awake) {
        e.beam([side * 0.125, 0.23, 0.22], [side * 0.13, 0.23, 0.295], 0.048, '#21151f', 7)
        e.box(side * 0.115, 0.25, 0.297, 0.024, 0.024, 0.01, '#fff6df')
      } else e.box(side * 0.13, 0.21, 0.272, 0.1, 0.022, 0.03, '#3a2430', side * 0.25)
    return e.mesh(head)
  })
  const hat = group(head, 0, 0.36, 0), c = new Cut()
  c.tube(0, 0, 0, 0.44, 0.04, '#e0b04a', 11, 0.4)
  c.tube(0, 0.03, 0, 0.255, 0.2, '#efc35c', 9, 0.2)
  c.tube(0, 0.045, 0, 0.262, 0.07, red, 9, 0.25)
  c.mesh(hat)
  const arms = [-1, 1].map(side => {
    const arm = group(body, side * 0.32, 0.54, 0.05), a = new Cut()
    a.beam([0, 0, 0], [side * 0.05, -0.3, 0.12], 0.085, '#2590a0', 7, 0.075)
    a.beam([side * 0.05, -0.3, 0.12], [side * 0.03, -0.36, 0.17], 0.07, '#e8c08a', 7)
    if (side > 0) {
      a.tube(0.03, -0.42, 0.24, 0.1, 0.22, '#a8653f', 9, 0.11)
      a.tube(0.03, -0.21, 0.24, 0.112, 0.05, cream, 9, 0.08)
      a.beam([0.13, -0.26, 0.24], [0.19, -0.34, 0.24], 0.022, timber, 4)
    }
    a.mesh(arm)
    return arm
  })
  // Three folded Zs drift up while they sleep.
  const dreams = [0, 1, 2].map(() => {
    const z = new Cut()
    z.box(0, 0.12, 0, 0.24, 0.05, 0.03, cream)
    z.box(0, -0.12, 0, 0.24, 0.05, 0.03, cream)
    z.box(0, 0, 0, 0.3, 0.05, 0.03, cream, 0.82)
    return z.mesh(g, 0, 0, 0, 'light')
  })
  let wake = 0, turn = 0, time = 0
  return (dt, x, s, reduce) => {
    time += dt
    const dx = x - merchant.x, ds = s - merchant.s, awake = Math.hypot(dx, ds) < 3.1
    const ease = rate => (reduce ? 1 : 1 - Math.exp(-dt * rate))
    wake += (awake - wake) * ease(7)
    turn += ((awake ? clamp(Math.atan2(dx, -ds), -1, 1) : 0.25) - turn) * ease(6)
    body.rotation.y = turn * 0.45
    head.rotation.set(0.42 * (1 - wake), turn * 0.55, 0.16 * (1 - wake))
    body.scale.y = 1 + (reduce ? 0 : 0.025 * Math.sin(time * 1.9) * (1 - wake))
    // The hat covers their eyes until they wake.
    hat.position.set(0, 0.36 - 0.05 * (1 - wake), 0.09 * (1 - wake))
    hat.rotation.x = 0.4 * (1 - wake) - 0.14 * wake
    arms[1].rotation.x = -1.25 * wake
    arms[0].rotation.x = -0.15
    eyes[0].visible = wake > 0.5
    eyes[1].visible = !eyes[0].visible
    dreams.forEach((z, i) => {
      const t = reduce ? 0.3 + i * 0.25 : (time * 0.27 + i / 3) % 1
      z.position.set(0.3 + t * 0.45 + 0.08 * Math.sin(t * 9), 1.45 + t * 1.15, 0.2)
      z.scale.setScalar(Math.max(0.001, Math.sin(t * Math.PI) * (0.55 + t * 0.5) * (1 - wake)))
    })
  }
}

// One sheep, facing +z.
function sheep(parent, r, size, fleece) {
  const g = group(parent), b = new Cut()
  g.scale.setScalar(size)
  const lump = (x, y, z, d) => b.rings(x, y, z, [[0, d * 0.62], [d * 0.55, d], [d * 1.15, d * 0.8], [d * 1.5, d * 0.28]], 7, fleece, r())
  lump(0, 0.36, 0, 0.44)
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9
    lump(Math.sin(a) * 0.23, 0.38 + 0.12 * (i % 2), Math.cos(a) * 0.45, 0.29)
  }
  b.mesh(g)
  const legs = [[-1, 1], [1, -1], [1, 1], [-1, -1]].map(([x, z]) => {
    const leg = group(g, x * 0.2, 0.46, z * 0.36), l = new Cut()
    l.beam([0, 0, 0], [0, -0.44, 0], 0.065, '#3d2a35', 6)
    l.mesh(leg)
    return leg
  })
  const head = group(g, 0, 0.84, 0.6), h = new Cut()
  h.beam([0, 0.06, -0.06], [0, -0.08, 0.34], 0.17, '#3d2a35', 8, 0.105)
  h.rings(0, 0.06, -0.02, [[0, 0.14], [0.1, 0.21], [0.22, 0.09]], 7, fleece)
  for (const side of [-1, 1]) {
    h.blade([side * 0.12, 0.1, 0.02], [side * 0.37, 0.02, 0.04], 0.075, '#533845', [0, 0, 0], [0, 1, 0])
    h.box(side * 0.115, 0.06, 0.19, 0.05, 0.06, 0.05, cream)
  }
  h.mesh(head)
  shadow(g, 0, 0, 1.35, 1.7)
  return { g, legs, head }
}

// The flock grazes until the knight comes to the fence, then trots over to look.
function flock(parent, r) {
  const wool = [['#efdcbb', '#fff3d9'], ['#e8d0ab', '#fbe8c6'], ['#f2e2c4', '#fff8e6']]
  const herd = [[-13.6, 13.7], [-11.4, 15.7], [-8.6, 14.1], [-6, 15.5], [-7.4, 16.7]].map(([x, s], i) => {
    const lamb = i === 4
    return {
      ...sheep(parent, r, lamb ? 0.72 : 1.05 + r() * 0.12, i === 1 ? ['#6b5058', '#85656a'] : choose(r, wool)),
      x, s, homeX: x, homeS: s, wait: 1 + r() * 5, turn: r() * TAU, nod: r() * 6, stride: 0, look: 0, i, lamb,
    }
  })
  const inX = x => clamp(x, pasture.west + 1, pasture.east - 1)
  const inS = s => clamp(s, pasture.front + 1.05, pasture.back - 1.9)
  let time = 0
  return (dt, x, s, reduce) => {
    time += dt
    const gapX = Math.max(pasture.west - x, 0, x - pasture.east), gapS = Math.max(pasture.front - s, 0)
    const curious = Math.hypot(gapX, gapS) < 3.4
    for (const o of herd) {
      o.wait -= dt
      if (o.wait < 0) {
        o.wait = 4 + r() * 7
        o.homeX = inX(o.homeX + (r() - 0.5) * 3)
        o.homeS = inS(o.homeS + (r() - 0.5) * 3)
      }
      const u = curious ? inX(x + (o.i - 2) * 1.35) : o.homeX
      const v = curious ? inS(s + (o.i % 2) * 0.8) : o.homeS
      let dx = u - o.x, ds = v - o.s
      const d = Math.hypot(dx, ds), walking = !reduce && d > (o.stride ? 0.12 : 0.5)
      o.stride = walking ? o.stride + dt : 0
      if (walking) {
        const step = Math.min(d, dt * (curious ? 2 : 0.75) * (o.lamb ? 1.3 : 1))
        o.x += (dx / d) * step
        o.s += (ds / d) * step
      } else if (curious) [dx, ds] = [x - o.x, s - o.s]
      for (const other of herd) {
        const ax = o.x - other.x, as = o.s - other.s, near = Math.hypot(ax, as)
        if (other !== o && near < 1.15 && near > 0) {
          o.x = inX(o.x + (ax / near) * dt)
          o.s = inS(o.s + (as / near) * dt)
        }
      }
      if (walking || curious) {
        const angle = Math.atan2(dx, -ds) - o.turn
        o.turn += Math.atan2(Math.sin(angle), Math.cos(angle)) * (reduce ? 1 : 1 - Math.exp(-dt * 6))
      }
      o.look += ((curious || walking ? 1 : 0) - o.look) * (reduce ? 1 : 1 - Math.exp(-dt * 5))
      const swing = o.stride ? Math.sin(o.stride * (curious ? 13 : 8)) : 0
      o.g.position.set(o.x, o.lamb ? Math.abs(swing) * 0.16 : Math.abs(swing) * 0.05, -o.s)
      o.g.rotation.y = o.turn
      o.legs.forEach((leg, i) => (leg.rotation.x = swing * (i < 2 ? 0.5 : -0.5)))
      const nibble = reduce ? 0 : 0.09 * Math.sin(time * 5 + o.nod) * Math.max(0, Math.sin(time * 0.7 + o.nod))
      o.head.rotation.x = (1 - o.look) * (1.02 + nibble) - o.look * 0.12
      o.head.position.y = 0.84 - 0.2 * (1 - o.look)
    }
  }
}

// An old stone mill. The knight walks against the pole to roll the wheel around its trough.
// One full turn fills the trough, and the cider runs out into the tub.
function ciderMill(parent, r, heard) {
  const g = group(parent, mill.x, 0, -mill.s), m = new Cut(), n = 18
  const ring = (d, i, y) => {
    const a = (i * TAU) / n
    return [Math.sin(a) * d, y, Math.cos(a) * d]
  }
  const [inner, outer] = [0.72, mill.radius]
  for (let i = 0; i < n; i++) {
    const stone = choose(r, ['#a08e8c', '#8f7d80', '#b09c94', '#978488'])
    m.quad(ring(outer, i, 0), ring(outer, i + 1, 0), ring(outer, i + 1, 0.66), ring(outer, i, 0.66), stone)
    m.quad(ring(outer, i, 0.66), ring(outer, i + 1, 0.66), ring(outer - 0.24, i + 1, 0.66), ring(outer - 0.24, i, 0.66), '#c3aea2')
    m.quad(ring(outer - 0.24, i, 0.66), ring(outer - 0.24, i + 1, 0.66), ring(outer - 0.3, i + 1, 0.36), ring(outer - 0.3, i, 0.36), '#79686f')
    m.quad(ring(outer - 0.3, i, 0.36), ring(outer - 0.3, i + 1, 0.36), ring(inner, i + 1, 0.36), ring(inner, i, 0.36), '#85727a')
    m.quad(ring(inner, i, 0.36), ring(inner, i + 1, 0.36), ring(inner - 0.08, i + 1, 0.76), ring(inner - 0.08, i, 0.76), stone)
  }
  m.tube(0, 0.74, 0, inner - 0.06, 0.05, '#c3aea2', n)
  m.tube(0, 0.76, 0, 0.17, 0.92, timber, 8, 0.13)
  m.tube(0, 1.68, 0, 0.21, 0.1, gold, 8, 0.05)
  for (let i = 0; i < 22; i++) {
    const a = r() * TAU, d = 0.95 + r() * 0.5
    apple(m, Math.sin(a) * d, 0.35, Math.cos(a) * d, 0.75, choose(r, [red, '#dc342c', '#e6a52f']))
  }
  const u = tub.x - mill.x, v = mill.s - tub.s, reach = Math.hypot(u, v)
  const spout = t => [(u / reach) * t, 0.58 - (t - 1.7) * 0.12, (v / reach) * t]
  m.beam(spout(1.7), spout(2.18), 0.11, '#79686f', 6)
  m.tube(u, 0, v, 0.33, 0.36, plank, 10, tub.radius)
  for (const y of [0.07, 0.25]) m.tube(u, y, v, 0.36, 0.05, '#45323f', 10, 0.365)
  m.tube(u, 0.34, v, 0.31, 0.03, '#d98a2b', 10)
  m.mesh(g)
  shadow(g, 0, 0, 5.4)

  const juice = new Cut(), pour = new Cut()
  for (let i = 0; i < n; i++)
    juice.quad(ring(outer - 0.26, i, 0), ring(outer - 0.26, i + 1, 0), ring(inner - 0.04, i + 1, 0), ring(inner - 0.04, i, 0), i % 3 ? '#e79a2f' : '#f0ae48')
  const pool = juice.mesh(g)
  pour.beam(spout(2.12), [spout(2.26)[0], 0.36, spout(2.26)[2]], 0.05, '#f0a637', 6, 0.075)
  const stream = pour.mesh(g, 0, 0, 0, 'light')

  // The arm points along its own +z. It carries the pole and the wheel.
  const arm = group(g), a = new Cut(), size = 0.62, track = 1.17
  a.beam([0, 0.99, -0.42], [0, 0.99, mill.reach], 0.075, '#b67a48', 7, 0.06)
  a.beam([0, 0.99, mill.reach - 0.62], [0, 0.99, mill.reach], 0.085, red, 7, 0.075)
  a.mesh(arm)
  const wheel = group(arm, 0, 0.99, track), w = new Cut()
  w.beam([0, 0, -0.17], [0, 0, 0.17], size, '#b8a59b', 16)
  w.beam([0, 0, 0.16], [0, 0, 0.185], size * 0.74, '#9d8a88', 16)
  w.beam([0, 0, 0.18], [0, 0, 0.25], 0.13, timber, 8)
  for (let i = 0; i < 4; i++) {
    const t = (i * TAU) / 4
    w.box(Math.sin(t) * 0.32, Math.cos(t) * 0.32, 0.19, 0.08, 0.24, 0.03, '#7c6970', -t)
  }
  w.mesh(wheel)

  let angle = mill.start, fill = 0, running = 0, thud = 0
  return {
    // How far the stone has turned toward a full trough, from 0 to 1.
    get fill() { return fill },
    get angle() { return angle },
    update(dt, x, s, reduce) {
      const dx = x - mill.x, ds = s - mill.s, d = Math.hypot(dx, ds), gap = 0.5 / Math.max(d, 1)
      const wrap = t => Math.atan2(Math.sin(t), Math.cos(t))
      const at = wrap(Math.atan2(dx, ds) - angle)
      if (d > mill.radius && d < mill.reach + 0.3 && Math.abs(at) < gap) {
        const push = at - (at < 0 ? -gap : gap)
        angle += push
        thud += Math.abs(push)
        if (!running) fill = Math.min(1, fill + Math.abs(push) / TAU)
        if (thud > 0.7) {
          thud = 0
          heard('mill')
        }
      }
      if (fill === 1 && !running) {
        running = 5
        heard('brim')
      }
      if (running) {
        running = Math.max(0, running - dt)
        fill = running / 5
      }
      arm.rotation.y = Math.PI - angle
      wheel.rotation.z = reduce ? 0 : (angle * track) / size
      pool.position.y = 0.33 + fill * 0.27
      stream.visible = running > 0
    },
  }
}

// Every so often an apple drops off the cart, crosses the road and bounces away to the orchard.
function rollingApple(parent) {
  const m = new Cut()
  apple(m, 0, -0.18, 0, 1.2, '#e2342c')
  const ball = m.mesh(parent)
  const line = [[cart.x + 0.6, cart.s - 0.85], [cart.x + 0.4, 8.9], ...orchardPath.slice(1)]
  const spans = line.slice(1).map(([x, s], i) => Math.hypot(x - line[i][0], s - line[i][1]))
  const total = spans.reduce((a, b) => a + b)
  let age = 0, waiting = true
  return (dt, x, s, reduce) => {
    // The first one waits until the knight is close enough to see it go.
    if (waiting && Math.hypot(x - cart.x, s - cart.s) < 8.5) waiting = false
    if (!waiting) age = (age + dt) % 13
    if (reduce) {
      ball.position.set(0.5, 0.2, -0.9)
      return
    }
    const t = clamp(age / 6.4, 0, 1)
    let d = total * (0.25 * t + 0.75 * t * t), i = 0
    while (i < spans.length - 1 && d > spans[i]) d -= spans[i++]
    const k = d / spans[i], [ax, as] = line[i], [bx, bs] = line[i + 1], at = as + (bs - as) * k
    const fall = age < 0.4 ? 1.1 * (1 - (age / 0.4) ** 2) : 0
    const hop = at < edge ? 0.45 * Math.abs(Math.sin(at * 2.1)) : 0.26 * Math.abs(Math.sin(age * 6)) * Math.max(0, 1 - age / 2.2)
    ball.position.set(ax + (bx - ax) * k, 0.2 + height(at) + fall + hop, -at)
    ball.rotation.x = (total * t * t) / 0.2
    ball.visible = !waiting && age < 6.4
  }
}

function surroundings(parent, r) {
  // Badger Village, back along the road.
  house(parent, -26.5, -14, r)
  house(parent, -27.5, -1, r)
  // The orchard, below the southern bank.
  const below = group(parent, 0, -drop, 0)
  for (const [x, s] of [
    [-19, -6.5], [-15.4, -5.9], [-11.8, -6.7], [-8, -6.1], [-4.4, -6.9], [4, -6.4], [7.8, -6.8], [11.6, -6], [15.4, -6.7], [19, -6.1],
    [-13.5, -10], [-6.2, -10.4], [2.4, -10.9], [9.8, -10.3],
  ]) appleTree(below, { x, s, size: 0.9 + r() * 0.16 }, r)
  // Woods to the north, with the view of the oak left open.
  for (let i = 0; i < 30; i++) {
    const x = i * 2.1 - 33, s = 22.5 + r() * 9
    if (Math.abs(x - 2.4) < 6.2 || roadDistance(x, s) < 5 || Math.abs((x - 23.2) * 0.89 + (s - 17) * 0.45) < 4.5) continue
    tree(parent, x, -s, r, 0.7 + r() * 0.5, r() < 0.62)
  }
  for (const [x, s, size, pine] of [
    [-20, 16.5, 0.8], [-19.4, 20.5, 0.9, true], [-20.5, 1, 0.7], [20, 9, 0.72, true], [21.5, 4.5, 0.8], [20, 0.3, 0.66],
    [-3.2, 21.9, 0.7, true], [8.4, 22.1, 0.72, true], [-12, 21.3, 0.7], [-7.4, 21.7, 0.66, true],
  ]) tree(parent, x, -s, r, size, pine)
  for (const [x, s] of lamps) lantern(parent, x, 2.05, -s, 0.74, true)
  for (const [x, s] of [[-20.4, 9.5], [19.6, 13.4]]) lantern(parent, x, 2.05, -s, 0.74, true)
}

const maples = 0.56

// Builds Cider Gate. The function it returns is called every frame with the knight's position.
// `heard` is told about sounds: 'mill' as the stone rolls, and 'brim' when the trough is full.
export function ciderGate(parent, heard = () => {}) {
  const r = random(577)
  ground(parent, r)
  fences(parent, r)
  hedge(parent, r)
  lookout(parent, r)
  whiteBridge(parent, r)
  surroundings(parent, r)
  handcart(parent, r)
  const arch = bigGate(parent, r), nap = hedgehog(parent, r), graze = flock(parent, r)
  const press = ciderMill(parent, r, heard), roll = rollingApple(parent)
  const trees = cider.trees.map(([x, s]) => ({ x, s, g: tree(parent, x, -s, r, maples) }))

  const update = (s, dt, x, reduce) => {
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 13)
    // Fold down whatever stands between the camera and the knight, or hangs over their head.
    for (const o of trees) {
      const behind = s - o.s
      const fold = clamp((behind + 1.8) * 2, 0, 1) * clamp((5.2 - behind) * 1.5, 0, 1) * clamp((2.7 - Math.abs(x - o.x)) * 1.6, 0, 1)
      o.g.scale.y += (maples * (1 - 0.93 * fold) - o.g.scale.y) * ease
    }
    arch.update(dt, x, s, reduce)
    nap(dt, x, s, reduce)
    graze(dt, x, s, reduce)
    press.update(dt, x, s, reduce)
    roll(dt, x, s, reduce)
  }
  return Object.assign(update, { press })
}
