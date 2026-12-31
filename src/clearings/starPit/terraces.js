import { Cut, TAU, choose, gold, shade } from '../../paper.js'
import { skies } from '../../skies.js'
import { brass, parchment, receding, rubble, sheet, starlight, sunlit, torn } from '../oldQuarry/stone.js'
import { cuts, drop, elevation, span } from './layout.js'

const depths = ['#17152f', '#2a2344', '#211b3a', '#171931']
const ground = skies.starPit.paving
const ink = '#302239'

// The rims are wider than the walkable ground. Crumble the edges, but
// keep the ends of the ramps flush with the landing either side.
function bench(m, r, left, right, front, back, level) {
  const y = -level * drop, colors = level < 2 ? sunlit : receding
  const outline = [[left, front], [right, front], [right, back], [left, back]].flatMap(([x, s], i, corners) => {
    const [u, v] = corners[(i + 1) % 4], n = Math.ceil(Math.hypot(u - x, v - s) * 0.85)
    return Array.from({ length: n }, (_, j) => [
      x + (u - x) * j / n + (x === u ? (r() - 0.5) * 0.25 : 0),
      s + (v - s) * j / n + (s === v ? (r() - 0.5) * 0.34 : 0),
    ])
  })
  const layers = [0, 0.65, 1.75, 3.6, 6.4, 11, 25]
  for (let j = 1; j < layers.length; j++) {
    sheet(m, r, outline, y - layers[j], y - layers[j - 1], j < 3 ? colors : depths,
      { foil: 0.025 + level * 0.035, top: ground[level] })
  }
  for (let j = 0; j < (right - left) * (back - front) * 2; j++) {
    const x = left + r() * (right - left), s = front + r() * (back - front)
    const size = 0.06 + r() * 0.35
    m.rings(x, y + 0.006 + r() * 0.014, -s, [[0, size, size * 0.65]], 5, shade(ground[level], 0.72 + r() * 0.6), r() * 4)
  }
  for (const x of [left + 0.25, right - 0.25]) for (let s = front + 0.5; s < back; s += 0.6) {
    if (cuts.some(cut => Math.abs(s - cut) < 2.35)) continue
    rubble(m, r, x, y, -s, 0.08 + r() * 0.38, colors)
  }
}

function ramp(m, r, s, i) {
  const face = i < 1 ? sunlit : receding
  const n = 18, at = (x, h, d) => [x, elevation(x, s) + h, -s + d]
  const strata = [0, -0.16, -0.86, -1.1, -2.65, -2.76, -4.3, -7, -24]
  for (let j = 0; j < n; j++) {
    const a = -span + 2 * span * j / n, b = a + 2 * span / n
    const d = 2.44 + r() * 0.21
    m.quad(at(a, 0, -d), at(a, 0, d), at(b, 0, d), at(b, 0, -d), shade(ground[i], 0.81 + r() * 0.23))
    for (let k = 1; k < strata.length; k++) {
      const high = strata[k - 1], low = strata[k]
      const color = k === 1 ? parchment : (k === 3 || k === 5) && r() < 0.09 + i * 0.05 ? gold
        : k > 5 ? choose(r, depths) : choose(r, face)
      m.quad(at(a, high, d), at(b, high, d), at(b, low, d), at(a, low, d), color)
      m.quad(at(b, high, -d), at(a, high, -d), at(a, low, -d), at(b, low, -d), color)
      for (const x of [a, b]) m.quad(at(x, high, -d), at(x, high, d), at(x, low, d), at(x, low, -d), color)
    }
    // Flakes torn back from the face of the cut.
    for (let k = 0; k < 6; k++) {
      const x = a + (b - a) * r(), z = (r() - 0.5) * 4.5
      m.triangle(at(x - 0.19, 0.012, z), at(x, 0.012, z + r() * 0.18), at(x + 0.21, 0.012, z - r() * 0.08),
        shade(ground[i], 0.55 + r() * 1.1))
    }
  }
  // The old haulage rails peter out halfway down.
  if (i === 0) {
    for (let j = -6; j <= 6; j++) m.box(j * 0.93, elevation(j * 0.93, s) + 0.04, -s, 0.22, 0.09, 2.28, '#81473a', -0.35)
    for (const z of [-0.81, 0.81]) m.beam(at(-span, 0.12, z), at(span, 0.12, z), 0.069, brass, 5)
  }
}

