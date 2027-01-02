import { DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, TAU, choose, clamp, group, random, shadow } from '../../paper.js'
import { wayOut } from '../../wayOut.js'
import { skies } from '../../skies.js'
import { boardwalk, rushlight } from '../reeds/craft.js'
import { shadowSheet } from '../reeds/picture.js'
import { bulrush, deadTree, gilt, glints, greens, grey, lily, nest, plank, pulp, reeds, shade, timber, water } from '../reeds/plants.js'
import { chick, greyHeron } from './birds.js'
import {
  boards, chicks, cradle, elevation, entrances, guards, height, nests, progress, radius, rotten, rush, sheet, spot, stair, steps, top, tree, treadAt,
} from './layout.js'
import { mend } from './watch.js'

const level = -0.55, bed = -2.2, bark = ['#8c989a', '#77868b', '#9fa8a2', '#6b7a7f'], sticks = ['#7c93a0', '#6b6558', '#8f8468', '#a3987a', '#5f6a6d']
const smooth = t => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1)), mix = (a, b, t) => a + (b - a) * t
const at = (u, off, y) => { const { x, s } = spot(u, off); return [x, y, -s] }
const plain = (color, opacity = 1) => new MeshBasicMaterial({ color: color ?? '#ffffff', vertexColors: !color, fog: false, side: DoubleSide, transparent: opacity < 1, opacity, depthWrite: opacity === 1 })
// From a point on the trunk, `h` up it and facing `u`.
const girth = h => h < 1.2 ? mix(3.5, 2.8, clamp((h + 0.5) / 1.7, 0, 1)) : mix(2.8, 2, (h - 1.2) / 12.8)
const rooted = (u, h, out = 0.9) => [tree.x + girth(h) * out * Math.sin(u), h, -tree.s + girth(h) * out * Math.cos(u)]

// Where the ink has got to. None of it comes near the tree.
const edge = x => 29 + 5 * Math.sin(x * 0.07 + 1) + 3 * Math.sin(x * 0.19)
const stain = (x, z) => clamp((z - edge(x)) / 13, 0, 1)

function limb(m, points, from, to, r) {
  const n = points.length - 1
  for (let i = 0; i < n; i++) m.beam(points[i], points[i + 1], mix(from, to, i / n), choose(r, bark), 8, mix(from, to, (i + 1) / n))
}

function trunk(parent, r) {
  const m = new Cut(), x = tree.x, z = -tree.s
  m.rings(x, 0, z, [[-2.4, 5], [-0.5, 3.5], [1.2, 2.8], [4, 2.55, 2.45, 0.1], [8, 2.3, 2.25, -0.08, 0.06], [11.5, 2.1, 2.1, 0.05], [13.9, 2.2]], 15, [bark[1], bark[3], bark[0], bark[1], bark[0], bark[2]])
  for (let j = 0; j < 150; j++) {
    const a = r() * TAU, h = r() * 12.4 - 0.3, tall = 0.9 + r() * 1.7, d = girth(h) + 0.03, e = girth(h + tall) + 0.02
    m.blade([x + Math.sin(a) * d, h, z + Math.cos(a) * d], [x + Math.sin(a + 0.06) * e, h + tall, z + Math.cos(a + 0.06) * e], 0.13 + r() * 0.1, choose(r, ['#aab4ae', '#66757a', '#8c989a', '#59676c']), [0, 0, 0], [Math.sin(a), 0, Math.cos(a)])
  }
  // Roots that go down into the water a long way out.
  for (let j = 0; j < 9; j++) {
    const a = j * TAU / 9 + 0.3 + r() * 0.3, d = 5.4 + r() * 2.2, p = (k, h, w = 0) => [x + Math.sin(a + w) * k, h, z + Math.cos(a + w) * k]
    limb(m, [p(2.6, 1.6), p(3.9, 0.35, 0.06), p(d, -0.35, 0.12), p(d + 1.6, -1.4, 0.2)], 0.72, 0.16, r)
  }
  // The hollow, where something lived once.
  m.rings(x - 1.1, 0.5, z + 2.55, [[0, 0.5, 0.3], [0.7, 0.72, 0.42], [1.7, 0.5, 0.3], [2.1, 0.12, 0.1]], 9, '#2e3540')
  // What's left of the crown. None of it stands between the nest and the south.
  for (const [a, h, out, rise] of [[1.35, 12.9, 3.6, 3.4], [-1.45, 12.5, 3.9, 2.9], [2.2, 13, 3.4, 2.2], [-2.3, 12.8, 3.6, 2.4]]) {
    const p = (k, v, w = 0) => [x + Math.sin(a + w) * k, v, z + Math.cos(a + w) * k]
    limb(m, [p(1.5, h), p(out + 0.7, h + 0.5, 0.08), p(out + 1.3, h + rise, 0.1)], 0.34, 0.1, r)
    limb(m, [p(out + 0.9, h + rise * 0.55, 0.09), p(out + 2, h + rise * 0.8, 0.25), p(out + 2.3, h + rise * 1.15, 0.28)], 0.12, 0.02, r)
  }
  m.mesh(parent)
  shadow(parent, x, z, 15)
}

