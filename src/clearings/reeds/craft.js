import { Cut, TAU, choose, glow, group, lightPool, shadow } from '../../paper.js'
import { flame, gilt, greens, grey, husk, plank, pulp, timber } from './plants.js'

// Planks laid across whichever way you walk, on posts that go down to `bed`.
// `brace` is the height that crossed braces come down to between the posts.
export function boardwalk(m, r, { x, z, width, depth, y = 0, bed = -1.6, along = 'x', tones = plank, posts = true, brace = null, wet = () => false }) {
  const long = along === 'x' ? width : depth, n = Math.max(2, Math.round(long / 0.42)), step = long / n
  for (let j = 0; j < n; j++) {
    const d = (j + 0.5) * step - long / 2, over = (r() - 0.5) * 0.16, tone = choose(r, wet(along === 'x' ? x + d : z + d) ? ['#8a7346', '#7d6a45', '#93794a'] : tones)
    if (along === 'x') m.box(x + d, y - 0.05 - r() * 0.012, z, step - 0.035, 0.1, depth + over, tone, 0, 0, (r() - 0.5) * 0.025)
    else m.box(x, y - 0.05 - r() * 0.012, z + d, width + over, 0.1, step - 0.035, tone, 0, 0, (r() - 0.5) * 0.025)
  }
  for (const s of [-1, 1]) {
    if (along === 'x') m.box(x, y - 0.18, z + s * (depth / 2 - 0.2), width, 0.15, 0.13, timber)
    else m.box(x + s * (width / 2 - 0.2), y - 0.18, z, 0.13, 0.15, depth, timber)
    if (!posts) continue
    const count = Math.max(2, Math.round(long / 2.6) + 1)
    // Where post j stands. `out` is how far to the outside of it.
    const spot = (j, out = 0) => {
      const d = (j / (count - 1) - 0.5) * (long - 0.4)
      return along === 'x' ? [x + d, z + s * (depth / 2 - 0.08 + out)] : [x + s * (width / 2 - 0.08 + out), z + d]
    }
    for (let j = 0; j < count; j++) {
      const [u, w] = spot(j), tall = y - bed + 0.02 + (j % 2 ? 0 : 0.24)
      m.tube(u, bed, w, 0.085, tall, choose(r, grey), 6, 0.075)
    }
    // One is pegged to the outside of each pair of posts and the other to the inside, so they pass.
    if (brace !== null) for (let j = 1; j < count; j++) for (const way of [-1, 1]) {
      const [a, b] = [spot(j - 1, way * 0.09), spot(j, way * 0.09)], top = y - 0.36
      m.beam([a[0], way > 0 ? top : brace, a[1]], [b[0], way > 0 ? brace : top, b[1]], 0.045, choose(r, grey), 4)
    }
  }
}

// A low bank at [x, s, radius across, radius along], trodden flat and strewn with old reeds. `level` is the water.
export function mudbank(m, r, [x, s, a, b], level) {
  m.rings(x, 0, -s, [[-1.3, a * 1.3, b * 1.3], [level, a * 1.13, b * 1.13], [-0.12, a * 1.03, b * 1.03], [0, a * 0.97, b * 0.97]], 22, ['#77683f', '#8f7c48', '#a39a52'])
  for (let j = 0; j < a * b * 9; j++) {
    const t = r() * TAU, d = Math.sqrt(r()) * 0.93, u = x + Math.sin(t) * a * d, v = s + Math.cos(t) * b * d
    if (r() < 0.62) m.box(u, 0.012 + r() * 0.012, -v, 0.34 + r() * 0.6, 0.012, 0.07 + r() * 0.07, choose(r, ['#c9b366', '#b7a653', '#d8c27a', '#a9a04f']), 0, 0, r() * TAU)
    else for (const k of [-1, 1]) m.blade([u, 0, -v], [u + k * 0.1, 0.12 + r() * 0.2, -v], 0.04, choose(r, greens))
  }
}

// A flat stone at [x, s], with a little lichen.
export function flatStone(m, r, [x, s], level) {
  const turn = r() * 3
  m.rings(x, 0, -s, [[-1, 0.7], [level, 0.86, 0.78], [-0.05, 0.84, 0.76], [0, 0.76, 0.68]], 9, ['#6b7a7a', '#8c9a95', '#b9c2b2'], turn)
  for (let j = 0; j < 3; j++) m.tube(x + (r() - 0.5) * 0.7, 0.002, -s + (r() - 0.5) * 0.6, 0.06 + r() * 0.08, 0.006, '#9aa96a', 6)
}

