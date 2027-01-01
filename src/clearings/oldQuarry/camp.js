import { Cut, TAU, choose, cream, gold, group, random, red, shadow } from '../../paper.js'
import { lantern } from '../../village.js'
import { oak, wood } from '../west/farm.js'
import { brass, clay, mauve, parchment, rose, rubble, slate, star, starlight, turquoise } from './stone.js'
import { helmet } from './helmet.js'
import { chute, crates, exits, fallen, lumber, mineCart, pegs, rails, rim, sundial, table, tents, trails, winch } from './layout.js'

const iron = '#3b3040', pine = '#d79a5e'

// The dial, its shadow stuck just short of a small inlaid star. The light comes over the left
// shoulder of the camera, so the painted shadow falls to the north-east.
export const stuck = Math.atan2(12, 12)
function dial(parent, r) {
  const g = group(parent, sundial.x, 0, -sundial.s), m = new Cut(), y = 0.62
  g.name = 'sundial'
  g.scale.set(0.85, 1, 0.85)
  m.rings(0, 0, 0, [[0, 2.05], [0.24, 2], [0.24, 1.82], [0.5, 1.76], [0.5, 1.95], [y, 1.95]], 20,
    [mauve, parchment, rose, parchment, '#d8b795'])
  m.tube(0, y, 0, 1.72, 0.012, '#f1dcb4', 30)
  m.tube(0, y + 0.012, 0, 1.24, 0.01, '#dcb489', 30)
  m.tube(0, y + 0.02, 0, 1.18, 0.01, '#f1dcb4', 30)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, long = i % 3 === 0
    m.box(Math.sin(a) * 1.47, y + 0.03, -Math.cos(a) * 1.47, long ? 0.12 : 0.06, 0.02, long ? 0.36 : 0.24, long ? '#7d4a3a' : '#a26c51', 0, 0, -a)
  }
  // The star it never reaches.
  const ahead = stuck + 0.36
  m.tube(Math.sin(ahead) * 1.22, y + 0.026, -Math.cos(ahead) * 1.22, 0.27, 0.012, slate, 12)
  star(m, Math.sin(ahead) * 1.22, y + 0.045, -Math.cos(ahead) * 1.22, 0.24, starlight, { turn: ahead })
  const at = (a, d) => [Math.sin(a) * d, y + 0.05, -Math.cos(a) * d]
  m.quad(at(stuck - 1.5, 0.15), at(stuck - 0.07, 1.3), at(stuck, 1.52), at(stuck + 0.07, 1.3), '#5d4059')
  m.triangle(at(stuck - 1.5, 0.15), at(stuck + 0.07, 1.3), at(stuck + 1.5, 0.15), '#5d4059')
  m.mesh(g)
  // A brass wing for a pointer. It casts no shadow of its own.
  const pointer = new Cut(), tip = [Math.sin(stuck) * 0.1, y + 1, -Math.cos(stuck) * 0.1]
  const foot = [-Math.sin(stuck) * 0.62, y + 0.03, Math.cos(stuck) * 0.62], base = [tip[0], y + 0.03, tip[2]]
  pointer.triangle(foot, base, tip, brass)
  pointer.beam(foot, tip, 0.05, gold, 6)
  pointer.beam(base, tip, 0.04, '#9b6d2e', 6)
  pointer.mesh(g, 0, 0, 0, undefined, false)
  shadow(g, 0, 0, 5.6)
}