// An old nest with the stair running through it. Its rim is low, so nothing hides a beak.
function bowl(m, r, { u, x, s, y, size }) {
  const z = -s
  m.rings(x, y, z, [[-1.15, size * 0.35], [-0.6, size * 0.78], [-0.16, size * 1.02], [-0.02, size], [-0.03, size * 0.8]], 20, ['#5f5a4d', '#6b6558', '#7a705a', '#8f8468'])
  for (let j = 0; j < 210; j++) {
    const a = r() * TAU, b = a + (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.35), h = r() * 0.9, d = size * (1.04 - h * 0.36)
    m.beam([x + Math.sin(a) * d, y - 0.06 - h, z + Math.cos(a) * d], [x + Math.sin(b) * d * 1.05, y - h + r() * 0.12, z + Math.cos(b) * d * 1.05], 0.035, choose(r, sticks), 4, 0.016)
  }
  // Rim sticks stand up everywhere except where the stair comes through.
  for (let j = 0; j < 90; j++) {
    const a = r() * TAU, d = size * (0.98 + r() * 0.1), p = [x + Math.sin(a) * d, z + Math.cos(a) * d], off = Math.hypot(p[0] - tree.x, -p[1] - tree.s) - radius(u)
    if (Math.abs(off) < stair.half + 0.15) continue
    const b = a + (r() - 0.5) * 0.7
    m.beam([p[0], y - 0.05, p[1]], [x + Math.sin(b) * d * 1.04, y + 0.16 + r() * 0.22, z + Math.cos(b) * d * 1.04], 0.032, choose(r, sticks), 4, 0.014)
  }
  for (let j = 0; j < 46 * size; j++) {
    const a = r() * TAU, d = Math.sqrt(r()) * size * 0.9
    m.box(x + Math.sin(a) * d, y - 0.022 + r() * 0.014, z + Math.cos(a) * d, 0.3 + r() * 0.5, 0.012, 0.08 + r() * 0.1, choose(r, ['#dcc98a', '#c9b366', '#b7ad4f', '#d3a548', '#c4ab66']), 0, 0, r() * 3)
  }
}