// A flight of steps, `n` of them, each on by `step` = [dx, dy, dz] from the first at x, y, z. Cord hangs between
// posts, the same as all the way up the tree. Some treads are `newer` than the rest. With a `bed`, it stands on
// stilts that go down to there.
export function stair(m, r, { x, y, z, step: [dx, dy, dz], n, width = 1.7, newer = [], bed = null }) {
  const yaw = Math.atan2(-dz, dx), at = (k, up, side) => [x + k * dx, y + up + k * dy, z + side * width / 2 + k * dz]
  for (let j = 0; j < n; j++) m.box(...at(j, 0, 0), Math.hypot(dx, dz) * 1.08, 0.1, width, newer.includes(j) ? '#e0c285' : choose(r, plank), 0, 0, yaw)
  for (const side of [-1, 1]) {
    m.beam(at(-0.8, -0.16, side), at(n - 0.3, -0.16, side), 0.07, timber, 5)
    for (let j = 0; j < n; j += 4) {
      const end = Math.min(n - 1, j + 4), mid = (j + end) / 2
      m.beam(at(j, bed === null || j % 8 ? -0.2 : bed - y - j * dy, side), at(j, 1.02, side), 0.055, choose(r, grey), 5)
      if (end === j) continue
      m.beam(at(j, 0.96, side), at(mid, 0.84, side), 0.022, '#d8c27a', 4)
      m.beam(at(mid, 0.84, side), at(end, 0.96, side), 0.022, '#d8c27a', 4)
    }
  }
}

// A rush dipped in tallow, held in a split stake. Returns (lit, t, reduce) => {}.
export function rushlight(parent, x, y, z, { tall = 1.25, pool = true } = {}) {
  const g = group(parent, x, y, z), m = new Cut(), fire = new Cut()
  g.name = 'rushlight'
  m.beam([0, 0, 0], [0, tall, 0], 0.045, timber, 6, 0.032)
  m.rings(0, 0, 0, [[0, 0.24], [0.07, 0.2], [0.12, 0.07]], 8, '#8c8a63')
  m.box(0, tall, 0, 0.16, 0.07, 0.09, '#8a6a45')
  m.beam([-0.16, tall - 0.06, 0], [0.13, tall + 0.3, 0], 0.02, '#d9cf9a', 5)
  // A dish to catch what drips.
  m.rings(0.02, tall - 0.24, 0, [[0, 0.07], [0.05, 0.15], [0.07, 0.12]], 9, '#7c93a0')
  m.mesh(g)
  const top = group(g, 0.14, tall + 0.3, 0)
  for (const [d, h, c] of [[0.1, 0.4, flame], [0.06, 0.27, '#fff1b8']]) for (const a of [[1, 0, 0], [0, 0, 1]])
    fire.blade([0, -0.05, 0], [0, h, 0], d, c, [0, 0, 0], a)
  fire.mesh(top, 0, 0, 0, 'light', false)
  glow(top, 0, 0.12, 0.08, 2.3)
  const ground = group(g)
  if (pool) lightPool(ground, 4.6, 3.8, true)
  return (lit, t, reduce) => {
    top.visible = ground.visible = lit
    if (!lit || reduce) return
    const flutter = Math.sin(t * 11 + x * 3) * 0.06 + Math.sin(t * 23 + z) * 0.04
    top.scale.set(1 - flutter, 1 + flutter * 1.6, 1)
    top.rotation.z = flutter * 0.8
  }
}

// Fold for fold, a letter that somebody sent down the stream.
export function paperBoat(m, x, y, z, size, turn, tone = pulp) {
  const sin = Math.sin(turn), cos = Math.cos(turn)
  const at = (u, v, w) => [x + size * (u * cos + w * sin), y + size * v, z + size * (w * cos - u * sin)]
  for (const s of [-1, 1]) {
    m.triangle(at(-0.8, 0.44, 0), at(0, 0, s * 0.05), at(0, 0.4, s * 0.36), tone)
    m.triangle(at(0.8, 0.44, 0), at(0, 0.4, s * 0.36), at(0, 0, s * 0.05), s > 0 ? '#e6d5ab' : tone)
    m.triangle(at(-0.36, 0.38, 0), at(0.36, 0.38, 0), at(0, 0.92, s * 0.02), s > 0 ? '#fffaea' : '#e6d5ab')
  }
}