function tent(parent, r, { x, s, size, turn }, stripe) {
  const g = group(parent, x, 0, -s), m = new Cut(), long = 1.9, half = 1.75, high = 2.5
  g.rotation.y = turn
  g.scale.setScalar(size)
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const a = -long + j * long / 3, b = a + long / 3, sag = 0.1
      const top = z => [0, high - (Math.abs(z) < 1 ? sag : 0), z], low = z => [side * half, 0.12 + (j % 2) * 0.05, z]
      m.quad(top(a), top(b), low(b), low(a), j % 2 ? parchment : stripe)
    }
  // The back is closed, and the front flaps are folded open on the dark inside.
  m.triangle([-half, 0.1, -long], [half, 0.1, -long], [0, high, -long], '#cdb48e')
  m.triangle([-half * 0.94, 0.05, long - 0.3], [half * 0.94, 0.05, long - 0.3], [0, high - 0.12, long - 0.3], '#4b3345')
  for (const side of [-1, 1]) {
    m.triangle([side * half, 0.1, long], [side * half * 0.42, 0.06, long + 0.12], [0, high, long], '#f2e0ba')
    m.beam([side * half, 0.2, long], [side * (half + 0.7), 0, long + 0.5], 0.025, wood, 4)
    m.beam([side * half, 0.2, -long], [side * (half + 0.7), 0, -long - 0.3], 0.025, wood, 4)
  }
  m.beam([0, 0, long], [0, high + 0.28, long], 0.06, wood, 6)
  m.box(0, 0.14, 0.7, 1.1, 0.2, 1.7, '#8a5f6b')
  m.box(0, 0.27, 0.2, 0.8, 0.14, 0.5, cream)
  m.mesh(g)
  shadow(g, 0, 0, 5.2, 5.4)
}

// Helmets on their pegs above a card game that nobody finished, and a lunch nobody opened.
function game(parent, r) {
  const g = group(parent, table.x, 0, -table.s), m = new Cut()
  g.name = 'cards'
  m.tube(0, 0, 0, 0.42, 0.72, wood, 10, 0.3)
  m.tube(0, 0.72, 0, 1.12, 0.1, oak, 14)
  m.tube(0, 0.82, 0, 1.02, 0.012, '#4f7a6c', 14)
  for (let j = 0; j < 4; j++) {
    const a = j * TAU / 4 + 0.6, x = Math.sin(a), z = Math.cos(a)
    // Three stools stand where they were left. One was pushed over.
    if (j < 3) m.tube(x * 1.55, 0, z * 1.55, 0.24, 0.46, pine, 8, 0.32)
    else m.beam([x * 1.7 - 0.2, 0.3, z * 1.7], [x * 1.7 + 0.28, 0.3, z * 1.7], 0.29, pine, 8, 0.24)
    // Hands of cards laid face down, except for the winning one.
    for (let k = -1; k <= 1; k++) {
      const u = x * 0.7 - z * k * 0.17, w = z * 0.7 + x * k * 0.17
      m.box(u, 0.85 + k * 0.006, w, 0.17, 0.012, 0.25, j ? red : cream, 0, 0, a + k * 0.22)
      if (!j) star(m, u, 0.865 + k * 0.006, w, 0.06, '#c08424')
    }
  }
  for (let k = 0; k < 5; k++) m.box((r() - 0.5) * 0.4, 0.845 + k * 0.012, (r() - 0.5) * 0.3, 0.17, 0.012, 0.25, k === 4 ? cream : red, 0, 0, r() * 3)
  // The lunch, still tied in its cloth.
  m.rings(0.62, 0.83, -0.42, [[0, 0.17], [0.13, 0.23], [0.26, 0.07]], 7, turquoise)
  for (const side of [-1, 1]) m.blade([0.62, 1.07, -0.42], [0.62 + side * 0.22, 1.2, -0.42], 0.06, '#8fb8ad')
  m.mesh(g)
  shadow(g, 0, 0, 4.4)

  const rack = group(parent, pegs.x, 0, -pegs.s), p = new Cut()
  for (const side of [-1, 1]) p.box(side * 1.6, 0.95, 0, 0.15, 1.9, 0.15, wood)
  p.box(0, 1.62, 0, 3.5, 0.24, 0.12, oak)
  p.box(0, 0.7, 0, 3.4, 0.12, 0.1, oak)
  const colors = [brass, turquoise, brass, '#b65a45']
  colors.forEach((color, i) => {
    const x = -1.2 + i * 0.8
    p.beam([x, 1.6, 0.05], [x, 1.68, 0.3], 0.035, iron, 5)
    helmet(p, x, 1.62, 0.26, color)
  })
  p.mesh(rack)
  shadow(rack, 0, 0, 4, 1.4)
}