const skips = u => nests.some(o => Math.abs(u - o.u) * radius(u) < o.size - 0.2)
function winding(parent, r) {
  const m = new Cut(), { half } = stair
  let u = -0.1
  // A board every 42 cm, each lying across the way the stair goes.
  while (u < stair.to + 0.02) {
    const y = height(u)
    if (!skips(u) && treadAt(u) < 0) {
      const [x, , z] = at(u, 0, 0)
      m.box(x, y - 0.06, z, half * 2 + (r() - 0.5) * 0.16, 0.11, 0.385, choose(r, plank), 0, 0, u - Math.PI / 2 + (r() - 0.5) * 0.03)
    }
    u += 0.42 / radius(u)
  }
  // Rails of cord, hung from posts, and a bearer under each edge.
  for (const side of [-1, 1]) {
    const off = side * (half + 0.04)
    let last
    for (let v = 0.02; v < stair.to - 0.34;) {
      const next = v + 0.9 / radius(v), a = at(v, side * (half - 0.25), height(v) - 0.2), b = at(next, side * (half - 0.25), height(next) - 0.2)
      if (!skips((v + next) / 2)) m.beam(a, b, 0.08, timber, 4)
      v = next
    }
    for (let v = 0.14; v < stair.to - 0.3; v += 1.75 / radius(v)) {
      if (skips(v)) { last = null; continue }
      if (treadAt(v, 0.1) >= 0) continue
      const [x, y, z] = at(v, off, height(v))
      m.tube(x, y - 0.35, z, 0.055, 1.25, choose(r, grey), 6, 0.045)
      const tied = [x, y + 0.84, z]
      if (last) for (let k = 0; k < 4; k++) {
        const p = t => [0, 1, 2].map(i => mix(last[i], tied[i], t) - (i === 1 ? 0.5 * t * (1 - t) : 0))
        m.beam(p(k / 4), p((k + 1) / 4), 0.024, '#d8c27a', 4)
      }
      last = tied
    }
  }
  // The first turn stands on stilts. The second hangs off the trunk.
  for (let v = 0.45; v < 9.1; v += 2.3 / radius(v)) {
    const y = height(v) - 0.25
    if (skips(v)) continue
    if (v < 3.5) {
      for (const side of [-1, 1]) {
        const [x, , z] = at(v, side * (half - 0.2), 0)
        m.tube(x, bed, z, 0.1, y - bed, choose(r, grey), 6, 0.085)
      }
      if (y > 2.2) for (const way of [-1, 1]) m.beam(at(v, way * (half - 0.2), y - 0.3), at(v, -way * (half - 0.2), Math.max(0.1, y - 2.6)), 0.05, choose(r, grey), 4)
    } else m.beam(rooted(v, Math.max(0.6, y - radius(v) * 0.55)), at(v, 0.75, y), 0.13, choose(r, bark), 6, 0.09)
  }
  for (const o of nests) {
    const d = radius(o.u), p = (k, h, w = 0) => [tree.x + Math.sin(o.u + w) * d * k, h, -tree.s + Math.cos(o.u + w) * d * k]
    limb(m, [rooted(o.u, o.y - 2.6, 0.6), p(0.55, o.y - 1.9, 0.05), p(0.95, o.y - 0.75), p(1.16, o.y - 0.3, 0.05)], 0.55, 0.2, r)
    for (const w of [-0.16, 0.17]) limb(m, [p(0.6, o.y - 1.8, 0.03), p(0.9, o.y - 0.95, w), p(1.13, o.y + 0.5, w * 1.7), p(1.2, o.y + 1.3, w * 2)], 0.24, 0.03, r)
    bowl(m, r, o)
  }
  m.mesh(parent)
}

// Darker than the rest, short of a board or two, and hung on cords at one side. Returns (state, dt, t, reduce) => {}.
function tread(parent, r, [from, to]) {
  const mid = (from + to) / 2, y = height(mid), [x, , z] = at(mid, 0, 0), g = group(parent, x, y, z), m = new Cut()
  g.name = 'tread'
  for (let u = from + 0.19 / radius(from), j = 0; u < to; u += 0.42 / radius(u), j++) {
    const p = at(u, 0, height(u)), gap = j % 3 === 1 ? 0.32 : 0.12
    m.box(p[0] - x, p[1] - y - 0.06, p[2] - z, stair.half * 2 - 0.1 - r() * 0.2, 0.09, 0.385 - gap, choose(r, ['#7a6a4c', '#6b5d45', '#857453', '#5f543f']), (r() - 0.5) * 0.05, 0, u - Math.PI / 2 + (r() - 0.5) * 0.14)
  }
  for (const side of [-0.7, 0.7]) {
    const a = at(from, side, height(from) - 0.15), b = at(to, side, height(to) - 0.15)
    m.beam([a[0] - x, a[1] - y, a[2] - z], [b[0] - x, b[1] - y, b[2] - z], 0.05, '#6b5d45', 4)
  }
  m.mesh(g)
  return (o, hold, t, reduce) => {
    const age = o?.gone ? mend - o.gone : -1, back = o?.gone ? clamp(o.gone / 0.5, 0, 1) : 0, worn = (o?.worn ?? 0) / hold
    g.visible = age < 1.1 || back < 1
    const fell = age >= 0 && back === 1 ? 7 * Math.max(0, age) ** 2 : back * 1.5
    const shiver = worn && !reduce ? Math.sin(t * 61) * 0.02 * worn : 0
    g.position.set(x, y - fell - 0.1 * worn, z)
    g.rotation.z = shiver + (back === 1 ? Math.min(0.9, age * 1.2) : back * 0.5)
  }
}

