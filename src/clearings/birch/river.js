import { Cut, choose, cream, gold, group, TAU } from '../../paper.js'
import { bank, water } from './layout.js'

function falls(parent, m, r) {
  // Two curtains of folded paper break over the rocks above the fishing hole.
  const foam = new Cut(), ribbons = new Cut()
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const x = side * (2.55 + r() * 5), z = -20.5 - r() * 4
      const h = 3 + r() * 4
      m.rings(x, water, z, [[0, 1.52], [h - 0.5, 1.2], [h, 0.95]], 6,
        ['#644860', choose(r, ['#867180', '#957574', '#75954a'])], i)
    }
  }
  m.box(0, 0.44, -31, 7.2, 0.5, 18, '#46b9b7')
  for (let j = -11; j <= 11; j++) {
    const x = j * 0.28, top = 0.78 + r() * 0.12
    const c = choose(r, ['#98e6df', '#51caca', '#cef2dc', '#73d5d8'])
    const point = (i, d) => [x + d, top - (top - water) * (i / 6) ** 2, -22.4 + 2.66 * i / 6]
    for (let i = 0; i < 6; i++)
      m.quad(point(i, 0), point(i, 0.29), point(i + 1, 0.29), point(i + 1, 0), c)
    const offset = r() * 0.17
    for (let i = Math.floor(r() * 4); i < 6; i++) {
      const p = (j, d) => {
        const v = point(j, offset + d)
        v[2] += 0.033
        return v
      }
      ribbons.quad(p(i, 0), p(i, 0.049), p(i + 1, 0.049), p(i + 1, 0), '#e4fff4')
    }
    for (let i = 0; i < 3; i++)
      foam.rings(x, water, -19.85 + r() * 0.91,
        [[0, 0.64], [0.08 + r() * 0.34, 0.31]], 7, i === 1 ? '#b1eddd' : '#fff8d7')
  }
  ribbons.mesh(parent, 0, 0, 0, 'light')
  const spray = foam.mesh(parent)
  return t => { spray.position.y = 0.065 * Math.sin(4 * t) }
}

function fish(parent, x, s, length, color) {
  const g = group(parent, x, water + 0.034, -s), m = new Cut(), fin = new Cut()
  m.rings(0, 0, 0, [[0, 0.14, 0.45], [0.052, 0.11, 0.33, 0, 0.08]], 8, color)
  m.blade([0, 0.058, -0.18], [0, 0.07, 0.29], 0.088, '#ffeab1', [0, 0, 0], [0, 1, 0])
  for (const side of [-1, 1]) {
    m.triangle([0, 0, 0.21], [0.27 * side, 0.02, 0], [0, 0, -0.06], color)
    fin.triangle([0, 0, 0], [0.19 * side, 0, -0.31], [0, 0, -0.23], color)
  }
  m.mesh(g, 0, 0, 0, undefined, false)
  const tail = fin.mesh(g, 0, 0, -0.34, undefined, false)
  g.scale.setScalar(length)
  return t => {
    const a = t * 0.62 + s
    g.position.x = x + 0.92 * Math.cos(a)
    g.position.z = -s + 1.22 * Math.sin(a)
    g.rotation.y = Math.atan2(-0.92 * Math.sin(a), 1.22 * Math.cos(a))
    tail.rotation.y = 0.56 * Math.sin(t * 8 + x)
  }
}

export function river(parent, r) {
  const m = new Cut(), streaks = new Cut(), light = new Cut()
  const spray = falls(parent, m, r)
  m.box(0, water - 0.1, -9, 14, 0.2, 68, '#207f97')
  for (let s = -12; s < 21; s += 0.5) {
    for (const side of [-1, 1]) {
      const edge = (v, d) => [bank(side, v) - side * d, water + 0.008, -v]
      const colors = ['#9cddc1', '#48bcaf', '#309da4']
      for (let j = 0; j < 3; j++) {
        const a = [-0.22, 0.22, 0.59][j], b = [0.22, 0.59, 1.28][j]
        m.quad(edge(s, a), edge(s + 0.5, a), edge(s + 0.5, b), edge(s, b), colors[j])
      }
      if (r() < 0.65) {
        const h = 0.13 + r() * 0.65
        m.rings(bank(side, s) - side * 0.25, water, -s, [[0, h], [h * 0.79, h * 0.74], [h, h * 0.53]],
          6, ['#544358', '#987978'], s)
      }
    }
  }
  // Repeat the same six metres of ripples under the falls and beyond the camera.
  for (let i = 0; i < 54; i++) {
    const x = r() * 6.2 - 3.1, z = 6 * r()
    streaks.box(x, water + 0.021, z, 0.026 + r() * 0.09, 0.008, 0.12 + r() * 0.78,
      choose(r, ['#50bac1', '#8edae0', '#b1f1de', '#399db2']), 0, 0, r() * 0.14 - 0.07)
  }
  // The current moves past the reflection of the valley's unmoving sun.
  for (let j = -6; j <= 6; j++) {
    const w = Math.sqrt(43 - j * j) * 0.27
    light.box(0.93 + 0.1 * Math.sin(j * 1.7), water + 0.044, -16.28 + j * 0.144,
      w, 0.01, j % 2 ? 0.08 : 0.13, j % 3 ? cream : gold)
  }
  for (let j = 0; j < 11; j++) {
    const a = TAU * j / 11
    const p = d => [0.93 + Math.sin(a) * d, water + 0.044, -16.28 + Math.cos(a) * d]
    light.blade(p(1), p(j % 2 ? 1.6 : 1.35), 0.083, gold, [0, 0, 0], [0, 1, 0])
  }
  light.mesh(parent, 0, 0, 0, 'light')
  m.mesh(parent)
  const moving = group(parent)
  const strip = streaks.mesh(moving, 0, 0, -30, undefined, false)
  for (let z = -24; z < 16; z += 6) {
    const copy = strip.clone()
    copy.userData.shared = true
    copy.position.z = z
    moving.add(copy)
  }
  const swimmers = [fish(parent, 0.45, 13.7, 1.1, '#ff692c'), fish(parent, 1.28, 2.95, 0.91, gold)]
  return t => {
    moving.position.z = (1.64 * t) % 6
    spray(t)
    for (const swim of swimmers) swim(t)
  }
}