export function terraces(parent, r) {
  const m = new Cut()
  bench(m, r, -12.7, -6.03, -1.4, 6.8, 0)
  bench(m, r, 6.03, 12.48, 1.3, 20.8, 1)
  bench(m, r, 14.75, 20.8, 15.6, 20.4, 1)
  bench(m, r, -12.7, -6.03, 15.2, 34.8, 2)
  bench(m, r, 6.03, 13.1, 29.3, 45.2, 3)
  cuts.forEach((s, i) => ramp(m, r, s, i))
  m.mesh(parent)
  deposits(parent, r)
}

// Short, isolated faults where the cut exposed gold.
function deposits(parent, r) {
  const m = new Cut(), foil = new Cut()
  const at = (x, s, h) => [x, elevation(x, s) + h, -s]
  for (const [x, s, u, v] of [
    [-11, 5.6, -9.2, 4.9], [10.1, 9, 11.6, 10.6], [2.6, 16.4, 4.8, 17.4],
    [-11.5, 23.6, -9.1, 22.4], [-4.6, 33.8, -1.7, 32.6], [7.2, 31.1, 8.4, 30.4],
  ]) {
    const dx = u - x, ds = v - s, length = Math.hypot(dx, ds), n = Math.ceil(length / 0.36)
    const across = (a, b, k, h) => at(a - ds * k / length, b + dx * k / length, h)
    let a = x, b = s
    for (let j = 1; j <= n; j++) {
      const offset = j === n ? 0 : (r() - 0.5) * 0.65
      const c = x + dx * j / n - ds * offset / length, d = s + ds * j / n + dx * offset / length
      const w = (0.05 + 0.095 * r()) * Math.sin(Math.PI * (j - 0.5) / n)
      m.quad(across(a, b, -w, 0.032), across(a, b, w, 0.032), across(c, d, w, 0.032), across(c, d, -w, 0.032), ink)
      foil.quad(across(a, b, -w * 0.61, 0.038), across(a, b, w * 0.56, 0.038),
        across(c, d, w * 0.23, 0.038), across(c, d, -w * 0.23, 0.038), r() < 0.5 ? gold : starlight)
      if (r() < 0.4) foil.triangle(at(a, b, 0.04), at(c, d, 0.04), across(c, d, (r() - 0.56) * 1.45, 0.04), brass)
      a = c
      b = d
    }
  }
  m.mesh(parent)
  foil.mesh(parent, 0, 0, 0, 'light')
}

// Receding tiers of mauve rock, with the occasional isolated stack in
// the void between cuts. The last cliff stands behind the cave mouth.
export function basin(parent, r) {
  const m = new Cut()
  const stack = (x, s, width, depth, high, count) => {
    let top = high
    for (let j = 0; j < count; j++) {
      const low = j === count - 1 ? -30 : top - 1.2 - r() * 2.4
      const outline = torn(r, { x, s, width: width + j * 0.43, depth: depth + j * 0.38 }, 14, 1)
      sheet(m, r, outline, low, top, top < -2 ? depths : receding, { foil: top < -4 ? 0.075 : 0.02 })
      top = low
    }
  }
  for (const k of [-1, 1]) for (let j = 0; j < 9; j++) {
    const s = j * 7 - 5, ledge = k === 1 && Math.abs(s - 18) < 9
    stack(k * (ledge ? 28 : 21), s, 4 + r(), 4.2, 3 - s * 0.25 + r() * 4, 7)
    stack(k * 33, s, 7, 6, 7 + r() * 6, 5)
  }
  for (let i = -4; i <= 4; i++) stack(i * 7, 55, 5, 5.5, 5 + r() * 5, 10)
  for (const [x, s, h] of [[-9, 11, -6], [1.5, 12, -10], [8, 25, -11], [-2, 26, -14], [-10, 41, -12], [0, 41, -15]]) {
    stack(x, s, 2.1, 1.5, h, 5)
    for (let j = 0; j < 6; j++) rubble(m, r, x + r() * 2 - 1, h, -s + r() - 0.5, r() * 0.72, receding)
  }
  m.box(0, -26, -20, 92, 2, 115, '#1b1938')
  m.mesh(parent, 0, 0, 0, undefined, false)
}
