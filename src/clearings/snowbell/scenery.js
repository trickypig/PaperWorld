import { Cut, TAU, choose, glow, gold, group, random } from '../../paper.js'
import { oldMaple } from '../foxShrine/grove.js'
import { beacon, lacquer, lamp, timber } from '../foxShrine/pavilion.js'
import { bridgeHeight, shelf } from './area.js'
import { cairn, drift, fir, icefall, prints, rock, snow, snowfall, waylamp } from './craft.js'

// The snowbells hang from a sagging rope, with paper streamers for tongues.
function chimes(parent, m) {
  const at = u => [u * 5.2, 4.55 + u * u * 1.38, -11.62]
  const bells = []
  for (const d of [-1, 1]) {
    m.tube(d * 5.2, -0.16, -11.62, 0.2, 6.45, lacquer, 8, 0.14)
    m.tube(d * 5.2, 6.2, -11.62, 0.23, 0.44, gold, 8, 0.02)
  }
  for (let i = -12; i <= 12; i++) {
    const p = at(i / 12)
    if (i < 12) m.beam(p, at((i + 1) / 12), 0.057, gold, 6)
    if (i % 2) continue
    const g = group(parent, ...p), b = new Cut()
    g.name = 'snowbell'
    const size = i % 4 ? 0.65 : 1
    g.scale.setScalar(size)
    b.tube(0, -0.42, 0, 0.037, 0.42, timber)
    b.rings(0, -0.94, 0, [[0, 0.37], [0.07, 0.37], [0.22, 0.26], [0.49, 0.2], [0.58, 0.064]], 10, [gold, '#a45832', '#e2a146', gold])
    b.tube(0, -1.22, 0, 0.023, 0.32, lacquer, 5)
    b.box(0, -1.44, 0, 0.17, 0.54, 0.036, i % 4 ? '#f25938' : '#fff2dc')
    b.mesh(g)
    const lit = group(g)
    glow(lit, 0, -0.83, 0.36, 2.8)
    bells.push({ g, lit })
  }
  let since
  return (t, rung, reduce) => {
    if (rung) since ??= t
    bells.forEach(({ g, lit }, i) => {
      const age = t - since - Math.abs(i - 6) * 0.15
      lit.visible = !!rung && (reduce || age >= 0)
      g.rotation.z = reduce ? 0 : 0.08 * Math.sin(t * 2 + i) + (age >= 0 ? Math.sin(age * 9) * 0.72 * Math.exp(-age) : 0)
    })
  }
}

function footbridge(parent, m) {
  for (let j = 0; j < 25; j++) {
    const x = -4.8 + 0.4 * j
    m.box(x, bridgeHeight(x) - 0.11, -10, 0.391, 0.23, 3.7, j % 2 ? '#bd643f' : '#a34b37', -0.22 * Math.sin(x * Math.PI / 10))
  }
  for (const z of [-8.26, -11.74]) {
    for (let j = -5; j <= 5; j++) {
      const h = bridgeHeight(j)
      if (j < 5) {
        for (const y of [-0.41, 0.51, 1, 1.09]) m.beam([j, h + y, z], [j + 1, bridgeHeight(j + 1) + y, z],
          y < 0 ? 0.23 : y > 1 ? 0.047 : 0.078, y > 1 ? snow[1] : lacquer, 6)
      }
      m.tube(j, h - 0.52, z, 0.085, 1.69, lacquer, 6)
      m.tube(j, h + 1.13, z, 0.11, 0.16, gold, 6, 0.04)
    }
    for (const d of [-1, 1]) m.tube(d * 4, -4, z, 0.2, 4, timber, 7)
  }
  return chimes(parent, m)
}

