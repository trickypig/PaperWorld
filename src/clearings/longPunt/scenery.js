import { DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, TAU, choose, clamp, group, random, shadow } from '../../paper.js'
import { willowTree } from '../../passages/willowLane/scenery.js'
import { skies } from '../../skies.js'
import { wayOut } from '../../wayOut.js'
import { onTheInk } from '../heronry/birds.js'
import { boardwalk, dryingRack, reedHut, rushlight } from '../reeds/craft.js'
import { bulrush, deadTree, gilt, glints, greens, grey, lily, plank, pulp, reeds, shade, timber, water } from '../reeds/plants.js'
import { bars, edge, entrances, half, kettle, long, mid, notice, planks, punts, shut, stages, watching, wide, windlass } from './layout.js'
import { pose } from './ride.js'

const level = -0.35, bed = -1.6, length = 24
const smooth = t => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1))
const bark = ['#8c989a', '#77868b', '#9fa8a2', '#6b7a7f'], wood = ['#7c5f3d', '#8a6a45', '#6f5a48'], rag = ['#fff6df', pulp, '#ffd27a']
const inked = ['#4d4f6b', '#3d4468', '#5f6a6d', '#34365a']
const flat = (opacity = 1, fog = false) => new MeshBasicMaterial({ vertexColors: true, fog, side: DoubleSide, transparent: opacity < 1, opacity, depthWrite: opacity === 1 })

// How much of the water at x, s is ink, from 0 to 1. It comes in threads, along the way the water goes.
const stain = (x, s) => clamp((x - mid(s) - edge(s) + 0.55 * Math.sin(s * 0.33) + 0.35 * Math.sin(s * 0.83 + x * 0.6)) / 1.1, 0, 1)
const boards = (x, s, room) => Object.values(stages).some(([u, v, w, d]) => Math.abs(x - u) < w + room && Math.abs(s - v) < d + room)
  || s < 0 && Math.abs(x) < 1.3 + room || s > 352 && Math.abs(x - shut.x) < 1.3 + room