// Sheets pegged out along a rail, moving in what wind there is. Returns (t, reduce) => {}.
export function dryingRack(parent, r, x, z, n, turn = 0) {
  const g = group(parent, x, 0, z), m = new Cut(), wide = n * 0.72
  g.rotation.y = turn
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) m.beam([s * wide / 2, 0, k * 0.4], [s * wide / 2, 1.9, 0], 0.05, timber, 5)
  }
  m.beam([-wide / 2 - 0.2, 1.86, 0], [wide / 2 + 0.2, 1.86, 0], 0.045, '#8a6a45', 6)
  m.mesh(g)
  const sheets = Array.from({ length: n }, (_, j) => {
    const leaf = new Cut(), h = 0.92 + r() * 0.2, tone = choose(r, [pulp, '#fff6df', '#efe0b8'])
    leaf.quad([-0.29, 0, 0], [0.29, 0, 0], [0.27, -h / 2, 0.05], [-0.28, -h / 2, 0.05], tone)
    leaf.quad([-0.28, -h / 2, 0.05], [0.27, -h / 2, 0.05], [0.29, -h, 0], [-0.3, -h + 0.03, 0], '#f3e5c0')
    for (const k of [-1, 1]) leaf.box(k * 0.2, 0.01, 0.02, 0.05, 0.14, 0.07, husk)
    return leaf.mesh(g, (j - (n - 1) / 2) * 0.72, 1.84, 0)
  })
  return (t, reduce) => sheets.forEach((leaf, j) => { leaf.rotation.x = reduce ? 0.05 : 0.07 + 0.11 * Math.sin(t * 1.5 + j * 0.8 + x) })
}

// Somebody has to make it. A house on legs, thatched with what it's for.
export function reedHut(parent, r, x, y, z, { turn = 0, size = 1, lit = true } = {}) {
  const g = group(parent, x, y, z), m = new Cut(), wide = 2.1, deep = 1.7, tall = 2
  g.rotation.y = turn
  g.scale.setScalar(size)
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.tube(a * (wide - 0.1), -1.8, b * (deep - 0.1), 0.13, tall + 1.8, timber, 7)
  // Walls of bundled reeds, bound twice.
  for (let j = 0; j < 17; j++) {
    const u = (j / 16 - 0.5) * 2 * wide
    if (Math.abs(u + 0.5) > 0.56) m.tube(u, 0, deep, 0.135, tall, choose(r, gilt), 6, 0.12)
    m.tube(u, 0, -deep, 0.135, tall, choose(r, gilt), 6, 0.12)
  }
  for (let j = 0; j < 13; j++) for (const s of [-1, 1]) m.tube(s * wide, 0, (j / 12 - 0.5) * 2 * deep, 0.135, tall, choose(r, gilt), 6, 0.12)
  for (const h of [0.55, 1.5]) {
    m.box(0.9, h, deep + 0.12, 2.3, 0.07, 0.06, '#8a6a45')
    for (const s of [-1, 1]) m.box(s * (wide + 0.12), h, 0, 0.06, 0.07, deep * 2 + 0.2, '#8a6a45')
  }
  m.box(-0.5, 0.95, deep - 0.06, 1.1, 1.9, 0.08, '#4a4338')
  m.box(-0.5, 1.94, deep + 0.05, 1.32, 0.13, 0.2, '#8a6a45')
  m.box(1.1, 1.06, deep + 0.11, 0.84, 0.72, 0.07, '#8a6a45')
  // Thatch, in courses from the eaves up.
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) for (let j = 0; j < 15; j++) {
    const u = (j / 14 - 0.5) * 2 * (wide + 0.5) + (r() - 0.5) * 0.1, f = k / 5, top = [u, tall - 0.2 + (f + 0.36) * 1.9, s * (deep + 0.6) * (1 - f - 0.26)]
    m.blade(top, [u + (r() - 0.5) * 0.12, tall - 0.34 + f * 1.9, s * (deep + 0.66) * (1 - f + 0.03)], 0.27, choose(r, gilt), [0, 0.07, s * 0.07], [0, 0.8, s * 0.6])
  }
  m.beam([-wide - 0.62, tall + 1.86, 0], [wide + 0.62, tall + 1.86, 0], 0.17, '#b58845', 7)
  for (let j = -4; j <= 4; j++) m.box(j * 0.58, tall + 1.8, 0, 0.07, 0.33, 0.44, '#7c5f3d')
  m.mesh(g)
  const pane = new Cut()
  for (const a of [-1, 1]) for (const b of [-1, 1]) pane.box(1.1 + a * 0.17, 1.06 + b * 0.14, deep + 0.16, 0.29, 0.24, 0.02, lit ? '#ffd27a' : '#55645f')
  pane.mesh(g, 0, 0, 0, lit ? 'light' : undefined, false)
  if (lit) glow(g, 1.1, 1.06, deep + 0.3, 2)
  return g
}