export function hollowScenery(parent) {
  const m = new Cut(), r = random(671), water = new Cut()
  const ring = footbridge(parent, m)
  m.box(0, -3.14, -9, 27, 0.3, 62, '#258097')
  for (let i = 0; i < 240; i++) {
    const x = r() * 10 - 5, s = r() * 38 - 12
    water.box(x, -2.965, -s, 0.12 + r() * 1.27, 0.014, 0.08, choose(r, ['#88cbda', '#508fba', '#68b6c4']))
  }
  icefall(m, r, 0, -3, -23, 9, 8.5)
  for (const d of [-1, 1]) {
    m.box(d * 17, -2.08, -10, 24, 4.13, 51, '#524357')
    m.box(d * 17, -0.12, -10, 24, 0.24, 51, '#a4a8a5')
    const near = d < 0 ? -4 : 6.5, far = d < 0 ? 16 : 27
    for (let j = near; j < far; j += 0.66) {
      for (let i = 0; i < 4; i++)
        m.box(d * (7.65 + i * 0.9), 0.012, -j, 0.88, 0.034, 0.65, choose(r, ['#b69788', '#d6b59e', '#b49f96', '#bd9d8a']), 0, 0, r() * 0.034)
    }
    for (let i = 0; i < 48; i++) {
      const s = -8 + i * 0.69, x = d * (5.32 + r() * 0.34), w = 0.38 + r() * 0.58
      m.rings(x, -3.4, -s, [[0, 1.2], [2.9, w], [3.45, w * 0.82]], 6, choose(r, rock), r())
      if (Math.abs(s - 10) > 1.9) drift(m, r, x, 0, -s, w, 0.24 + r() * 0.37)
    }
    for (let i = 0; i < 85; i++) {
      const x = d * (11.45 + r() * 3.8), s = r() * 22
      if (d < 0 && Math.abs(s - 13) < 2 || d > 0 && Math.abs(s - 8) < 2) continue
      const size = 0.12 + r() * 0.39
      for (let j = -1; j <= 1; j++) m.blade([x, 0, -s], [x + 0.24 * j, size, -s], 0.086, choose(r, ['#86605b', '#62535b', '#d97f46']))
    }
    for (let i = 0; i < 64; i++) {
      const x = d * (13.8 + r() * 16), s = -7 + r() * 41
      drift(m, r, x, 0, -s, 1.6 + r(), r() * 1.22)
      fir(m, x, -0.3, -s, 6 + 10 * r(), 0.18 + 0.63 * r(), r())
    }
    for (let j = 0; j < 55; j++) {
      const x = d * (5.5 + r() * 22), s = 28 + r() * 11
      fir(m, x, -1, -s, 9 + r() * 14, 0.6)
    }
    for (const s of [7.8, 12.2]) beacon(parent, 6.2 * d, 0, -s, 0.78)
  }
  for (const x of [-4, -1, 2, 4]) fir(m, x, 4, -26, 7 + r() * 6, 0.75)
  // Snow banks close off the dead ends of each island.
  for (const [x, s] of [[-9, 17.4], [9, 5.5]]) for (let i = -4; i <= 4; i++) {
    drift(m, r, x + i, 0, -s, 1.18, 0.51 + r() * 0.79)
  }
  for (let i = 0; i < 175; i++) {
    const x = -9 + (r() - 0.5) * 7.7, z = -15 + r() * 11, a = r() * TAU
    m.blade([x, 0.046, z], [x + Math.cos(a) * 0.19, 0.079, z + Math.sin(a) * 0.19], 0.064, choose(r, ['#e3472c', '#f38034', '#9a3d52']), undefined, [0, 1, 0])
  }
  oldMaple(parent, -9, 0, -18, r, 1.62)
  oldMaple(parent, 14.4, 0, -17.2, r, 1.25, true)
  for (let j = 0; j < 14; j++) {
    const a = j * 0.21
    prints(m, 5.9 + j * 0.41, 0.042, -10 + Math.sin(a) * 1.04 + j * 0.11 + (j % 2 ? 0.16 : 0), 1.98)
  }
  for (const [x, s, d] of [[-11, 3, 1], [-7, 3, -1], [7, 19, 1], [11, 19, -1]]) waylamp(parent, m, x, 0, -s, d)
  m.mesh(parent)
  const stream = water.mesh(parent, 0, 0, 0, 'light')
  const flurry = snowfall(parent, r, 42, 36, 144)
  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    stream.position.z = Math.sin(t * 0.9) * 0.22
    ring(t, p.flags.snowbells, reduce)
    flurry(t, 0, 0, -10)
  }
}

// Separate folds on the sunlit and shadow sides, cut by a ragged snow line.
export function mountain(m, r, x, z, height, width) {
  const tip = [x, height, z], foot = [], caps = []
  for (let j = 0; j < 13; j++) {
    const a = j * TAU / 13, d = width * (0.67 + r() * 0.48)
    const base = [x + d * Math.sin(a), -8, z + d * Math.cos(a) * 0.73]
    foot.push(base)
    const u = 0.23 + r() * 0.35
    caps.push([x + (base[0] - x) * u, height - u * (height + 8), z + (base[2] - z) * u])
  }
  for (let j = 0; j < 13; j++) {
    const k = (j + 1) % 13
    m.quad(foot[j], foot[k], caps[k], caps[j], choose(r, ['#4e597d', '#444271', '#535e89', '#766387']))
    m.triangle(caps[j], caps[k], tip, j < 7 ? '#a0b9e3' : '#fff1e2')
  }
}