// One length of the channel, with everything that grows in it.
function reach(parent, r, from) {
  const g = group(parent), to = from + length, m = new Cut(), flowers = new Cut()
  g.name = 'reach'
  water(g, r, {
    x: [-42, 44], z: [-to, -from], y: level, cell: 1.9, ink: (x, z) => stain(x, -z),
    depth: (x, z) => clamp(0.85 - Math.abs(x - mid(-z)) / wide(-z) * 0.55 + 0.12 * Math.sin(z * 0.23 + x * 0.4), 0, 1),
  })
  for (let j = 0; j < 330; j++) {
    const side = r() < 0.5 ? -1 : 1, out = 26 * r() ** 1.5, s = from + r() * length, x = mid(s) + side * (wide(s) + out)
    if (boards(x, s, 0.6)) continue
    const dark = stain(x, s) > 0.5, high = 0.9 + Math.min(1.7, out * 0.22) + r() * 0.7
    if (dark && r() < 0.45) continue
    if (!dark && r() < 0.16) bulrush(m, r, x, level - 0.1, -s, high * 0.9)
    else reeds(m, r, x, level - 0.1, -s, dark ? high * 0.8 : high, out > 12 ? 4 : 5, dark ? inked : r() < 0.32 ? gilt : r() < 0.3 ? shade : greens, dark ? null : undefined)
  }
  for (let j = 0; j < 26; j++) {
    const s = from + r() * length, side = r() < 0.66 ? -1 : 1, x = mid(s) + side * (wide(s) - 0.4 - r() * 2.2)
    if (stain(x, s) > 0.1 || boards(x, s, 0.7) || Math.abs(x - mid(s)) < 4.3) continue
    lily(flowers, x, level + 0.01, -s, 0.28 + r() * 0.4, r() * TAU, r() < 0.3 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
  }
  // Willows on the clean side. On the other side there are only the ones that died.
  const trees = new Cut()
  for (let j = 0; j < 2; j++) {
    const s = from + 4 + j * 12 + r() * 5, x = mid(s) - wide(s) - 3 - r() * 4
    if (!boards(x, s, 3)) willowTree(trees, x, -s, r, 0.85 + r() * 0.4)
  }
  const s = from + 9 + r() * 8, x = mid(s) + wide(s) + 4 + r() * 5
  if (from < 40) willowTree(trees, x, -s, r, 1)
  else deadTree(g, r, x, level - 0.3, -s, 7 + r() * 5)
  trees.mesh(g)
  m.mesh(g, 0, 0, 0, undefined, false)
  if (flowers.pos.length) flowers.mesh(g, 0, 0, 0, undefined, false)
  glints(g, r, 70, r => { const s = from + r() * length, x = mid(s) + (r() - 0.5) * 2 * wide(s); return stain(x, s) > 0.2 ? null : [x, -s] }, level)
  return { g, from, to }
}

// Strips of rag, so that anybody can see it coming. Withy ties them on.
function rags(m, r, x, y, z, n, across) {
  for (let j = 0; j < n; j++) {
    const u = x + (n > 1 ? (j / (n - 1) - 0.5) * across : 0), drop = 0.34 + r() * 0.24
    m.blade([u, y, z + 0.2], [u + (r() - 0.5) * 0.2, y - drop, z + 0.3], 0.07, rag[j % 3], [0.03, 0, 0.05])
    m.box(u, y + 0.03, z + 0.14, 0.13, 0.12, 0.2, rag[j % 3])
  }
}

const spans = ({ s, from = -99, to = 99 }) => [Math.max(from, -wide(s) - 1.6), Math.min(to, wide(s) + 1.6)]

// A limb across the water at the height of somebody's chest, with its leaves trailing.
function bough(m, r, o) {
  const [a, b] = spans(o), c = mid(o.s), z = -o.s, root = o.from === undefined ? -1 : 1, [foot, tip] = root < 0 ? [a, b] : [b, a]
  const n = 7, dead = stain(c + foot, o.s) > 0.5, at = k => [c + foot + (tip - foot) * k, 1.52 + 0.12 * Math.sin(k * 7 + o.s) + (k < 0.15 ? (0.15 - k) * 5 : 0), z + 0.12 * Math.sin(k * 9)]
  for (let j = 0; j < n; j++) m.beam(at(j / n), at((j + 1) / n), 0.25 - 0.15 * j / n, choose(r, dead ? bark : wood), 7, 0.25 - 0.15 * (j + 1) / n)
  const base = at(0)
  m.rings(base[0] - root * 0, level - 0.6, z, [[0, 0.95], [1, 0.6], [2.6, 0.45, 0.45, 0.1], [4.4, 0.28, 0.28, -root * 0.4]], 9, dead ? bark : wood)
  const count = Math.round(Math.abs(tip - foot) * 2.6)
  for (let j = 0; j < count; j++) {
    const [x, y] = at(0.08 + 0.92 * j / count), hang = 0.3 + r() * 0.42
    for (const k of [-1, 1]) m.blade([x, y, z + k * 0.1], [x + (r() - 0.5) * 0.3, y - hang, z + k * (0.2 + r() * 0.16)], 0.085, choose(r, dead ? inked : ['#99b543', '#acc747', '#668b37', '#518345']), [0, 0.05, k * 0.1])
    if (!dead) m.blade([x, y + 0.05, z], [x + (r() - 0.5) * 0.7, y + 0.35 + r() * 0.35, z + (r() - 0.5) * 0.4], 0.1, choose(r, ['#acc747', '#99b543']))
  }
  const reachOut = [Math.max(a, -3.6), Math.min(b, 3.6)]
  rags(m, r, c + (reachOut[0] + reachOut[1]) / 2, 1.42, z, 5, (reachOut[1] - reachOut[0]) * 0.9)
}

// One that came down across the channel. Punts go under it, just.
function trunk(m, r, o) {
  const [a, b] = spans(o), c = mid(o.s), z = -o.s, side = Math.sin(o.s) > 0 ? 1 : -1, [foot, tip] = side < 0 ? [a, b] : [b, a]
  const at = k => [c + foot + (tip - foot) * k, 0.3, z]
  for (let j = 0; j < 6; j++) m.beam(at(j / 6), at((j + 1) / 6), 0.25 - 0.012 * j, choose(r, bark), 9, 0.25 - 0.012 * (j + 1))
  // Its roots, all pulled up at once.
  const [x] = at(0)
  for (let j = 0; j < 13; j++) { const t = j * TAU / 13, d = 1 + r() * 0.8; m.beam([x, 0.3, z], [x + side * (0.3 + r() * 0.5), 0.3 + Math.cos(t) * d, z + Math.sin(t) * d], 0.11, choose(r, wood), 5, 0.02) }
  for (let j = 0; j < 7; j++) {
    const k = 0.16 + j * 0.13, [u] = at(k)
    if (Math.abs(u - c) < 2.2) continue
    const up = 0.9 + r() * 0.9
    m.beam([u, 0.4, z], [u - side * 0.5, 0.4 + up, z + (r() - 0.5) * 0.9], 0.07, choose(r, bark), 5, 0.02)
  }
  // A band of pale paint along the top, where it has to be jumped.
  for (let u = -3.2; u < 3.3; u += 0.8) m.box(c + u, 0.52, z + 0.06, 0.44, 0.07, 0.24, rag[0], 0, 0.3)
  rags(m, r, c, 0.34, z, 6, 6.2)
}

// A briar that has filled half the channel up. It goes a long way down.
function briar(m, r, o) {
  const [a, b] = spans(o), c = mid(o.s), n = Math.round((b - a) * 7)
  for (let j = 0; j < n; j++) {
    const x = c + a + 0.2 + r() * (b - a - 0.4), z = -o.s + (r() - 0.5) * 2, w = 0.6 + r() * 0.9, h = 0.9 + r() * 1.5, d = (r() - 0.5) * 1.3, tone = choose(r, ['#5a4a5e', '#6b5a63', '#4b4456', '#7a6a5c'])
    const p = k => [clamp(x + (k - 0.5) * 2 * w, c + a, c + b), level - 0.1 + h * Math.sin(k * Math.PI), z + d * k]
    for (let k = 0; k < 5; k++) {
      m.beam(p(k / 5), p((k + 1) / 5), 0.055, tone, 5, 0.05)
      const [u, y, v] = p((k + 0.5) / 5)
      m.blade([u, y, v], [u + (r() - 0.5) * 0.3, y + 0.2, v + 0.12], 0.035, '#d9cf9a')
      if (r() < 0.6) m.blade([u, y, v], [u + (r() - 0.5) * 0.5, y + 0.1 + r() * 0.2, v + 0.2], 0.1, choose(r, ['#5b7a50', '#4d7052', '#8e9a45', '#5f6a6d']))
    }
  }
  const inner = o.from > -2 ? a : b
  rags(m, r, c + inner + (o.from > -2 ? 1.5 : -1.5), 1.5, -o.s + 0.9, 4, 2.4)
}
const cuts = { bough, trunk, briar }

// Flat-bottomed and square at both ends. Everything stands on `y` 0. Returns the group and its parts.
function punt(parent, r, n) {
  const g = group(parent), m = new Cut(), paint = ['#8a5b34', '#4f7f8c', '#6f8a4a', '#8d6f9a'][n], w = half + 0.16, l = long + 0.1
  g.name = 'punt'
  for (let j = 0; j < 17; j++) m.box(0, -0.05, -l + 0.28 + j * (l * 2 - 0.56) / 16, half * 2 + 0.06, 0.09, (l * 2 - 0.56) / 16 - 0.03, choose(r, plank))
  for (const s of [-1, 1]) {
    const p = (z, y, out = 0) => [s * (w + out), y, z]
    m.quad(p(-l, 0.16, 0.05), p(l, 0.16, 0.05), p(l * 0.82, -0.5, -0.14), p(-l * 0.82, -0.5, -0.14), paint)
    m.box(s * (w + 0.02), 0.15, 0, 0.13, 0.09, l * 2 + 0.06, '#e3c27a')
    for (const k of [-2.1, 0, 2.1]) m.box(s * (w - 0.06), 0.05, k, 0.08, 0.16, 0.12, timber)
    // The square ends, which slope up out of the water.
    m.quad([-w - 0.05, 0.16, s * l], [w + 0.05, 0.16, s * l], [w - 0.14, -0.5, s * l * 0.82], [-w + 0.14, -0.5, s * l * 0.82], paint)
    m.box(0, 0.13, s * (l - 0.05), w * 2 + 0.2, 0.11, 0.24, '#e3c27a')
    m.tube(s * (w - 0.24), 0.14, -l + 0.2, 0.06, 0.24, timber, 7)
  }
  // Her number, on the stern.
  for (let j = 0; j <= n; j++) m.box((j - n / 2) * 0.2, -0.06, l * 0.965, 0.07, 0.22, 0.04, pulp, 0, 0.35)
  // The pole, in its two forks, where nobody needs it.
  m.beam([w + 0.05, 0.29, l - 0.3], [w + 0.05, 0.31, -l + 0.5], 0.04, '#c2964f', 6)
  m.mesh(g)
  const pool = new Cut()
  for (const [size, y, tone] of [[1, 0, '#34365a'], [0.86, 0.002, '#2b2a4a'], [0.5, 0.004, '#231f3a']]) for (let j = 0; j < 30; j++) {
    const p = k => { const a = k % 30 * TAU / 30, d = size * (1 + 0.07 * Math.sin(a * 3 + n) + 0.06 * Math.sin(a * 7 + size * 9)); return [Math.sin(a) * d, y, Math.cos(a) * d] }
    pool.triangle([0, y, 0], p(j), p(j + 1), tone)
  }
  const leak = pool.mesh(g, 0, 0.015, 0, undefined, false)
  const wake = new Cut()
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) wake.box(s * (w + 0.28 + j * 0.2), level + 0.02, -l + 0.9 + j * 1.15, 0.05, 0.01, 0.95, '#d3ead6', 0, 0, s * 0.18)
  const trail = wake.mesh(g, 0, 0, 0, 'light', false)
  return { g, leak, trail, stains: [], sunk: 0 }
}