// Reeds in, paper out. Returns (t, reduce) => {} to stir it.
export function pulpVat(parent, x, z, radius) {
  const g = group(parent, x, 0, z), m = new Cut(), R = radius - 0.28
  m.rings(0, 0, 0, [[0, R * 0.93], [0.72, R], [0.78, R + 0.06], [0.78, R - 0.1]], 16, ['#a7843f', '#8a6a45', '#6f5a48'])
  for (let j = 0; j < 16; j++) { const a = j * TAU / 16; m.beam([R * 0.94 * Math.sin(a), 0, R * 0.94 * Math.cos(a)], [R * Math.sin(a), 0.74, R * Math.cos(a)], 0.05, j % 2 ? '#b58845' : '#c2964f', 4) }
  for (const h of [0.2, 0.58]) m.rings(0, h, 0, [[0, R + 0.01], [0.07, R + 0.03]], 16, '#7c93a0')
  m.mesh(g)
  const milk = new Cut()
  milk.rings(0, 0.785, 0, [[0, R - 0.1], [0.012, R - 0.11]], 16, '#f3ebd3')
  for (let j = 0; j < 9; j++) { const a = j * 1.7, d = 0.15 + (j * 0.37 % 0.6) * R; milk.box(d * Math.sin(a), 0.803, d * Math.cos(a), 0.3, 0.008, 0.06, j % 2 ? '#fffdf0' : '#dfe0c4', 0, 0, a) }
  const swirl = milk.mesh(g, 0, 0, 0, undefined, false), pole = new Cut()
  pole.beam([0, 0.3, 0.42], [0.12, 1.9, 0.1], 0.04, '#8a6a45', 5)
  pole.box(0, 0.5, 0.42, 0.34, 0.24, 0.05, '#8a6a45')
  const paddle = pole.mesh(g)
  shadow(g, 0, 0, radius * 2.9)
  return (t, reduce) => { paddle.rotation.y = swirl.rotation.y = reduce ? 0.6 : t * 0.35 }
}

// A hammer on a pivot, tipped up by a spout until it falls. Returns (t, reduce) => {}.
export function tripHammer(parent, x, z, turn) {
  const g = group(parent, x, 0, z), m = new Cut(), arm = group(g, 0, 0.72, 0), a = new Cut()
  g.rotation.y = turn
  for (const s of [-1, 1]) m.beam([0, 0, s * 0.3], [0, 0.95, s * 0.16], 0.065, timber, 5)
  m.rings(0.95, 0, 0, [[0, 0.3], [0.2, 0.36], [0.24, 0.24]], 9, '#7c8b8c')
  m.mesh(g)
  a.beam([-0.95, 0.02, 0], [1, 0, 0], 0.06, '#8a6a45', 6)
  a.tube(0.95, -0.46, 0, 0.14, 0.66, '#6f5a48', 7)
  a.rings(-0.98, 0, 0, [[-0.1, 0.16, 0.14], [0.1, 0.24, 0.2], [0.12, 0.18, 0.15]], 7, '#b58845')
  a.mesh(arm)
  return (t, reduce) => {
    const u = reduce ? 0 : t * 0.42 % 1
    arm.rotation.z = u < 0.86 ? 0.42 * (u / 0.86) ** 2 : 0.42 * (1 - ((u - 0.86) / 0.14) ** 2)
  }
}

export function reedBales(m, r, x, z, n = 5) {
  for (let j = 0; j < n; j++) {
    const row = j < 3 ? 0 : 1, u = x + (row ? j - 3.5 : j - 1) * 0.66, y = 0.3 + row * 0.52
    for (let k = 0; k < 11; k++) {
      const a = k * TAU / 11, d = k ? 0.2 : 0
      m.beam([u + d * Math.sin(a), y + d * Math.cos(a), z - 0.82 - r() * 0.12], [u + d * Math.sin(a), y + d * Math.cos(a), z + 0.82 + r() * 0.12], 0.075, choose(r, gilt), 5)
    }
    for (const s of [-1, 1]) m.beam([u, y, z + s * 0.44], [u, y, z + s * 0.5], 0.3, '#7c5f3d', 9)
  }
}