function track(parent, r) {
  const m = new Cut()
  let carry = 0
  for (let i = 1; i < rails.length; i++) {
    const [ax, as] = rails[i - 1], [bx, bs] = rails[i], length = Math.hypot(bx - ax, bs - as)
    const dx = (bx - ax) / length, ds = (bs - as) / length, turn = Math.atan2(ds, dx)
    for (let d = carry; d < length; d += 0.62) {
      const s = as + ds * d
      m.box(ax + dx * d, 0.035, -s, 0.24, 0.05, 1.5, choose(r, ['#7a4a3a', '#8b5540', '#6d4038']), 0, 0, turn + (r() - 0.5) * 0.1)
      carry = d + 0.62 - length
    }
    for (const side of [-0.48, 0.48]) {
      const end = (x, s) => [x - ds * side, 0.11, -(s + dx * side)]
      m.beam(end(ax, as), end(bx, bs), 0.05, '#6d6578', 4)
    }
  }
  m.mesh(parent)
}

// An ore tub, still full.
export function cart(parent, r, { x, s, y = 0, turn }) {
  const g = group(parent, x, y, -s), m = new Cut()
  g.rotation.y = turn
  for (const x of [-0.5, 0.5]) for (const side of [-1, 1]) m.beam([x, 0.27, side * 0.44], [x, 0.27, side * 0.56], 0.22, iron, 9)
  m.rings(0, 0.4, 0, [[0, 0.95, 0.62], [0.72, 1.24, 0.82]], 4, turquoise, TAU / 8)
  m.rings(0, 1.12, 0, [[0, 1.26, 0.84], [0.1, 1.28, 0.86]], 4, brass, TAU / 8)
  star(m, 0, 0.78, 0.6, 0.23, starlight, { up: true })
  for (let i = 0; i < 9; i++) rubble(m, r, (r() - 0.5) * 1.1, 1.12, (r() - 0.5) * 0.7, 0.16 + r() * 0.14, [rose, clay, mauve, i % 4 ? rose : gold])
  m.mesh(g)
  shadow(g, 0, 0, 2.8, 2.2)
  return g
}

// The winch that worked the High Crane. Its drum is still wound.
function machine(parent) {
  const g = group(parent, winch.x, 0, -winch.s), m = new Cut()
  g.rotation.y = -0.45
  m.box(0, 0.14, 0, 2.5, 0.28, 1.7, wood)
  for (const side of [-1, 1]) {
    m.beam([side * 0.85, 0.2, 0.7], [side * 0.85, 1.75, 0], 0.11, turquoise, 5)
    m.beam([side * 0.85, 0.2, -0.7], [side * 0.85, 1.75, 0], 0.11, turquoise, 5)
    m.box(side * 0.85, 0.72, 0, 0.12, 0.12, 1, '#527a77')
  }
  m.beam([-0.75, 1.25, 0], [0.75, 1.25, 0], 0.44, '#8a5a44', 12)
  for (let i = -3; i <= 3; i++) m.beam([i * 0.19 - 0.05, 1.25, 0], [i * 0.19 + 0.05, 1.25, 0], 0.5, '#caa777', 12)
  m.beam([1, 1.25, 0], [1.12, 1.25, 0], 0.72, brass, 16)
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10
    m.box(1.06, 1.25 + Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0.12, 0.2, 0.17, brass, 0, a)
  }
  m.beam([1.12, 1.25, 0], [1.2, 1.25, 0], 0.18, iron, 8)
  m.beam([-1, 1.25, 0], [-1.25, 1.25, 0], 0.06, iron, 6)
  m.beam([-1.25, 1.25, 0], [-1.25, 0.75, 0.25], 0.06, iron, 6)
  m.mesh(g)
  shadow(g, 0, 0, 4, 3)
}

// Diagonal stripes warn of falling stone.
export function stripes(m, x, y, z, width, height, n = 6) {
  m.box(x, y, z, width, height, 0.1, starlight)
  for (let i = 0; i < n; i++) {
    const u = x - width / 2 + (i + 0.2) * width / n, w = width / n * 0.5, lean = width / n * 0.35
    m.quad([u, y - height / 2, z + 0.06], [u + w, y - height / 2, z + 0.06], [u + w + lean, y + height / 2, z + 0.06], [u + lean, y + height / 2, z + 0.06], iron)
  }
}