function blotch(parent, r, size) {
  const m = new Cut(), n = 13, d = Array.from({ length: n }, () => 0.62 + r() * 0.5)
  for (let j = 0; j < n; j++) {
    const p = k => { const a = k % n * TAU / n; return [Math.sin(a) * d[k % n] * size * 0.62, 0, Math.cos(a) * d[k % n] * size * 0.62] }
    m.triangle([0, 0, 0], p(j), p(j + 1), j % 4 ? '#231f3a' : '#34365a')
  }
  for (let j = 0; j < 4; j++) { const a = r() * TAU, k = size * (0.8 + r() * 0.3); m.tube(Math.sin(a) * k, -0.004, Math.cos(a) * k, 0.03 + r() * 0.05, 0.008, '#231f3a', 6) }
  return m.mesh(parent, 0, 0, 0, undefined, false)
}

// Whoever is aboard, lying on the water with their feet against the side. It's cut in strips, and each goes its
// own way a little. Returns (shown, x, s, yaw, height, t, reduce) => {}.
function likeness(parent, side) {
  const g = group(parent), paint = flat(0.99, true), strips = []
  g.name = side < 0 ? 'likeness' : 'missing'
  paint.transparent = true
  paint.depthWrite = false
  const shape = [[0, 0.16], [0.22, 0.2], [0.42, 0.44], [0.8, 0.4], [1.12, 0.3], [1.24, 0.5], [1.58, 0.56], [1.86, 0.36], [2.5, 0.02]]
  const tone = ['#3f5f6b', '#4a5563', '#56505f', '#4f4858', '#a84652', '#b8404c', '#b8404c', '#a84652']
  for (let j = 0; j < 8; j++) {
    const [a, p] = shape[j], [b, q] = shape[j + 1], m = new Cut()
    m.quad([side * a, 0, -p], [side * b, 0, -q], [side * b, 0, q], [side * a, 0, p], tone[j])
    if (j === 5) for (const k of [-1, 1]) m.quad([side * 1.36, 0.004, k * 0.16 - 0.05], [side * 1.56, 0.004, k * 0.16 - 0.05], [side * 1.56, 0.004, k * 0.16 + 0.05], [side * 1.36, 0.004, k * 0.16 + 0.05], '#fff19c')
    strips.push(m.mesh(g, 0, 0, 0, paint, false))
  }
  return (shown, x, s, yaw, height, t, reduce) => {
    paint.opacity = 0.62 * shown
    g.visible = shown > 0.02
    g.position.set(x + side * height * 0.8, level + 0.03, -s)
    g.rotation.y = -yaw
    strips.forEach((strip, j) => { strip.position.z = reduce ? 0 : 0.05 * Math.sin(t * 2.3 + j * 0.9) * (0.4 + j * 0.12) })
  }
}