function crest(parent, r) {
  const m = new Cut(), { x, y, size } = top, z = -top.s
  for (let k = 0; k < 7; k++) {
    const a = k * size / 7, b = (k + 1) * size / 7 - 0.035, n = Math.max(6, Math.round((k + 1) * 5)), turn = r() * TAU
    for (let j = 0; j < n; j++) {
      const p = (i, d) => { const t = turn + i * TAU / n; return [x + d * Math.sin(t), y, z + d * Math.cos(t)] }
      const [c, d, e, f] = [p(j + 0.03, a), p(j + 0.97, a), p(j + 0.97, b), p(j + 0.03, b)]
      m.quad(f, e, d, c, choose(r, [...plank, '#b0a37c']))
      if (k === 6) m.quad(f, e, [e[0], y - 0.15, e[2]], [f[0], y - 0.15, f[2]], '#8a6a45')
    }
  }
  m.rings(x, y, z, [[-1.5, 2.1], [-0.16, size * 0.9], [-0.15, size * 0.6]], 15, ['#6b7a7f', '#59676c'])
  for (let j = 0; j < 11; j++) m.beam(rooted(j * TAU / 11, y - 1.9), [x + Math.sin(j * TAU / 11) * size * 0.92, y - 0.15, z + Math.cos(j * TAU / 11) * size * 0.92], 0.1, choose(r, bark), 6, 0.08)
  // The sill, and a low rail with a way through at the north.
  for (let j = 0; j < 4; j++) m.box(x, y - 0.05, z - size + 0.3 - j * 0.42, 2.2, 0.11, 0.39, choose(r, plank))
  let last
  for (let j = 0; j <= 16; j++) {
    const a = Math.PI + 0.42 + j * (TAU - 0.84) / 16, p = [x + Math.sin(a) * size * 0.97, y, z + Math.cos(a) * size * 0.97]
    m.tube(p[0], y - 0.3, p[2], 0.05, 0.92, choose(r, grey), 6)
    if (last) m.beam([last[0], y + 0.56, last[2]], [p[0], y + 0.56, p[2]], 0.024, '#d8c27a', 4)
    last = p
  }
  // His nest. Much too small, and lined with everything he didn't send.
  const at = cradle
  nest(m, r, at.x, y + 0.42, -at.s, at.size)
  for (let j = 0; j < 30; j++) {
    const a = r() * TAU, d = Math.sqrt(r()) * at.size * (j < 20 ? 0.66 : 1.5), u = at.x + Math.sin(a) * d, w = -at.s + Math.cos(a) * d, h = d > at.size ? 0.02 : 0.38 + r() * 0.08
    if (Math.hypot(u - x, w - z) > size - 0.3) continue
    const turn = r() * TAU, tone = choose(r, [pulp, '#fff8e4', '#efe0b8'])
    m.box(u, y + h, w, 0.34, 0.012, 0.25, tone, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, turn)
    // Two words and a line that stops.
    for (const k of [-1, 1]) m.box(u + Math.cos(turn) * k * 0.05, y + h + 0.012, w - Math.sin(turn) * k * 0.05, 0.08, 0.006, 0.02, '#3d4468', 0, 0, turn)
  }
  m.mesh(parent)
}