function lake(parent, m, r) {
  for (let row = 0; row < 2; row++) for (let i = -5; i <= 5; i++) {
    mountain(m, r, i * 14 + row * 7, -68 + row * 14 + r() * 3, (row ? 6 : 12) + r() * 9, 10 + r() * 6)
  }
  m.box(0, 1.9, -42, 98, 0.6, 43, '#438cba')
  for (let j = 0; j < 240; j++) {
    const x = (r() - 0.5) * 61, z = -21 - r() * 31
    m.box(x, 2.222, z, 0.6 + r() * 4, 0.027, 0.06 + r() * 0.25, choose(r, ['#7fc3dd', '#95c9e3', '#a7d8eb']), 0, 0, -0.08)
  }
  for (const d of [-1, 1]) for (let j = 0; j < 56; j++) {
    const x = d * (12 + r() * 23), z = -22 - r() * 25
    drift(m, r, x, 2.12, z, 4.1, 2.1)
    fir(m, x, 3, z, 4 + r() * 7, 0.9)
  }
  // A bronze curve showing through the blue ice. Cracks radiate out from it.
  const bell = group(parent, 4.8, 2.08, -34), b = new Cut()
  bell.rotation.z = -0.51
  b.rings(0, -1, 0, [[0, 1.88], [0.45, 1.6], [1.8, 1.04], [2.2, 0.19]], 15, ['#af804c', '#ca994d', gold])
  b.tube(0, 0.49, 0, 1.23, 0.12, gold, 14)
  // Crown loop of the bell and the mill wheel stamped in its skirt.
  for (let j = 0; j < 12; j++) {
    const at = i => [Math.sin(i * TAU / 12) * 0.31, 1.33 + Math.cos(i * TAU / 12) * 0.38, 0]
    b.beam(at(j), at(j + 1), 0.095, gold, 5)
  }
  for (let j = 0; j < 8; j++) {
    const rim = i => [Math.sin(i * TAU / 8) * 0.32, 0.05 + Math.cos(i * TAU / 8) * 0.32, 1.43 - 0.13 * Math.cos(i * TAU / 8)]
    b.beam([0, 0.05, 1.43], rim(j), 0.034, '#713f31', 4)
    if (j !== 1) b.beam(rim(j), rim(j + 1), 0.046, '#713f31', 4)
  }
  b.mesh(bell)
  for (let j = 0; j < 9; j++) {
    const a = TAU * j / 9, at = (d, k) => [d * Math.sin(a + k) + 4.8, 2.266, d * Math.cos(a + k) - 34]
    m.beam(at(1, 0), at(3.2, 0.11), 0.061, '#eafaff', 3)
    m.beam(at(3.2, 0.11), at(4 + r() * 3, 0), 0.039, '#cdedff', 3)
  }
  glow(parent, 4.8, 3.18, -34, 7)
  // A skin of shattered ice across the sunken bell.
  for (let j = 0; j < 14; j++) {
    const a = j * TAU / 14, w = 1.68 + r() * 0.6
    m.rings(4.8 + w * Math.sin(a), 2.22, -34 + w * Math.cos(a), [[0, 0.67], [r() * 0.38, 0.5]], 5, choose(r, ['#76c8dc', '#9dedff', '#c3f9ff']), a)
  }
}

function flags(m, a, b) {
  const at = t => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]) - 4.1 * t * (1 - t), a[2] + t * (b[2] - a[2])]
  for (let i = 0; i < 17; i++) {
    const p = at(i / 17), q = at((i + 1) / 17)
    m.beam(p, q, 0.023, timber, 4)
    m.triangle(p, q, [(p[0] + q[0]) / 2 - 0.2, p[1] - 0.83, p[2] - 0.31], ['#bc2437', gold, '#33929e', '#ffecd5'][i % 4])
  }
}

