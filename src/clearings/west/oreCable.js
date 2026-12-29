import { Cut, TAU, choose, group } from '../../paper.js'
import { oak, wood } from './farm.js'

// The cable from the Old Quarry, with its pylons and swaying ore buckets.
const iron = '#3b3040', rope = '#4b2f38'
const ore = ['#8d7a86', '#b59c9c', '#6f5f74', '#d99a4a']

export function pylon(parent, x, y, z, height, turn = 0) {
  const g = group(parent, x, y, z), m = new Cut()
  for (const side of [-1, 1]) {
    m.beam([side * 0.85, -0.6, 0], [side * 0.18, height, 0], 0.14, wood, 5, 0.1)
    m.beam([side * 0.8, 0.4, 0], [-side * 0.45, height * 0.55, 0], 0.07, oak, 4)
  }
  m.box(0, height, 0, 2, 0.2, 0.24, wood)
  m.box(0, height + 0.14, 0, 2.2, 0.08, 0.4, oak)
  m.beam([0, height - 0.28, -0.12], [0, height - 0.28, 0.12], 0.24, iron, 10)
  m.mesh(g)
  g.rotation.y = turn
  return g
}

// Hung from its wheel at the origin.
export function bucket(parent, r) {
  const g = group(parent), m = new Cut()
  m.beam([0, 0.02, -0.06], [0, 0.02, 0.06], 0.13, iron, 8)
  m.beam([0, 0, 0], [0, -0.55, 0], 0.035, iron, 4)
  for (const side of [-1, 1]) m.beam([0, -0.55, 0], [side * 0.42, -0.85, 0], 0.035, iron, 4)
  m.rings(0, -1.5, 0, [[0, 0.27], [0.68, 0.46]], 8, '#81553f', TAU / 16)
  m.rings(0, -0.95, 0, [[0, 0.46], [0.09, 0.48]], 8, iron, TAU / 16)
  for (let i = 0; i < 7; i++) {
    const a = r() * TAU, d = r() * 0.25
    m.rings(Math.sin(a) * d, -0.92, Math.cos(a) * d, [[0, 0.17], [0.15, 0.13], [0.23, 0.04]], 5, choose(r, ore), a)
  }
  m.mesh(g)
  return g
}

// A line of rope that sags a little between its supports. `at(t)` gives a point on it from 0 to 1.
export function cable(m, points, sag = 0.5) {
  const spans = points.length - 1
  const at = t => {
    const i = Math.min(spans - 1, Math.floor(t * spans)), u = t * spans - i
    return points[i].map((v, k) => v + (points[i + 1][k] - v) * u - (k === 1 ? 4 * sag * u * (1 - u) : 0))
  }
  for (let i = 0; i < spans * 8; i++) m.beam(at(i / (spans * 8)), at((i + 1) / (spans * 8)), 0.035, rope, 4)
  return at
}
