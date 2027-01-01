import { Cut, TAU, choose, cream, glow, gold, group, shade } from '../../paper.js'
import { bridge, elevation } from './area.js'
import { lacquer, wine, timber } from './pavilion.js'

const surface = -0.43

export function footbridge(parent) {
  const m = new Cut(), { half, end } = bridge
  const h = s => elevation(0, s)
  for (let i = -12; i < 24; i++) {
    const s = i / 3, next = s + 1 / 3, tilt = Math.atan((h(next) - h(s)) * 3)
    m.box(0, h(s + 1 / 6) - 0.086, -s - 1 / 6, half * 2, 0.17, 0.33, i % 3 ? '#c37348' : '#b95d39', 0, tilt)
    for (const d of [-1, 1]) {
      const x = d * half
      for (const [y, w, color] of [[-0.16, 0.19, wine], [0.53, 0.068, lacquer], [0.93, 0.105, lacquer], [1.022, 0.028, gold]])
        m.beam([x, h(s) + y, -s], [x, h(next) + y, -next], w, color, 5)
      if (i % 4) continue
      m.box(x, h(s) + 0.38, -s, 0.19, 1.55, 0.19, lacquer)
      m.box(x, h(s) + 1.12, -s, 0.29, 0.12, 0.29, timber)
      m.tube(x, h(s) + 1.18, -s, 0.14, 0.22, gold, 6, 0.021)
      m.box(x, h(s) * 0.5 - 0.48, -s, 0.31, h(s) + 0.68, 0.32, timber)
    }
  }
  for (const d of [-1, 1]) m.tube(d * half, h(end), -end, 0.15, 1.1, lacquer, 8)
  m.mesh(parent)
}

export function lotus(parent, x, y, z, size) {
  const g = group(parent, x, y, z), m = new Cut()
  g.scale.setScalar(size)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, u = Math.sin(a), v = Math.cos(a), w = i % 2 ? 0.32 : 0.54
    m.blade([0, 0, 0], [u * w, i % 2 ? 0.47 : 0.22, v * w], 0.14, i % 2 ? '#ffad51' : '#ee6050', [0, -0.06, 0], [u, 1, v])
  }
  m.tube(0, 0.1, 0, 0.12, 0.31, '#ffef91', 7, 0.07)
  m.blade([0, 0.28, 0], [0.05, 0.68, 0], 0.113, '#ffffd3')
  m.mesh(g, 0, 0, 0, 'light')
  glow(g, 0, 0.34, 0.04, 2.6)
  return g
}

// Broken vertical strokes of lantern light, cut into strips like the ripples.
function reflection(m, x, z, r, size) {
  for (let i = 0; i < 20; i++) {
    const t = i / 20
    const w = size * (1 - t) * (0.12 + r() * 0.45)
    const x0 = x + (r() - 0.5) * size * (0.09 + t * 0.56), z0 = z + t * size * 2.2
    const c = shade(t < 0.3 ? '#ffcf74' : '#ff883c', (1 - t) * 0.91)
    m.quad([x0 - w, 0, z0], [x0 + w, 0, z0 + 0.01], [x0 + w * 0.7, 0, z0 + 0.052], [x0 - w * 0.8, 0, z0 + 0.039], c)
  }
}

function koi(parent) {
  const m = new Cut(), g = group(parent), fin = new Cut()
  for (const d of [-1, 1]) m.blade([0.13, 0, 0], [-0.15, 0, 0.34 * d], 0.106, cream, undefined, [0, 1, 0])
  m.rings(0, 0, 0, [[0, 0.51, 0.155], [0.087, 0.4, 0.1, 0.05]], 8, '#fff3c1')
  m.tube(0.24, 0.08, 0, 0.113, 0.014, lacquer, 7)
  m.tube(-0.14, 0.08, 0, 0.1, 0.012, lacquer, 5)
  for (const d of [-1, 1]) m.tube(0.34, 0.063, d * 0.074, 0.031, 0.027, timber, 5)
  m.mesh(g)
  for (const d of [-1, 1]) fin.triangle([0, 0, 0], [-0.38, 0, d * 0.24], [-0.24, 0, 0], '#ff7638')
  return { g, tail: fin.mesh(g, -0.42, 0.04, 0) }
}

export function pond(parent, r) {
  footbridge(parent)
  const water = new Cut(), shimmer = new Cut(), pads = new Cut(), floats = []
  water.box(0, surface - 0.1, -2, 80, 0.2, 28, '#116272')
  for (let i = 0; i < 870; i++) {
    const x = (r() - 0.5) * 34, z = r() * 14 - 8
    const w = 0.06 + r() * 0.9, y = surface + 0.01 + r() * 0.015
    water.triangle([x - w, y, z], [x, y, z + r() * 0.12], [x + w, y, z], choose(r, ['#0b475f', '#24778b', '#3e9697', '#1b8893']))
  }
  water.mesh(parent, 0, 0, 0, undefined, false)
  for (const [x, s, size] of [[-4, 5, 0.94], [-6.6, 1.7, 0.81], [-8.4, 5.7, 0.62], [-11, 3.5, 1.1], [3.7, 1.3, 0.78],
    [5.3, 6.1, 0.7], [7.4, 3.3, 1.02], [10.4, 5.9, 0.76], [13.7, 3.6, 1.2]]) {
    floats.push(lotus(parent, x, surface + 0.04, -s, size))
    reflection(shimmer, x, -s, r, size)
    for (const radius of [0.58, 0.91]) {
      const at = (j, d) => [x + Math.sin(j * TAU / 32) * d, surface + 0.043, -s + Math.cos(j * TAU / 32) * d]
      for (let j = 0; j < 32; j++) if (r() > 0.3)
        pads.quad(at(j, radius), at(j + 1, radius), at(j + 1, radius + 0.025), at(j, radius + 0.025), '#79bcac')
    }
  }
  for (const d of [-1, 1]) {
    reflection(shimmer, d * 2.62, -7.92, r, 1.39)
    for (let j = 0; j < 50; j++) {
      const x = d * (3 + r() * 13), z = -7.8 + r() ** 3 * 2.1, w = 0.13 + r() * 0.34
      pads.tube(x, surface + 0.035, z, w, 0.03, choose(r, ['#2d7866', '#69953f', '#53905d']), 8)
    }
  }
  pads.mesh(parent)
  const light = shimmer.mesh(parent, 0, surface + 0.045, 0, 'light')
  const fish = [-1, 1, 1].map(side => ({ ...koi(parent), side }))
  return t => {
    light.position.x = Math.sin(t * 1.7) * 0.063
    for (const [i, g] of floats.entries()) {
      g.position.y = surface + 0.055 + 0.035 * Math.sin(t * 2.2 + i)
      g.rotation.z = Math.sin(t + i) * 0.066
    }
    for (const [i, { g, tail, side }] of fish.entries()) {
      const a = i * 1.45 + t * 0.28
      g.position.set(side * 5.85 + 2.52 * Math.sin(a), surface + 0.028, -3.85 + Math.cos(a) * 1.81)
      g.rotation.y = Math.atan2(1.81 * Math.sin(a), 2.52 * Math.cos(a))
      tail.rotation.y = 0.42 * Math.sin(a * 21)
    }
  }
}
