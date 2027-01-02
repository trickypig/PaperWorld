import { Cut, TAU, choose, cream, glow, gold, group, random, shadow } from '../../paper.js'
import { sheet, torn } from '../oldQuarry/stone.js'
import { stairs } from './area.js'
import { beacon, lacquer, lamp, pavilion, timber } from './pavilion.js'
import { fireflies } from './fireflies.js'
import { guardian } from './guardian.js'
import { autumn, cedar, oldMaple } from './grove.js'
import { pond } from './pond.js'

const stone = ['#6e697a', '#5c5369', '#827789', '#545469']
const moss = ['#658042', '#3b684b', '#709349', '#436f59']
const paving = ['#cab399', '#b99884', '#daba96', '#ceb692', '#a39991']

function terrace(parent, r) {
  const m = new Cut()
  m.box(0, -1.17, -19, 54, 2.2, 22, '#526f48')
  m.box(-2, -0.15, -9.75, 48, 0.2, 3.51, '#856155')
  for (let row = 0; row < 5; row++) {
    for (let x = -21 + (row % 2) * 0.5; x < 19; x += 1.05) {
      const s = 8.35 + 0.69 * row
      m.box(x, -0.086, -s, 1.02, 0.17 + r() * 0.025, 0.665, choose(r, paving), 0, 0, (r() - 0.5) * 0.06)
    }
  }
  const { start, end, rise, half } = stairs
  for (let j = 0; j < 7; j++) {
    const y = rise * (j + 1) / 7, s = start + (j + 0.5) * (end - start) / 7
    m.box(0, y - 0.2, -s, 2 * half, 0.26, 0.41, choose(r, stone))
    for (let i = -1; i <= 1; i++) m.box(i * half * 2 / 3, y - 0.056, -s, half * 2 / 3 - 0.018, 0.12, 0.426, choose(r, paving))
  }
  m.box(0, 0.59, -18.3, 11.1, 1.26, 8, '#60425b')
  m.box(0, 1.27, -18.3, 11.14, 0.26, 8, '#b68568')
  for (let i = -12; i <= 12; i++) m.box(i * 0.438, 1.36, -15.86, 0.425, 0.09, 3.14, '#d1905e')
  for (const d of [-1, 1]) {
    for (const a of [0, 1, 2]) {
      const x = d * (3.2 + 1.07 * a)
      for (let j = 0; j < 3; j++) m.box(x, j * 0.41 + 0.19, -13.12, 1.05, 0.4, 2.21, choose(r, stone))
      m.box(x, 1.22, -13.12, 1.06, 0.19, 2.32, choose(r, moss))
    }
    m.beam([d * half, 0.96, -start], [d * half, 2.39, -end], 0.098, lacquer, 6)
    for (let j = 0; j <= 7; j++) {
      const x = d * half, y = j * rise / 7, s = start + j * 0.4
      m.box(x, y + 0.37, -s, 0.139, 1.12, 0.14, j % 7 ? lacquer : timber)
      if (!(j % 7)) m.tube(x, y + 1.01, -s, 0.15, 0.26, gold, 6, 0.03)
    }
    beacon(parent, d * 3.54, 1.3, -12.89, 0.94)
    beacon(parent, d * 2.64, -0.02, -8.02, 0.81)
    for (let j = 0; j < 38; j++) {
      const x = d * (2.05 + r() * 16), z = -8 + r() * 0.53
      const w = 0.18 + r() * 0.46
      m.rings(x, -0.86, z, [[0, w], [0.72, w], [0.87 + r() * 0.11, w * 0.67]], 6, [choose(r, stone), choose(r, moss)], r())
    }
    for (let i = 0; i < 18; i++) {
      const x = d * (5.6 + r() * 9.6), s = (d < 0 ? 12.8 : 14.7) + r() * 4.5
      if (x > 4.8 && x < 11 && s < 18) continue
      sheet(m, r, torn(r, { x, s, width: 0.55 + r() * 1.45, depth: 0.9 }, 10, 0.22), -0.28, 0.4 + (s - 12) * 0.59, stone, { top: choose(r, moss) })
    }
  }
  for (let i = 0; i < 1400; i++) {
    const x = (r() - 0.5) * 33, s = 7.54 + r() * 7
    if (s > 11.5 && x > -5.6 && x < 9.7) continue
    const a = r() * TAU, size = r() * 0.32 + 0.08
    if (s >= 8 && s <= 11.5 && x < 18) {
      if (r() < (Math.abs(x) < 3 ? 0.9 : 0.46)) continue
      m.blade([x, 0.028, -s], [x + Math.cos(a) * size, 0.06, -s + Math.sin(a) * size], size * 0.33, choose(r, autumn), undefined, [0, 1, 0])
    } else {
      for (const j of [-1, 0, 1]) m.blade([x, -0.086, -s], [x + j * 0.24, size, -s + r() * 0.15], 0.067, choose(r, moss))
      if (r() < 0.18) m.sprig(x, 0, -s, 0.37 + r() * 0.48, choose(r, [cream, gold, '#ff7888']))
    }
  }
  // At the maple the paving runs east, but the timber walk vanishes
  // into a gap between two trees. Both paths are open before meeting the fox.
  for (let j = 0; j < 16; j++) {
    m.box(7.8, -0.08, -11.71 - j * 0.42, 3.85, 0.2, 0.39, j % 3 ? '#9b5b39' : '#c57e4a')
  }
  for (const d of [-1, 1]) {
    for (const s of [12, 14.5, 17]) m.tube(7.8 + 1.9 * d, 0, -s, 0.1, 0.94, timber, 6)
    m.box(7.8 + 1.9 * d, 0.84, -14.5, 0.1, 0.1, 5, '#e3b16c')
    const z = -9.7 + d * 2
    m.tube(13.4, 0, z, 0.17, 3.75, lacquer, 7)
    lamp(parent, 13.4, 2.4, -9.7 + d * 1.45, 0.8, true)
  }
  m.box(13.4, 3.2, -9.7, 0.2, 0.17, 5, lacquer)
  m.box(13.4, 3.8, -9.7, 0.55, 0.38, 5.6, timber)
  m.mesh(parent)
  pavilion(parent, 0, rise, -19.6)
}

