import { Cut, TAU, choose, glow, gold, shade } from '../../paper.js'
import { skies } from '../../skies.js'
import { brass, mauve, parchment, receding, rubble, sheet, star, starlight, sunlit, torn } from '../oldQuarry/stone.js'
import { cuts, drop, elevation, span } from './layout.js'

const depths = ['#383452', '#514464', '#453959', '#353454']
const ground = skies.starPit.paving
const ink = '#302239'

// A crack runs along the exposed edge of each layer. The foil sticks out
// in little folded points, sometimes a whole star.
export function seam(parent, m, r, x, y, z, size) {
  const ore = new Cut()
  for (let i = 0; i < 10; i++) {
    const tip = j => {
      const a = j * TAU / 10 + 0.19, d = j % 2 ? 0.47 : 1
      return [Math.sin(a) * d * size, Math.cos(a) * d * size, 0]
    }
    ore.triangle([0, 0, size * 0.53], tip(i), tip(i + 1), i % 2 ? '#ffae38' : '#fff2ac')
  }
  for (const side of [-1, 1]) {
    let u = 0, v = 0
    for (let j = 0; j < 6; j++) {
      const a = u + side * size * (0.4 + r() * 0.6), b = v + (r() - 0.5) * size * 0.6
      const w = (6 - j) * size * 0.035
      ore.quad([u, v, -0.04], [u, v + w, -0.04], [a, b + w * 0.4, -0.04], [a, b, -0.04], starlight)
      if (j === 2 || j === 4) star(ore, a, b, 0.03, size * (0.55 - j * 0.07), gold, { up: true, turn: a })
      u = a
      v = b
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9, dx = Math.cos(a), dy = Math.sin(a)
    m.blade([x + dx * size * 0.34, y + dy * size * 0.34, z - 0.06],
      [x + dx * size * 1.36, y + dy * size, z - 0.18], size * 0.34, choose(r, [ink, mauve, brass]))
  }
  ore.mesh(parent, x, y, z, 'light')
  glow(parent, x, y, z + size * 0.45, 4 * size)
}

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
      { foil: 0.1 + level * 0.14, top: ground[level] })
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

function ramp(parent, m, r, s, i) {
  const face = i < 1 ? sunlit : receding
  const n = 18, at = (x, h, d) => [x, elevation(x, s) + h, -s + d]
  const strata = [0, -0.16, -0.86, -1.1, -2.65, -2.76, -4.3, -7, -24]
  for (let j = 0; j < n; j++) {
    const a = -span + 2 * span * j / n, b = a + 2 * span / n
    const d = 2.44 + r() * 0.21
    m.quad(at(a, 0, -d), at(a, 0, d), at(b, 0, d), at(b, 0, -d), shade(ground[i], 0.81 + r() * 0.23))
    for (let k = 1; k < strata.length; k++) {
      const high = strata[k - 1], low = strata[k]
      const color = k === 1 ? parchment : k === 3 || k === 5 ? (r() < 0.28 + i * 0.28 ? gold : brass)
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
  for (const x of [-4, 0, 4]) seam(parent, m, r, x, elevation(x, s) - 1.5, -s + 2.74, 0.48 + i * 0.18)
}

export function terraces(parent, r) {
  const m = new Cut()
  bench(m, r, -12.7, -6.03, -1.4, 6.8, 0)
  bench(m, r, 6.03, 12.48, 1.3, 20.8, 1)
  bench(m, r, 14.75, 20.8, 15.6, 20.4, 1)
  bench(m, r, -12.7, -6.03, 15.2, 34.8, 2)
  bench(m, r, 6.03, 13.1, 29.3, 45.2, 3)
  cuts.forEach((s, i) => ramp(parent, m, r, s, i))
  m.mesh(parent)
}

// Torn foil visible through the walking surface. Split at the ends of
// the ramps so even a fine vein lies flush with both slopes.
export function veins(parent, r) {
  const m = new Cut(), foil = new Cut(), glints = []
  const route = [[-11, 6], [-6, 5.4], [6, 5.4], [10, 6.2], [10.6, 16.4], [6, 17],
    [-6, 17.1], [-10, 18.3], [-10.2, 29.9], [-8, 32.8], [-6, 33.3], [6, 33], [9, 34]]
  const at = (x, s, h) => [x, elevation(x, s) + h, -s]
  const starlet = new Cut()
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * i / 2
    starlet.blade([0, 0, 0], [Math.cos(a) * 0.22, Math.sin(a) * 0.36, 0], 0.048, '#fffbd9')
  }
  const first = starlet.mesh(parent, 0, 0, 0, 'light')
  first.visible = false
  for (let i = 1; i < route.length; i++) {
    const [x, s] = route[i - 1], [u, v] = route[i]
    const dx = u - x, ds = v - s, length = Math.hypot(dx, ds), n = Math.ceil(length / 0.6)
    const across = (a, b, k, h) => at(a - ds * k / length, b + dx * k / length, h)
    let a = x, b = s
    for (let j = 1; j <= n; j++) {
      const offset = j === n ? 0 : (r() - 0.5) * 0.65
      const c = x + dx * j / n - ds * offset / length, d = s + ds * j / n + dx * offset / length
      const w = (0.025 + 0.012 * i) * (0.53 + r())
      m.quad(across(a, b, -w, 0.032), across(a, b, w, 0.032), across(c, d, w, 0.032), across(c, d, -w, 0.032), ink)
      foil.quad(across(a, b, -w * 0.61, 0.038), across(a, b, w * 0.56, 0.038),
        across(c, d, w * 0.23, 0.038), across(c, d, -w * 0.23, 0.038), r() < 0.5 ? gold : starlight)
      if (r() < 0.4) foil.triangle(at(a, b, 0.04), at(c, d, 0.04), across(c, d, (r() - 0.56) * 1.45, 0.04), brass)
      if (j % 4 === 1) {
        const fleck = first.clone()
        fleck.userData.shared = true
        fleck.position.set(...at(a, b, 0.16))
        fleck.rotation.x = -0.74
        parent.add(fleck)
        glints.push(fleck)
      }
      a = c
      b = d
    }
  }
  m.mesh(parent)
  foil.mesh(parent, 0, 0, 0, 'light')
  return (pit, reduce) => {
    if (reduce) return
    for (const [i, f] of glints.entries()) {
      const flash = Math.max(0, Math.sin(pit.time * 2.4 + i * 2.3)) ** 14
      const reply = Math.max(0, 1 - Math.abs(i - glints.length * pit.pulse) / 2)
      f.visible = flash > 0.1 || (pit.pulse > 0 && reply > 0)
      f.scale.setScalar(Math.max(flash * 0.75, pit.pulse > 0 ? reply * 1.35 : 0))
    }
  }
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
      sheet(m, r, outline, low, top, top < -7 ? depths : receding, { foil: top < -4 ? 0.55 : 0.12 })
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
    seam(parent, m, r, x, h - 1.36, -s + 2.3, 1)
  }
  m.box(0, -26, -20, 92, 2, 115, '#1b1938')
  m.mesh(parent, 0, 0, 0, undefined, false)
}