// The stages, and what's on them. Returns (t, reduce, lit) => {}.
function landings(parent, r) {
  const m = new Cut()
  for (const [x, s, w, d] of Object.values(stages)) boardwalk(m, r, { x, z: -s, width: w * 2, depth: d * 2, y: 0, bed, along: 'z', brace: level + 0.1 })
  for (const [x, s, w, d] of Object.values(planks)) for (let j = 0; j < 4; j++) m.box(x + (j - 1.5) * w / 2, 0.03, -s, w / 2 - 0.04, 0.08, d * 2 + 0.2, choose(r, ['#e0c285', ...plank]))
  // North to the herons, and south to the Blotting Beds.
  boardwalk(m, r, { x: 0, z: 8.4, width: 2.5, depth: 15, y: -0.005, bed, along: 'z' })
  boardwalk(m, r, { x: shut.x, z: -366, width: 2.3, depth: 24.8, y: -0.005, bed, along: 'z' })
  const across = (k, y, out = 0) => [shut.x + k, y, -353.5 + out]
  for (const k of [-0.95, 0.95]) m.tube(shut.x + k, -0.1, -353.5, 0.085, 1.25, timber, 6)
  for (const h of [0.45, 0.9]) m.beam(across(-1.05, h), across(1.05, h + 0.07), 0.06, '#b58845', 5)
  m.beam(across(-0.95, 0.25, 0.06), across(0.95, 1, 0.06), 0.05, '#c2964f', 5)
  // The notice. It has been painted over more than once.
  for (const k of [-1, 1]) m.beam([notice.x + k * 0.42, -0.1, -notice.s], [notice.x + k * 0.42, 1.72, -notice.s], 0.055, timber, 6)
  m.box(notice.x, 1.3, -notice.s + 0.05, 1.16, 0.82, 0.07, '#8a6a45')
  m.box(notice.x, 1.3, -notice.s + 0.095, 1.04, 0.7, 0.03, pulp)
  m.box(notice.x, 1.52, -notice.s + 0.12, 0.62, 0.11, 0.01, '#3d4468')
  for (const [k, w] of [[0, 0.8], [1, 0.66], [2, 0.74]]) m.box(notice.x - 0.02 * k, 1.34 - k * 0.12, -notice.s + 0.12, w, 0.035, 0.01, '#5f6a86')
  // Posts to tie a punt up to, with what's left of other people's rope.
  for (const s of [5.7, 133.5, 141.2, 341.9]) for (const k of [-1, 1]) {
    const x = k * 1.62
    m.tube(x, bed, -s, 0.11, 2.35, choose(r, grey), 7, 0.1)
    for (const h of [0.42, 0.5]) m.rings(x, h, -s, [[0, 0.13], [0.07, 0.15], [0.09, 0.12]], 8, '#d8c27a')
  }
  // The kettle, on a stove made from half a barrel.
  const { x, s } = kettle
  m.rings(x, 0, -s, [[0, 0.34], [0.5, 0.4], [0.56, 0.42], [0.58, 0.3]], 11, ['#5f6a6d', '#7c8b8c', '#5f6a6d'])
  m.box(x + 0.12, 0.26, -s + 0.37, 0.3, 0.24, 0.06, '#ffb84d')
  m.rings(x, 0.58, -s, [[0, 0.2], [0.1, 0.27], [0.28, 0.24], [0.36, 0.1], [0.4, 0.04]], 11, ['#3f7f86', '#4f97a0', '#3f7f86'])
  m.beam([x + 0.22, 0.72, -s], [x + 0.44, 0.94, -s + 0.05], 0.045, '#4f97a0', 6, 0.03)
  for (let j = 0; j < 6; j++) { const p = k => [x + 0.22 * Math.cos(Math.PI * k / 6), 0.9 + 0.26 * Math.sin(Math.PI * k / 6), -s]; m.beam(p(j), p(j + 1), 0.022, timber, 5) }
  m.box(x + 0.95, 0.24, -s - 0.3, 0.5, 0.06, 0.4, '#8a6a45')
  for (const k of [-1, 1]) { m.box(x + 0.95 + k * 0.19, 0.11, -s - 0.3, 0.05, 0.22, 0.34, timber); m.tube(x + 0.95 + k * 0.12, 0.27, -s - 0.28, 0.065, 0.11, k > 0 ? pulp : '#9fc4bd', 8) }
  // The other half of the barrel has somebody's fish in it.
  m.rings(2.4, 0, -136, [[0, 0.3], [0.44, 0.37], [0.5, 0.38], [0.48, 0.3], [0.4, 0.29]], 11, ['#8a6a45', '#a7843f', '#8a6a45', '#4f9791'])
  m.blade([2.4, 0.42, -136], [2.52, 0.74, -135.9], 0.09, '#a9bcc2')
  m.mesh(parent)
  shadow(parent, x, -s, 1.3)

  const drum = group(parent, windlass.x, 0, -windlass.s), frame = new Cut(), roll = group(drum, 0, 0.82, 0), c = new Cut()
  for (const k of [-1, 1]) for (const e of [-1, 1]) frame.beam([k * 0.62, 0, e * 0.42], [k * 0.62, 1, 0], 0.07, timber, 6)
  frame.beam([0, 0.66, 0.2], [-windlass.x + 1.45, 0.2, windlass.s - 342.2], 0.03, '#d8c27a', 5)
  c.beam([-0.8, 0, 0], [0.86, 0, 0], 0.07, '#8a6a45', 7)
  c.beam([-0.5, 0, 0], [0.5, 0, 0], 0.2, '#a7843f', 10)
  for (let j = 0; j < 9; j++) c.beam([-0.4 + j * 0.1, 0, 0], [-0.33 + j * 0.1, 0, 0], 0.235, j % 2 ? '#d8c27a' : '#c9b366', 10)
  c.beam([0.84, 0, 0], [0.84, 0.44, 0], 0.045, timber, 5)
  c.beam([0.84, 0.44, 0], [1.1, 0.44, 0], 0.04, '#8a6a45', 6)
  frame.mesh(drum)
  c.mesh(roll)
  shadow(drum, 0, 0, 2)
  reedHut(parent, r, -8.2, 0.1, -139, { turn: 0.5, size: 0.95 })
  reedHut(parent, r, 8.6, 0.1, -352, { turn: -0.55 })
  const lamps = [[2.6, 140.6], [-4, 350.4], [1.3, 1.2]].map(([x, s], n) => rushlight(parent, x, 0, -s, { tall: 1.15, pool: !!n }))
  const puffs = [0, 1, 2].map(() => { const p = new Cut(); p.rings(0, 0, 0, [[-0.06, 0.02], [0, 0.09], [0.07, 0.03]], 7, '#ffffff'); return p.mesh(parent, 0, 0, 0, flat(0.5), false) })
  return (t, reduce) => {
    roll.rotation.x = reduce ? 0.4 : 0.05 * Math.sin(t * 0.9)
    for (const lamp of lamps) lamp(true, t, reduce)
    puffs.forEach((p, j) => {
      const k = reduce ? 0.2 + j * 0.3 : (t * 0.35 + j / 3) % 1
      p.position.set(kettle.x + 0.46 + k * 0.12, 1 + k * 0.9, -kettle.s + 0.05)
      p.scale.setScalar((0.6 + k * 1.6) * Math.min(1, (1 - k) * 3))
    })
  }
}