// Lines of paper wishes stretched between the tree trunks.
function wishes(parent, x, s, length) {
  const m = new Cut(), at = t => [x + length * t, 3.42 - 1.25 * Math.sin(t * Math.PI), -s]
  for (let j = 0; j < 18; j++) {
    const a = at(j / 18)
    m.beam(a, at((j + 1) / 18), 0.025, '#c28955', 4)
    if (j % 6 === 3) lamp(parent, a[0], a[1] - 0.39, a[2], 0.82, true)
    else if (j % 2 === 0) {
      m.box(a[0], a[1] - 0.28, a[2], 0.24, 0.59, 0.026, '#ffedca', Math.cos(j) * 0.18)
      m.box(a[0], a[1] - 0.18, a[2] + 0.02, 0.1, 0.1, 0.015, lacquer, 0.7)
    }
  }
  m.mesh(parent)
}

function forest(parent, r) {
  const m = new Cut()
  for (let row = 0; row < 4; row++) {
    for (let x = -34; x <= 34; x += 1.6 + r() * 1.8) {
      const s = 20 + row * 5 + r() * 3
      const height = 7 + r() * 9 + row * 1.5
      cedar(m, x, -1, -s - (Math.abs(x) < 7 ? 5 : 0), height)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 23; i++) {
      const x = side * (14 + r() * 15), s = r() * 20
      if (Math.abs(s - 9.7) < 3) continue
      cedar(m, x, -2, -s, 7 + r() * 9)
    }
    for (let j = 0; j < 10; j++) {
      const s = 16 + r() * 6, x = side * (7.65 + r() * 6.55)
      if (x > 5 && x < 10.7 && s < 19) continue
      cedar(m, x, 1, -s, r() * 7 + 6)
    }
  }
  m.mesh(parent)
  for (const [x, y, s, size, amber] of [[-9.9, 1.4, 15.3, 1.08], [11.3, 0, 13.6, 1.45], [9.1, 2, 20, 1.08, true],
    [-13.9, 0.8, 13.1, 1.36, true], [-17.7, -1, 4.9, 1.24], [19, -1, 4.3, 1.04]])
    oldMaple(parent, x, y, -s, r, size, amber)
  wishes(parent, -14.2, 11.96, 7.8)
  wishes(parent, 5.6, 17.84, 5.4)
  beacon(parent, -12.55, -0.05, -8.15)
  beacon(parent, 9.9, -0.04, -8.32)
  shadow(parent, 8.8, -11.2, 9, 4)
}

function memory(parent) {
  const lights = []
  for (let j = 0; j < 15; j++) {
    const g = group(parent, -1.4 + j * 0.7, 2.3 + j * 0.28 + Math.sin(j * 0.53) * 0.53, -15 - Math.max(0, j - 10) * 0.95)
    g.name = 'memoryLight'
    const m = new Cut()
    m.blade([0, -0.2, 0], [0, 0.37, 0], 0.16, '#fff494')
    m.mesh(g, 0, 0, 0, 'light')
    glow(g, 0, 0, 0, 2.4)
    lights.push(g)
  }
  let since
  return (t, flags, reduce) => {
    if (flags.foxMemory) since ??= t
    for (const [i, g] of lights.entries()) {
      g.visible = !!flags.foxMemory && (reduce || t - since >= i * 0.2)
      g.scale.setScalar(0.84 + Math.sin(2 * t + i) * 0.19)
    }
  }
}

export function shrineScenery(parent) {
  const r = random(5401)
  terrace(parent, r)
  forest(parent, r)
  const water = pond(parent, r), fox = guardian(parent), lights = memory(parent)
  const flicker = fireflies(parent, r, 94, i => [(i % 2 ? -1 : 1) * (1.8 + 13 * r()), 0.37 + r() ** 2 * 5, -r() * 16])
  let time = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) time += dt
    water(time)
    flicker(time, s)
    fox(time, x, s, p.flags)
    lights(time, p.flags, reduce)
  }
}