function ground(parent, r) {
  const m = new Cut()
  for (const [key, [x, s, w, d]] of Object.entries(boards)) {
    if (key === 'walk') continue
    boardwalk(m, r, { x, z: -s, width: w * 2, depth: d * 2, y: 0.01, bed, along: key === 'stage' ? 'z' : 'x', brace: level + 0.12 })
  }
  // The walk in, which comes down off the High Boards from the north.
  const [x, , w] = boards.walk
  boardwalk(m, r, { x, z: -8, width: w * 2, depth: 17.2, y: 0.014, bed, along: 'z', brace: level + 0.12 })
  const climb = s => (s - steps.foot) * steps.pitch, head = 38.2, high = climb(head)
  for (let s = steps.foot; s < head; s += 0.46) {
    const y = climb(s)
    m.box(x, y - 0.08, -s, w * 2, 0.15, 0.48, choose(r, plank))
    if (Math.round(s * 10) % 3 === 0) for (const k of [-1, 1]) m.tube(x + k * (w + 0.05), bed, -s, 0.085, y - bed + 0.9, choose(r, grey), 6)
  }
  for (const k of [-1, 1]) m.beam([x + k * (w + 0.05), 0.84, -steps.foot], [x + k * (w + 0.05), 0.84 + high, -head], 0.05, timber, 5)
  // The last of the High Boards, which come in from the west on stilts that go all the way down.
  const row = -head - 1, from = x + w * 1.2
  for (let u = from; u > -74; u -= 0.44) m.box(u - 0.2, high - 0.06, row, 0.4, 0.12, 2.3, choose(r, plank))
  for (const k of [-1, 1]) {
    const post = (u, y) => [u, y, row + k * (1.06 + 0.05 * (high - y))]
    for (let u = from - 0.2, j = 0; u > -74; u -= 3.1, j++) {
      // Nothing across the front where the stair comes up.
      const rail = k < 0 || j
      m.beam(post(u, bed), post(u, high + (rail ? 0.9 : 0)), 0.13, choose(r, grey), 6, 0.075)
      if (rail) m.beam(post(u, high + 0.84), post(u - 3.1, high + 0.84), 0.024, '#d8c27a', 4)
      // Crossed braces between each pair of posts, pegged to both.
      for (const y of [high - 0.4, high - 3.2]) for (const way of [-1, 1]) m.beam(post(u, way > 0 ? y : y - 2.5), post(u - 3.1, way > 0 ? y - 2.5 : y), 0.05, choose(r, grey), 4)
    }
  }
  // Both of the ways on are shut, and somebody has tied them shut properly.
  for (const { x, s, dx } of [entrances.nestPath, entrances.inkChannel]) {
    const across = (k, y, out = 0) => dx ? [x - 0.5 + out, y, -s + k] : [x + k, y, -s - 0.5 + out]
    for (const k of [-0.95, 0.95]) { const [u, , v] = across(k, 0); m.tube(u, -0.1, v, 0.085, 1.25, timber, 6) }
    for (const h of [0.45, 0.9]) m.beam(across(-1.05, h), across(1.05, h + 0.07), 0.06, '#b58845', 5)
    m.beam(across(-0.95, 0.25, 0.06), across(0.95, 1, 0.06), 0.05, '#c2964f', 5)
  }
  // Past the hurdle to the east, the boards have gone to somebody else's fire.
  for (let j = 0; j < 9; j++) if (![1, 2, 5, 7].includes(j)) m.box(11 + j * 0.62, -0.06 - j * 0.03, -1, 0.5, 0.09, 2 + r() * 0.2, choose(r, grey), (r() - 0.5) * 0.12)
  for (const k of [-1, 1]) for (let j = 0; j < 4; j++) m.tube(11.6 + j * 2.1, bed, -1 + k, 0.085, 2.4 - r() * 0.9, choose(r, grey), 6)
  m.mesh(parent)
}