// Past the hurdle, sheets as big as sails are hung across the ink, to soak up what they can.
function beds(parent, r) {
  const g = group(parent), racks = [], tones = ['#34365a', '#3d4468', '#4d5688']
  for (const [x, s, n, size, turn] of [[-15, 371, 4, 4.2, 0.2], [2, 377, 5, 4.6, -0.08], [20, 371, 4, 4.2, -0.3], [-30, 384, 5, 5, 0.3], [36, 386, 5, 5, -0.35], [7, 395, 6, 5.4, 0.05]]) {
    const o = group(g, x, level - 0.84 * size, -s)
    o.scale.setScalar(size)
    const move = dryingRack(o, r, 0, 0, n, turn), m = new Cut()
    racks.push(move)
    // How far up each of them it has got.
    for (let j = 0; j < n; j++) for (let k = 0; k < 4; k++) {
      const u = (j - (n - 1) / 2) * 0.72 + (k - 1.5) * 0.14
      m.blade([u, 0.72, 0.12], [u + 0.02, 1.02 + r() * 0.42, 0.1], 0.085, choose(r, tones))
    }
    m.mesh(o, 0, 0, 0, undefined, false).rotation.y = turn
  }
  return { g, move: (t, reduce) => racks.forEach(move => move(t, reduce)) }
}