// The ore slide from the Broken Ridge. Returns (running) => {}, which swaps the bar across its foot for
// the tub.
function oreSlide(parent) {
  const g = group(parent, chute.x, 0, -chute.s), m = new Cut(), r = random(4747)
  g.name = 'oreSlide'
  const line = [[chute.x, chute.s - 1.3, 0.3], ...trails.oreSlide.slice(1)].map(([x, s, y]) => [x - chute.x, y, chute.s - s])
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], at = (t, side = 0, up = 0) => a.map((n, k) => n + (b[k] - n) * t + (k === 0 ? side : k === 1 ? up : 0))
    const length = Math.hypot(...b.map((n, k) => n - a[k])), n = Math.ceil(length / 0.62), pitch = Math.atan2(b[1] - a[1], a[2] - b[2])
    for (let j = 0; j < n; j++) m.box(...at((j + 0.5) / n), 1.7, 0.1, 0.34, choose(r, [oak, '#96552f', '#7a4a3a']), 0, pitch)
    for (const side of [-0.48, 0.48]) m.beam(at(0, side, 0.1), at(1, side, 0.1), 0.055, '#6d6578', 4)
    for (const side of [-0.92, 0.92]) m.quad(at(0, side, -0.1), at(1, side, -0.1), at(1, side * 1.04, 0.42), at(0, side * 1.04, 0.42), choose(r, [oak, wood]))
    // Trestles down to the terrace, or to the rocks below its edge.
    for (let j = 0; j < Math.max(1, Math.round(length / 2.2)); j++) {
      const t = (j + 0.5) / Math.max(1, Math.round(length / 2.2)), [x, y, z] = at(t)
      for (const side of [-1, 1]) m.beam([x + side * 1.1, rim(x + chute.x, chute.s - z) < 1 ? -0.1 : y - 9, z], [x + side * 0.8, y, z], 0.09, wood, 5)
    }
  }
  for (let i = 0; i < 7; i++) rubble(m, r, (r() < 0.5 ? -1 : 1) * (1.15 + r() * 0.4), 0, 0.9 - r() * 1.6, 0.12 + r() * 0.16)
  m.mesh(g)
  shadow(g, 0, 0.1, 2.6, 3.2)
  lantern(parent, chute.x + 1.5, 1.7, -chute.s + 1.1, 0.7, true)

  const bar = group(g, 0, 0, 1.45), cut = new Cut()
  bar.name = 'slideBar'
  for (const side of [-1, 1]) cut.box(side * 1.02, 0.55, 0, 0.18, 1.1, 0.18, wood)
  stripes(cut, 0, 0.84, 0.1, 2.3, 0.28, 6)
  cut.mesh(bar)
  const tub = cart(g, r, { x: 0, s: -0.35, y: 0.38, turn: Math.PI / 2 })
  tub.name = 'slideTub'
  tub.scale.setScalar(0.82)
  return running => {
    bar.visible = !running
    tub.visible = running
  }
}

// A boulder that came down it once, and the sign that warned about boulders.
function spill(parent) {
  const b = new Cut(), { x, s, size } = fallen
  b.box(x + 0.3, 0.06, -s + 1.2, 1.9, 0.06, 1, starlight, 0.02, 0, 0.3)
  for (let i = -2; i <= 2; i++) b.box(x + 0.3 + i * 0.36, 0.095, -s + 1.2 - i * 0.11, 0.15, 0.02, 0.95, iron, 0, 0, 0.75)
  b.box(x + 0.9, 0.05, -s + 2, 1.1, 0.08, 0.13, wood, 0, 0, 0.5)
  b.rings(x, 0.05, -s, [[0, size * 0.7], [size * 0.5, size * 1.05], [size * 1.1, size * 0.95], [size * 1.7, size * 0.4]], 8, [rose, clay, '#d3a589'], 0.3)
  b.mesh(parent)
  shadow(parent, x, -s, 2.4)
}