function marsh(parent, r) {
  water(parent, r, {
    x: [-205, 205], z: [-220, 190], y: level, cell: 4.4,
    depth: (x, z) => clamp(0.34 + 0.2 * Math.sin(x * 0.13 + z * 0.06) + Math.hypot(x, z + tree.s) * 0.003, 0, 1), ink: stain,
  })
  const m = new Cut(), flowers = new Cut()
  const clear = (x, s, gap) => Object.values(boards).some(([u, v, w, d]) => Math.abs(x - u) < w + gap && Math.abs(s - v) < d + gap) || Math.abs(x + 17) < 1.9 && s > 0 && s < 34
  for (let j = 0; j < 2300; j++) {
    const a = r() * TAU, d = 4 + 62 * r() ** 0.8, x = Math.sin(a) * d, s = tree.s - Math.cos(a) * d
    if (d < 7 || clear(x, s, 0.5) || stain(x, -s) > r() * 0.5) continue
    // Beds of reeds, with open water between them.
    if (Math.sin(x * 0.21 + 2) + Math.sin(s * 0.17) + Math.sin((x + s) * 0.09) < (d > 30 ? -0.5 : 0.1)) continue
    // Short in front of the boards on the ground, where the camera is low.
    const front = s < 1.5 && Math.abs(x) < 26, near = front && s > -15, high = near ? 0.4 : front ? 0.8 : d < 17 ? 1 : 1.5 + r() * 1.5
    if (r() < 0.18) bulrush(m, r, x, level - 0.1, -s, high)
    else reeds(m, r, x, level - 0.1, -s, high * (d > 34 ? 1.3 : 1), d > 34 ? 4 : 5, r() < 0.3 ? gilt : r() < 0.35 ? shade : greens)
  }
  // What the ink has done to the ones that were standing in it.
  for (let j = 0; j < 120; j++) {
    const x = (r() - 0.5) * 120, z = edge(x) + 2 + r() * 30
    reeds(m, r, x, level - 0.1, z, 0.9 + r(), 3, ['#4d4f6b', '#3d4468', '#5f6a6d'], null)
  }
  for (let j = 0; j < 190; j++) {
    const a = r() * TAU, d = 6 + r() * 22, x = Math.sin(a) * d, s = tree.s - Math.cos(a) * d
    if (!clear(x, s, 0.5)) lily(flowers, x, level + 0.01, -s, 0.28 + r() * 0.42, r() * TAU, r() < 0.25 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
  flowers.mesh(parent, 0, 0, 0, undefined, false)
  // Thirty-five nests. With the four on the stair and his, that's all of them.
  const row = n => Array.from({ length: n }, (_, j) => [j % 2 ? 1 : -1, 0.5 + j * 0.45 / n, 1.5 - j * 0.14])
  for (const [a, d, h, n] of [[0.95, 46, 19, 6], [-0.85, 50, 21, 6], [1.9, 44, 17, 6], [-1.95, 47, 18, 6], [2.75, 52, 20, 6], [-2.8, 45, 16, 5]])
    deadTree(parent, r, tree.x + Math.sin(a) * d, level - 0.4, -tree.s + Math.cos(a) * d, h, row(n)).name = 'roost'
  return glints(parent, r, 900, r => { const x = (r() - 0.5) * 120, z = -75 + r() * 110; return stain(x, z) ? null : [x, z] }, level)
}

// Bands of paper sky, and a low pale sun over the far side of the ink.
function heavens(parent) {
  const m = new Cut(), high = new Cut(), shine = new Cut(), wide = 205
  m.rings(0, 0, -tree.s, [[-9, wide], [9, wide], [18, wide], [31, wide * 0.98], [50, wide * 0.94], [85, wide * 0.8]], 40, ['#cbdcc6', '#d6e3cb', '#e3e9cf', '#dbe8d4', '#c6dfd6'])
  m.mesh(parent, 0, 0, 0, plain(), false)
  const disc = (c, x, y, z, size, color) => { for (let j = 0; j < 32; j++) { const p = k => [x + size * Math.cos(k * TAU / 32), y + size * Math.sin(k * TAU / 32), z]; c.triangle([x, y, z], p(j), p(j + 1), color) } }
  disc(high, -34, 25, 158, 12.5, '#eef0d6')
  disc(high, -34, 25, 157, 8, '#fffbe6')
  const sun = high.mesh(parent, 0, 0, 0, plain(), false)
  sun.name = 'sun'
  const r = random(6107)
  for (let j = 0; j < 130; j++) {
    const z = 30 + j * 1.1, wide = 0.6 + r() * 2.6
    shine.box(-34 * (z + 30) / 187 + (r() - 0.5) * (3 + z * 0.06), level + 0.03, z, wide, 0.01, 0.1 + r() * 0.16, j % 3 ? '#e9ecd2' : '#fffbe6')
  }
  return shine.mesh(parent, 0, 0, 0, 'light', false)
}

// Light lies along her stretch while she's looking, and flickers as she starts to.
function gaze(parent, { from, to }) {
  const m = new Cut(), paint = plain('#fff3a6', 0)
  for (let u = from; u < to - 0.02; u += 0.1) {
    const v = Math.min(to, u + 0.1), p = (w, side) => at(w, side * (stair.half - 0.1), height(w) + 0.05)
    m.quad(p(u, -1), p(v, -1), p(v, 1), p(u, 1), '#ffffff')
  }
  paint.transparent = true
  paint.depthWrite = false
  const mesh = m.mesh(parent, 0, 0, 0, paint, false)
  mesh.name = 'gaze'
  mesh.receiveShadow = false
  return (mood, dt, t, reduce) => {
    const goal = mood === 'watch' || mood === 'flap' ? 0.66 : mood === 'stir' ? reduce ? 0.3 : 0.1 + 0.3 * (Math.sin(t * 24) > 0) : 0
    paint.opacity = reduce ? goal : paint.opacity + (goal - paint.opacity) * (1 - Math.exp(-dt * 18))
    mesh.visible = paint.opacity > 0.01
  }
}

// He's only there for somebody who waits.
function onTheInk(parent) {
  const g = group(parent, -17, level, 45), m = new Cut(), grey = '#a9bcc2'
  g.name = 'young'
  m.rings(0, 2, 0, [[-0.5, 0.15, 0.3], [-0.1, 0.44, 0.7], [0.4, 0.3, 0.5], [0.6, 0.12, 0.2]], 9, [grey, '#8ea3ad', grey])
  m.beam([0, 2.4, -0.3], [0.1, 3.1, -0.15], 0.14, grey, 7, 0.1)
  m.beam([0.1, 3.1, -0.15], [0, 3.8, -0.4], 0.1, grey, 7, 0.09)
  m.rings(0, 3.85, -0.45, [[-0.12, 0.1, 0.16], [0.02, 0.16, 0.24], [0.14, 0.05]], 8, '#c3cfcf')
  m.blade([0, 3.86, -0.65], [0, 3.8, -1.5], 0.08, '#c3cfcf', [0, 0, 0], [0, 1, 0])
  for (const k of [-1, 1]) m.beam([k * 0.16, 1.6, 0], [k * 0.18, -0.2, 0], 0.05, '#8ea3ad', 5)
  for (const size of [1.3, 2.2, 3.2]) for (let j = 0; j < 20; j++) {
    const p = k => [size * Math.sin(k * TAU / 20), 0.04, size * 0.8 * Math.cos(k * TAU / 20)]
    m.beam(p(j), p(j + 0.8), 0.03, '#8ea3ad', 3)
  }
  const mesh = m.mesh(g, 0, 0, 0, 'light', false)
  g.scale.setScalar(1.75)
  g.visible = false
  return k => {
    g.visible = k > 0
    mesh.position.y = -4.4 * (1 - smooth(k))
  }
}

// Everything he wrote and didn't keep. It comes down past the knight on the way up.
function scraps(parent) {
  const papers = Array.from({ length: 9 }, (_, j) => {
    const m = new Cut()
    m.quad([-0.17, 0, -0.12], [0.17, 0, -0.12], [0.16, 0.04, 0.12], [-0.17, 0.02, 0.12], j % 2 ? pulp : '#fff8e4')
    for (const k of [-1, 1]) m.box(k * 0.06, 0.03, 0, 0.08, 0.006, 0.02, '#3d4468')
    return m.mesh(parent, 0, 0, 0, undefined, false)
  })
  return t => papers.forEach((mesh, j) => {
    const k = (t * 0.032 + j / 9) % 1, a = j * 2.4 + k * 5, d = 4.4 + 10 * k + Math.sin(k * 30 + j) * 0.5
    mesh.position.set(tree.x + Math.sin(a) * d, mix(top.y + 0.6, level + 0.1, k) + 0.25 * Math.sin(k * 40 + j), -tree.s + Math.cos(a) * d)
    mesh.rotation.set(0.6 * Math.sin(k * 38 + j), a, 0.7 * Math.cos(k * 31 + j))
    mesh.scale.setScalar(Math.min(1, k * 14, (1 - k) * 14))
  })
}

export function heronryScenery(parent) {
  const r = random(6101)
  const sky = marsh(parent, r), glitter = heavens(parent)
  trunk(parent, r)
  winding(parent, r)
  crest(parent, r)
  ground(parent, r)
  const treads = rotten.map(o => tread(parent, r, o)), fall = scraps(parent), wait = onTheInk(parent)
  const family = guards.map((o, n) => ({
    o, bird: greyHeron(parent, o.x, elevation(o.x, o.s), -o.s, r, n ? 1.24 : 1.34), light: gaze(parent, o), ahead: spot(o.to - 0.55),
  }))

  const m = new Cut(), home = nests[3].y
  nest(m, r, chicks.x, home + 0.3, -chicks.s, 0.8)
  m.mesh(parent)
  const ledge = group(parent, chicks.x, home + 0.1, -chicks.s), young = [chick(ledge, r), chick(ledge, r)]
  ledge.rotation.y = 7.62

  const show = shadowSheet(parent, sheet.x, top.y, -sheet.s, 'flight', { turn: sheet.turn, lean: -0.16 }), flame = rushlight(parent, rush.x, top.y, -rush.s)
  const lamps = [[-15.4, 3.9, 0], [3.7, 3, 0], [-7.4, -0.4, 0], ...[1.02, 3.05, 4.55, 7.12].map(u => { const o = spot(u, 1.55); return [o.x, o.s, elevation(...Object.values(spot(u)))] })]
    .map(([x, s, y]) => rushlight(parent, x, y, -s, { tall: 1, pool: false }))
  const way = { ...entrances.nestStair, quiet: true }, out = group(parent, way.x, elevation(way.x, way.s), -way.s)
  wayOut(out, null, way, skies.reeds.blown)

  let t = 0, light, high = 0, was, copied = 0
  return (s, dt, x, reduce, hero, p) => {
    t += reduce ? 0 : dt
    const u = progress(x, s), state = hero?.heronry
    // The mist thins out on the way up. From the ground there's only the tree.
    high += (u / stair.to - high) * (light === undefined || reduce ? 1 : 1 - Math.exp(-dt * 2))
    const fog = parent.parent?.fog
    if (fog) {
      const k = smooth((high - 0.72) / 0.25)
      fog.near = mix(30, 62, k)
      fog.far = mix(74 - 8 * smooth(high / 0.3), 198, k)
    }
    glitter.visible = high > 0.72
    const lit = !!p?.flags['61rush']
    light = light === undefined || reduce ? +lit : Math.min(+lit, light + dt / 1.5)
    show(light)
    flame(lit, t, reduce)
    for (const lamp of lamps) lamp(true, t, reduce)
    family.forEach(({ o, bird, light, ahead }, n) => {
      const mood = state?.birds[n].mood ?? (p?.flags['61calm' + n] ? 'calm' : 'tucked')
      const look = mood === 'watch' || mood === 'flap' || mood === 'calm' && Math.hypot(x - o.x, s - o.s) < 5 ? { x, s } : ahead
      bird(mood, dt, t, reduce, Math.atan2(look.x - o.x, o.s - look.s))
      light(mood, dt, t, reduce)
    })
    treads.forEach((move, n) => move(state?.treads[n], 1, t, reduce))
    wait(state?.seen ?? 0)
    // One of them walks when the knight does and stops when they stop.
    const near = Math.hypot(x - chicks.x, s - chicks.s) < 8 && Math.abs(elevation(x, s) - home) < 2
    if (was && near) copied += Math.min(0.5, Math.hypot(x - was.x, s - was.s))
    was = { x, s }
    const facing = Math.atan2(x - chicks.x, chicks.s - s) - ledge.rotation.y
    young[0](0.3 * Math.sin(copied * 1.6) - 0.12, Math.abs(Math.sin(copied * 5)) * 0.08, facing)
    young[1](0.34, reduce ? 0 : 0.02 * Math.max(0, Math.sin(t * 3)), facing + (reduce ? 0 : 0.5 * Math.sin(t * 0.7)))
    fall(reduce ? 7 : t)
    if (reduce) return
    way.drift(t)
    sky.position.x = 0.35 * Math.sin(t * 0.35)
    glitter.position.x = 0.5 * Math.sin(t * 0.5)
  }
}