// Bands of paper sky, with a low pale sun in front and the far reeds under it. All of it goes along with the knight.
function heavens(parent, r) {
  const g = group(parent), m = new Cut(), wide = 124, far = new Cut()
  m.rings(0, 0, 0, [[-9, wide], [4.6, wide], [8, wide], [14, wide], [24, wide], [44, wide * 0.94], [70, wide * 0.7]], 36, ['#c4d8c2', '#cfdfc6', '#dce6ca', '#e6ebd2', '#d6e6d6', '#c0dcd6'])
  const disc = (x, y, z, size, color) => { for (let j = 0; j < 30; j++) { const p = k => [x + size * Math.cos(k * TAU / 30), y + size * Math.sin(k * TAU / 30), z]; m.triangle([x, y, z], p(j), p(j + 1), color) } }
  disc(-13, 13, -119, 7.2, '#eff1d8')
  disc(-13, 13, -118, 4.8, '#fffbe6')
  for (const [d, high, tone] of [[116, 5.4, '#b6cdbb'], [108, 3.6, '#a9c3b0']]) for (let j = 0; j < 150; j++) {
    const a = (j / 150 - 0.5) * 2.9 + (r() - 0.5) * 0.02, h = high * (0.55 + 0.5 * Math.abs(Math.sin(j * 0.35 + d))) + r() * 0.8
    far.blade([Math.sin(a) * d, -3, -Math.cos(a) * d], [Math.sin(a) * d + r() - 0.5, h, -Math.cos(a) * d], 1.7, tone, [0, 0, 0], [Math.sin(a), 0, -Math.cos(a)])
  }
  m.mesh(g, 0, 0, 0, flat(), false)
  far.mesh(g, 0, 0, 0, flat(), false)
  return g
}