export function peakScenery(parent) {
  const r = random(720), m = new Cut()
  lake(parent, m, r)
  for (const [x, s, w, depth, y] of [[-6, -1, 5.4, 11, 0], [3, 6.5, 30, 6, 0], [2.9, 17.7, 28.3, 5.6, 3.6]]) {
    m.box(x, y - 4.26, -s, w, 8, depth, '#515577')
    m.box(x, y - 0.15, -s, w, 0.3, depth, '#d0dcea')
    for (let j = 0; j < w; j++) {
      const a = x - w / 2 + j + 0.48
      if (!y && Math.abs(a + 6) < 2.9) continue
      const z = -s + depth / 2
      m.rings(a, y - 7, z - 0.14, [[0, 1.18], [5 + r(), 0.72], [6.83, 0.7]], 6, choose(r, rock), r())
      drift(m, r, a, y - 0.12, z - 0.16, 0.68 + r() * 0.33, 0.12 + r() * 0.27)
      m.tube(a, y - 1.74, z + 0.55, 0.015, 1.62, '#95cfe8', 5, 0.14)
    }
    for (let j = 0; j < w; j++) m.rings(x - w / 2 + j + 0.36, y - 6, -s - depth / 2,
      [[0, 1.15], [5, 0.83], [5.83, 0.67], [6, 0.56]], 5, [choose(r, rock), '#95a9c4', '#dae4f4'], r())
  }
  for (let i = 0; i < 31; i++) {
    const x = -7 + i * 0.67, z = -6.5 + Math.sin(i * 0.32) * 0.55
    m.rings(x, 0, z, [[0, 0.43, 0.67], [0.026, 0.39, 0.65]], 7, choose(r, ['#a5b7ce', '#c1cde0', '#9faec5']), r())
  }
  for (let j = 0; j < 15; j++) {
    const s = 9 + (j + 0.5) * 0.4, y = shelf(s) + 0.12
    m.box(5.5, y - 3, -s, 5.1, 6, 0.42, '#626787')
    m.box(5.5, y - 0.082, -s, 5.25, 0.165, 0.41, j % 2 ? '#b6c5e0' : '#90a6c1')
    for (const x of [3, 8]) {
      if (j % 3 === 0) m.tube(x, y - 0.23, -s, 0.09, 1.3, lacquer, 6)
      m.beam([x, y + 0.82, -s + 0.2], [x, y + 1.06, -s - 0.2], 0.095, timber, 6)
    }
  }
  for (let j = 0; j < 37; j++) {
    const x = -12 + r() * 13.7, s = 11 + r() * 3.4
    m.rings(x, -1, -s, [[0, 2.26], [3.4, 1.46], [4.5, 1.21]], 6, choose(r, rock), r())
    drift(m, r, x, 3.35, -s, 1.46, r() * 0.68)
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const x = d * (12.8 + r() * 9.3), s = r() * 22
      if (d > 0 && (s < 10 || s > 12)) continue
      const h = 3 + r() * 6.3
      m.rings(x, -8, -s, [[0, 3.6], [8 + h, 1.62]], 6, choose(r, rock), r())
      drift(m, r, x, h, -s, 1.87, 0.74)
      if (i % 2) fir(m, x, h, -s, 4 + r() * 4, 1)
    }
    for (let j = 0; j < 8; j++) drift(m, r, -6 + d * 2.58, 0, 5 - j, 0.69, r() * 0.74)
  }
  // Slender firs at the foot of the cliff frame the spring and the steps.
  for (const [x, z, h] of [[-10.5, -10.5, 5], [-8.1, -10, 3.5], [-2.2, -10.5, 4.6], [0.25, -10.4, 6], [11, -11, 8]]) {
    fir(m, x, -0.12, z, h, 0.97)
    drift(m, r, x, 0, z, h * 0.27, h * 0.13)
  }
  for (const [x, s, y, dir] of [[-8.1, 2, 0, 1], [-3.9, 2, 0, -1], [13, 8.3, 0, -1], [2.8, 15.3, 3.6, -1], [8.3, 15.3, 3.6, 1]]) {
    waylamp(parent, m, x, y, -s, dir)
  }
  for (const [x, s] of [[-10, 19.5], [-3.8, 20], [8.6, 20]]) {
    m.tube(x, 3.56, -s, 0.107, 4.63, timber, 6)
    lamp(parent, x, 7.64, -s, 0.85, true)
  }
  // A pair of red snow poles picks up the turn onto the higher road.
  for (const s of [15.3, 19.7]) {
    waylamp(parent, m, 13, 3.6, -s, -1)
    m.tube(14, 3.58, -s, 0.12, 2.4, lacquer, 6)
    for (const y of [4.9, 5.5]) m.tube(14, y, -s, 0.127, 0.26, '#fff5d3', 6)
  }
  for (let j = 0; j < 13; j++) prints(m, 4.8 + j * 0.75, 3.62, -17.5 + (j % 2 ? 0.16 : -0.16), Math.PI / 2)
  flags(m, [-10, 8.1, -19.5], [-3.8, 8.1, -20])
  cairn(m, -1, 3.6, -19.1, 1.28)
  for (let i = 0; i < 15; i++) prints(m, 3.4 - i * 0.78, 3.611, -17 + Math.sin(i) * 0.41, -Math.PI / 2)
  m.mesh(parent)
  const flurry = snowfall(parent, r, 42, 35, 157)
  let t = 0
  return (s, dt, x, reduce) => {
    if (!reduce) t += dt
    flurry(t, 0, shelf(s), -11)
  }
}