function stores(parent, r) {
  const m = new Cut()
  for (const [x, s, size] of crates) {
    m.box(x, size / 2, -s, size, size, size, '#b9753f', 0, 0, 0.2 + x * 0.1)
    for (const y of [0.1, size - 0.08]) m.box(x, y, -s, size + 0.07, 0.13, size + 0.07, wood, 0, 0, 0.2 + x * 0.1)
    shadow(parent, x, -s, size * 2)
  }
  for (const [row, count] of [[0, 4], [1, 3], [2, 2]])
    for (let i = 0; i < count; i++) {
      const s = lumber.s + (i - (count - 1) / 2) * 0.42, y = 0.2 + row * 0.36
      m.beam([lumber.x - 1.6 + r() * 0.2, y, -s], [lumber.x + 1.6 - r() * 0.2, y, -s], 0.2, choose(r, [oak, '#96552f', '#b16a3c']), 7)
      m.beam([lumber.x - 1.62, y, -s], [lumber.x - 1.6 + r() * 0.1, y, -s], 0.17, '#e8bd84', 7)
    }
  m.mesh(parent)
  shadow(parent, lumber.x, -lumber.s, 4.4, 2.8)
}

// Across a way that isn't open yet.
export function barrier(parent, x, y, z, turn) {
  const g = group(parent, x, y, z), bar = new Cut()
  g.name = 'barrier'
  g.rotation.y = turn
  for (const side of [-1, 1]) bar.box(side * 1.3, 0.55, 0, 0.2, 1.1, 0.2, turquoise)
  for (const h of [0.42, 0.9]) stripes(bar, 0, h, 0.12, 3.3, 0.28, 7)
  bar.mesh(g)
}

// What marks each way out: a striped frame over the rails, lamps, and flags that hint at the far end.
const flags = { marketClimb: [red, cream, gold], quarrySpur: ['#397263', cream], craneSteps: ['#e0762f', '#fff3d9'], ridgeClimb: ['#a9c7d6', '#f4f7f2'] }
function gates(parent, r) {
  const m = new Cut()
  for (const { path, x, s, dx, ds, barred } of exits) {
    // The slide marks itself.
    if (path === 'oreSlide') continue
    if (barred) barrier(parent, x + dx * 0.9, 0, -s - ds * 0.9, dx ? -Math.PI / 2 : 0)
    if (path === 'boulderRun') {
      for (const side of [-1, 1]) {
        m.box(x + side * 2.05, 1.6, -s, 0.32, 3.2, 0.32, wood)
        m.beam([x + side * 2.05, 2.2, -s], [x + side * 1.1, 3.1, -s], 0.1, oak, 4)
        lantern(parent, x + side * 2.05, 1.8, -s + 0.42, 0.7)
      }
      m.box(x, 3.24, -s, 5, 0.34, 0.4, oak)
      stripes(m, x, 3.24, -s + 0.2, 4.4, 0.3, 11)
      continue
    }
    const posts = [-1, 1].map(side => dx ? [x, s + side * 1.95] : [x + side * 1.95, s])
    for (const [u, v] of posts) lantern(parent, u, 1.83, -v, 0.8, true)
    const colors = flags[path], [[u, v]] = posts
    const px = u + (dx ? 0 : -0.7), ps = v - (dx ? 0.7 : 0)
    m.tube(px, 0, -ps, 0.055, 2.9, wood, 6)
    colors.forEach((color, i) => m.triangle([px, 2.85 - i * 0.5, -ps], [px, 2.42 - i * 0.5, -ps], [px + 0.95, 2.6 - i * 0.5, -ps + 0.12], color))
  }
  m.mesh(parent)
}

// Returns (running) => {} to show whether the ore slide is.
export function furnish(parent, r) {
  track(parent, r)
  dial(parent, r)
  tents.forEach((o, i) => tent(parent, r, o, i ? '#c9705a' : turquoise))
  game(parent, r)
  cart(parent, r, { ...mineCart, turn: 0.12 })
  machine(parent)
  spill(parent)
  stores(parent, r)
  gates(parent, r)
  return oreSlide(parent)
}