export function puntScenery(parent) {
  const r = random(6203)
  const reaches = []
  for (let s = -24; s < 408; s += length) reaches.push(reach(parent, r, s))
  for (const o of bars) {
    const near = reaches.find(({ to }) => o.s < to), m = new Cut()
    cuts[o.kind](m, r, o)
    m.mesh(near.g).name = o.kind
  }
  const sky = heavens(parent, r), stage = landings(parent, r), far = beds(parent, r)
  const fleet = punts.map((_, n) => punt(parent, r, n))
  const you = likeness(parent, -1), nobody = likeness(parent, 1), him = watching.map(([s, off]) => onTheInk(parent, mid(s) + off, level, -s, 0.62))
  const ways = [entrances.inkChannel].map(o => { const way = { ...o, quiet: true }; wayOut(group(parent, way.x, 0, -way.s), null, way, skies.reeds.blown); return way })
  // Spare punts, tied up in a row where people leave them.
  for (const [x, s, turn] of [[-5.6, 4.2, 0.12], [-9.4, 5, -0.1], [8.8, 344, 0.9]]) {
    const { g, leak, trail } = punt(parent, r, s > 99 ? 2 : 0)
    g.position.set(x, 0, -s)
    g.rotation.y = turn
    leak.visible = trail.visible = false
  }

  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    t += reduce ? 0 : dt
    sky.position.set(x, 0, -s)
    for (const o of reaches) o.g.visible = o.from < s + 84 && o.to > s - 18
    far.g.visible = s > 285
    if (far.g.visible) far.move(t, reduce)
    stage(t, reduce)
    for (const way of ways) if (!reduce) way.drift(t)
    const ride = hero?.punt, part = ride?.part ?? 0, at = ride?.at ?? punts[0].from
    fleet.forEach((o, n) => {
      const now = ride?.decks[n] ?? pose(n, part, at), { here, gone, leak = 0 } = now
      // It goes down by the stern, and then it's only water.
      o.sunk = here && gone ? o.sunk + dt : 0
      o.g.visible = here && o.sunk < 2.2
      const moving = part % 2 === 1 && !gone && !(n === 0 && part > 1)
      o.g.position.set(now.x, (reduce ? 0 : 0.012 * Math.sin(t * 1.7 + n * 2)) - 0.9 * o.sunk ** 1.5, -now.s)
      o.g.rotation.set(-0.16 * Math.min(1, o.sunk), -now.yaw, reduce ? 0 : 0.008 * Math.sin(t * 1.3 + n))
      o.leak.visible = leak > 0
      o.leak.scale.set(1.5 * Math.min(1, leak * 1.6), 1, 3.5 * Math.min(1, leak * 1.25))
      o.trail.visible = moving
      const marks = ride?.decks[n].stains ?? []
      while (o.stains.length < marks.length) {
        const { u, v, size } = marks[o.stains.length]
        const mark = blotch(o.g, r, size)
        mark.position.set(u, 0.012 + 0.0015 * o.stains.length, -v)
        o.stains.push(mark)
      }
    })
    // There's somebody on the left for as long as the water's clear. On the right they fade out with it.
    const deck = hero?.raft
    if (deck && !hero.fall) {
      const { u, v } = deck.place(x, s), h = hero.height ?? 0
      for (const [draw, side] of [[you, -1], [nobody, 1]]) {
        const gap = half - side * u, far = half + 0.2 + gap * 0.32, spot = deck.spot(side * far, v)
        const clean = 1 - clamp((1.6 - side * 0 + 1.4 - edge(s)) / 2, 0, 1) * (side > 0)
        const beside = ride.decks.some(o => o !== deck && o.here && !o.gone && o.holds(spot.x + side * 0.9, spot.s, 0.3))
        draw(beside ? 0 : clean * smooth(1.5 - gap / 2.2), spot.x, spot.s, deck.yaw, h, t, reduce)
      }
    } else for (const draw of [you, nobody]) draw(0, 0, 0, 0, 0, t, reduce)
    him.forEach((show, n) => show(ride?.young.n === n ? ride.young.k : 0))
  }
}
