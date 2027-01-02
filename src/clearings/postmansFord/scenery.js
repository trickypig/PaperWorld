import { Color, DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, TAU, choose, clamp, cream, gold, group, lightPool, random, red, shadow } from '../../paper.js'
import { lanternSnail } from '../../side/snail.js'
import { pike, ring } from '../../side/pikes.js'
import { tree } from '../../village.js'
import { mailbox } from '../post/mailbox.js'
import { boardwalk, flatStone, mudbank, paperBoat, reedHut, rushlight } from '../reeds/craft.js'
import { loneShadow, shadowSheet } from '../reeds/picture.js'
import { bulrush, deadTree, gilt, glints, greens, grey, lily, nest, plank, pulp, reeds, shade, timber, water } from '../reeds/plants.js'
import { bridge } from './bridge.js'
import {
  banks, boards, counter, floor, gate, lanes, office, oldWalk, perch, reedRow, rush, sheet, snail, stones, stump, washing,
} from './layout.js'
import { mend, stage } from './round.js'

const level = -0.55, bed = -1.7, pencil = '#3d4468'
const smooth = t => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1))
const shore = (x, s) => Math.min(...Object.values(banks).map(([u, v, a, b]) => Math.hypot((x - u) / a, (s - v) / b) - 1)) * 2.6
const inBank = (x, s, grow = 0) => Object.values(banks).some(([u, v, a, b]) => Math.hypot((x - u) / (a + grow), (s - v) / (b + grow)) < 1)
const onBoards = (x, s, room) => Object.values(boards).some(([u, v, w, d]) => Math.abs(x - u) < w + room && Math.abs(s - v) < d + room)

// A sound stone is long and pale, like a word. It has been walked on by the post for forty years.
function soundStones(parent, r) {
  const m = new Cut()
  for (const { x, s, dark } of stones) {
    if (dark) continue
    flatStone(m, r, [x, s], level)
    m.rings(x, 0.004, -s, [[-0.3, 0.98, 0.8], [0, 0.93, 0.72], [0.012, 0.86, 0.66]], 11, ['#8c9a95', '#c3cabb', choose(r, ['#cfd5c6', '#d8dccb', '#c6cdbf'])], r() * 0.3 - 0.15)
  }
  m.mesh(parent)
}

// A dark one sits low, with weed on it, and turns over under anybody who stops. Returns (state, t, reduce, hold) => {}.
function darkStone(parent, r, { x, s }, silver) {
  const g = group(parent, x, 0, -s), m = new Cut(), way = r() < 0.5 ? -1 : 1, turn = r() * 3
  g.name = 'darkStone'
  m.rings(0, 0, 0, [[-0.42, 0.5, 0.44], [-0.16, 0.84, 0.74], [-0.03, 0.86, 0.76], [0, 0.74, 0.64]], 8, ['#2f3f43', '#3d4f52', '#4b5f5e'], turn)
  for (let j = 0; j < 7; j++) { const a = r() * TAU, d = r() * 0.6; m.tube(Math.sin(a) * d, 0, Math.cos(a) * d, 0.07 + r() * 0.11, 0.012, choose(r, ['#4d7052', '#35544a', '#5b7a50']), 6) }
  for (let j = 0; j < 9; j++) { const a = r() * TAU; m.blade([Math.sin(a) * 0.8, -0.03, Math.cos(a) * 0.7], [Math.sin(a) * 1.12, -0.5, Math.cos(a) * 1], 0.07, choose(r, ['#35544a', '#4d7052'])) }
  m.mesh(g)
  if (silver) trail(g, r, 0, 0, 0.03)
  return ({ worn, gone }, t, reduce, hold) => {
    const k = worn / hold, age = gone ? mend - gone : 9, back = clamp(gone / 0.55, 0, 1)
    const over = gone ? Math.min(1, age * 4) * (gone < 0.55 ? smooth(back) : 1) : 0
    g.rotation.z = way * (0.13 * k + 2.2 * over) + (k && !reduce ? 0.03 * Math.sin(t * 43) * k : 0)
    g.position.y = -0.07 * k - 0.75 * over
  }
}

// Silver, in short lengths, wandering a little as it goes north.
function trail(parent, r, x, z, y) {
  const m = new Cut()
  for (let j = 0; j < 7; j++) m.box(x + 0.16 * Math.sin(j * 1.3 + x), y, z + 0.72 - j * 0.24, 0.1, 0.012, 0.2, j % 3 ? '#f1fbf4' : '#cfeee6', 0, 0, 0.3 * Math.cos(j * 1.3 + x))
  const mesh = m.mesh(parent, 0, 0, 0, 'light', false)
  mesh.name = 'trail'
  return mesh
}

// What is left of the old post walk. Its stilts are sounder than its boards.
function ruin(parent, r) {
  const m = new Cut(), { from, to, s, y, half } = oldWalk
  for (let x = from, j = 0; x > to; x -= 0.44, j++) {
    if (r() < 0.16 + 0.34 * smooth((3 - x) / 4)) continue
    m.box(x, y - 0.05 - r() * 0.03, -s, 0.4, 0.09, half * 2 + (r() - 0.5) * 0.3, choose(r, [...grey, '#b0a37c', '#a3946d']), (r() - 0.5) * 0.06, (r() - 0.5) * 0.05, (r() - 0.5) * 0.09)
  }
  for (const k of [-1, 1]) {
    const post = (x, h, lean = 0) => [x + lean, h, -s + k * (half - 0.05 + 0.04 * (y - h))]
    m.box((from + to + 1.4) / 2, y - 0.17, -s + k * (half - 0.16), from - to - 1.4, 0.14, 0.12, timber)
    for (let x = from - 0.3, j = 0; x > to; x -= 2.5, j++) {
      const lean = j > 2 ? 0.2 : 0
      m.beam(post(x, bed), post(x, y + (j % 2 ? 0.1 : 0.75), lean), 0.1, choose(r, grey), 6, 0.075)
      if (j < 3) for (const way of [-1, 1]) m.beam(post(x, way > 0 ? y - 0.3 : 0.7), post(x - 2.5, way > 0 ? 0.7 : y - 0.3), 0.045, choose(r, grey), 4)
    }
  }
  // One board has let go at one end.
  m.beam([to + 0.5, y - 0.1, -s + 0.5], [to - 0.5, 0.5, -s + 0.7], 0.12, '#a3946d', 4)
  m.mesh(parent)
}

// The smallest post office in the valley, and the counter outside it. Returns the ledger, which comes and goes.
function postOffice(parent, r) {
  reedHut(parent, r, office.x, 0, -office.s, { size: 1.06 })
  const m = new Cut(), { x, s } = counter, z = -s
  // Pigeonholes against the wall. Somebody has given each of them a label.
  const [u, w] = [office.x + 1.2, -office.s + 2.15]
  m.box(u, 1.02, w, 1.9, 1.5, 0.3, '#8a6a45')
  for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) {
    const at = [u - 0.74 + a * 0.37, 0.5 + b * 0.35, w + 0.16]
    m.box(...at, 0.31, 0.28, 0.02, '#3a2b28')
    if ((a * 3 + b * 5) % 7 > 2) for (let j = 0; j < 2; j++) m.box(at[0] - 0.05 + j * 0.09, at[1] - 0.02, at[2] + 0.02, 0.05, 0.2, 0.05, choose(r, [pulp, cream, '#e9dcb4']), (r() - 0.5) * 0.3)
  }
  // His sign. No letter has ever been lost from here.
  const sign = [office.x - 2.9, -office.s + 2.2]
  m.tube(sign[0], 0, sign[1], 0.09, 2.5, timber, 6)
  m.box(sign[0], 2.05, sign[1] + 0.1, 1.5, 0.86, 0.09, '#c2964f')
  m.box(sign[0], 2.05, sign[1] + 0.155, 1.3, 0.68, 0.02, pulp)
  for (const k of [-1, 1]) m.beam([sign[0] + k * 0.42, 2.25, sign[1] + 0.175], [sign[0], 2.02, sign[1] + 0.175], 0.02, pencil, 4)
  m.box(sign[0], 2.05, sign[1] + 0.17, 0.86, 0.5, 0.006, '#fffaea')
  for (let j = 0; j < 2; j++) m.box(sign[0], 1.86 - j * 0.07, sign[1] + 0.18, 0.6 - j * 0.16, 0.025, 0.006, pencil)
  // The counter, with a bell on it that nobody needs to ring.
  m.box(x, 0.46, z, 1.3, 0.92, 0.62, '#8a6a45')
  m.box(x, 0.95, z, 1.5, 0.09, 0.84, '#c2964f')
  for (let j = -2; j <= 2; j++) m.box(x + j * 0.25, 0.46, z + 0.32, 0.03, 0.84, 0.02, '#6f5a48')
  m.rings(x + 0.56, 1, z - 0.18, [[0, 0.13], [0.07, 0.11], [0.11, 0.04], [0.14, 0.02]], 9, gold)
  m.tube(x - 0.58, 0.99, z - 0.2, 0.07, 0.12, '#2f3f5a', 7)
  // Sacks, for a round that hasn't gone out for a week.
  for (const [a, b, size] of [[14.6, 15.6, 0.5], [15.3, 15, 0.42], [14.9, 14.7, 0.34]]) {
    m.rings(a, 0, -b, [[0, size * 0.8], [size * 0.5, size], [size * 1.2, size * 0.7], [size * 1.5, size * 0.28], [size * 1.75, size * 0.4]], 9, ['#c9b184', '#d8c49a', '#bfa677', '#d8c49a'], r())
    m.box(a, size * 0.62, -b + size * 0.94, size * 0.7, size * 0.5, 0.02, pulp)
  }
  m.mesh(parent)
  shadow(parent, x, z, 2.2, 1.6)
  shadow(parent, 14.9, -15.1, 2.4)
  const book = group(parent, x - 0.04, 1, z + 0.06), leaf = new Cut()
  book.name = 'ledger'
  book.rotation.y = 0.12
  leaf.box(0, 0.012, 0, 0.94, 0.024, 0.58, '#3f5f4a')
  for (const k of [-1, 1]) {
    leaf.quad([0, 0.03, -0.27], [k * 0.44, 0.06, -0.27], [k * 0.44, 0.06, 0.27], [0, 0.03, 0.27], '#fffaea')
    // Ruled, and written on. The right-hand page has seven lines the same.
    for (let j = 0; j < 9; j++) leaf.box(k * 0.22, 0.062, -0.21 + j * 0.05, k > 0 && j < 7 ? 0.32 : 0.2 + r() * 0.12, 0.006, 0.012, pencil, k * 0.07)
  }
  leaf.mesh(book)
  return book
}

// A garden gate with a number on it, at the edge of the water. There's nothing behind it, and no fence to either side.
function address(parent, r) {
  const m = new Cut(), { x, s, half } = gate, z = -s, paint = ['#dfe6d6', '#cfd8c8', '#e6ead9']
  for (const k of [-1, 1]) {
    m.box(x + k * half, 0.58, z, 0.17, 1.4, 0.17, '#8c989a', k * 0.04)
    m.rings(x + k * half - k * 0.05, 1.27, z, [[0, 0.17], [0.07, 0.13], [0.15, 0.02]], 6, '#9fa8a2')
  }
  for (let j = 0; j < 5; j++) {
    const u = x - 0.4 + j * 0.2, h = 0.72 + 0.17 * Math.sin((j + 0.5) * Math.PI / 5)
    m.box(u, h / 2 + 0.1, z, 0.13, h, 0.05, choose(r, paint))
    m.blade([u, h + 0.08, z], [u, h + 0.22, z], 0.065, paint[0], [0, 0, 0], [0, 0, 1])
  }
  for (const h of [0.3, 0.72]) m.box(x, h, z - 0.045, half * 2 - 0.2, 0.09, 0.04, '#b9c2b2')
  // Facing anybody who comes to the door, and from the other side a latch nobody has lifted.
  for (const d of [-1, 1]) {
    m.box(x - half, 0.98, z + d * 0.1, 0.25, 0.2, 0.03, pulp)
    m.box(x - half, 0.98, z + d * 0.12, 0.03, 0.13, 0.012, pencil)
  }
  m.beam([x + half - 0.2, 0.76, z + 0.05], [x + half + 0.05, 0.76, z + 0.05], 0.03, '#2e3540', 5)
  for (const k of [-1, 1]) for (let j = 0; j < 5; j++) { const a = r() * TAU; m.blade([x + k * half + Math.sin(a) * 0.14, 0, z + Math.cos(a) * 0.14], [x + k * half + Math.sin(a) * 0.34, 0.24 + r() * 0.2, z + Math.cos(a) * 0.3], 0.05, choose(r, shade)) }
  // A garden path, for somebody with no use for one.
  for (let j = 0; j < 3; j++) m.tube(x + 0.08 * (j % 2), 0.004, z - 0.62 - j * 0.5, 0.2, 0.016, '#c3cabb', 7)
  m.mesh(parent)
  shadow(parent, x, z, 1.9, 0.9)
}

// Several have been damp.
function dryingPost(parent, r) {
  const m = new Cut(), { x, s, half } = washing, z = -s, sag = k => 1.5 - 0.5 * (1 - k * k) * 0.4
  for (const k of [-1, 1]) m.beam([x + k * (half + 0.04), 0, z], [x + k * (half + 0.12), 1.62, z], 0.055, timber, 6)
  for (let j = 0; j < 10; j++) m.beam([x + half * (j / 5 - 1), sag(j / 5 - 1), z], [x + half * ((j + 1) / 5 - 1), sag((j + 1) / 5 - 1), z], 0.014, '#d8c27a', 4)
  for (let j = 0; j < 6; j++) {
    const k = -0.82 + j * 0.33, u = x + half * k, y = sag(k), wide = 0.36 + r() * 0.07, tall = 0.36 + r() * 0.2, tone = choose(r, ['#fffaea', cream, '#f6edd0'])
    m.box(u, y - tall / 2, z, wide, tall, 0.014, tone, (r() - 0.5) * 0.14, (r() - 0.5) * 0.3)
    for (let n = 0; n < 2; n++) m.box(u, y - 0.1 - n * 0.07, z + 0.045, wide * 0.6, 0.016, 0.004, pencil)
    m.box(u, y + 0.01, z + 0.01, 0.035, 0.1, 0.05, '#b58845')
  }
  m.mesh(parent)
}

function letterNest(parent, r) {
  const m = new Cut(), { x, s } = stump, z = -s
  m.rings(x, 0, z, [[bed, 0.62], [level, 0.46], [0.1, 0.36], [0.62, 0.33], [0.66, 0.2]], 9, ['#6b7a7f', '#77868b', '#8c989a'])
  nest(m, r, x, 1, z, 0.72)
  m.mesh(parent)
  // A red anvil seal. It's the only red thing in the marsh, and it's meant to be.
  const g = group(parent, x, 1.02, z + 0.02), leaf = new Cut()
  g.name = 'sealed'
  g.rotation.set(0.5, 0.2, 0.1)
  leaf.box(0, 0.05, 0, 0.66, 0.04, 0.46, cream)
  for (const k of [-1, 1]) leaf.beam([k * 0.32, 0.075, -0.22], [0, 0.08, 0.05], 0.012, '#df9b41', 4)
  leaf.tube(0, 0.07, 0.05, 0.12, 0.035, red, 9)
  leaf.box(0, 0.11, 0.02, 0.13, 0.016, 0.035, '#7c1a30')
  leaf.box(0, 0.11, 0.07, 0.05, 0.016, 0.06, '#7c1a30')
  leaf.mesh(g)
  return g
}

function marsh(parent, r) {
  const m = new Cut(), lilies = new Cut()
  // Five reeds in a row. At least, four of them are.
  reedRow.forEach(([x, s], n) => {
    if (n === 2) return
    for (let j = 0; j < 3; j++) reeds(m, r, x + (r() - 0.5) * 0.4, -0.05, -s + (r() - 0.5) * 0.4, 2.1 + r() * 0.5, 9, gilt, '#c9a35a')
    bulrush(m, r, x, -0.05, -s, 2.5)
  })
  for (let j = 0; j < 2050; j++) {
    const x = (r() - 0.5) * 68, s = -12 + r() * 38, near = Math.max(0, 1 - Math.hypot(x / 21, (s - 8) / 15))
    if (floor(x, s) || onBoards(x, s, 0.45) || stones.some(o => Math.hypot(x - o.x, s - o.s) < 1.5)) continue
    if (lanes.some(o => Math.abs(x - o.x) < 0.8 && (s - o.from + 1) * (s - o.to - 1) < 0) || Math.hypot(x - perch.x, s - perch.s) < 1 || Math.hypot(x - stump.x, s - stump.s) < 1.1) continue
    if (Math.abs(s - boards.road[1]) < 2.3 && x < -19 || Math.abs(s - boards.bridge[1]) < 2 && x > 19 || Math.abs(s - boards.nest[1]) < 1.6 && x < -5) continue
    if (Math.hypot(x - office.x, (s - office.s) * 1.2) < 3.6) continue
    const bank = shore(x, s)
    // Thick at the edges of the map and along the banks. The ford is open water, and so is what the sheet faces.
    const open = x > -8.6 && x < 8 && s > 4.4 && s < 16.5 || x > -3 && x < 12 && s < -3.6
    if (open ? r() < 0.93 : bank > 0.75 && r() < 0.3 + near * 1.15) continue
    const hides = [1, 2, 3].some(d => floor(x, s + d) || onBoards(x, s + d, 0))
    const height = hides ? 0.42 + r() * 0.3 : s < 0 ? 0.6 + r() * 0.5 : 1.2 + r() * 1.3
    if (r() < 0.2) bulrush(m, r, x, level - 0.1, -s, height * 1.05)
    else reeds(m, r, x, level - 0.1, -s, height, hides ? 4 : 6, r() < 0.3 ? gilt : r() < 0.3 ? shade : greens)
  }
  for (let j = 0; j < 150; j++) {
    const x = (r() - 0.5) * 46, s = -9 + r() * 30
    if (inBank(x, s, 0.7) || onBoards(x, s, 0.5) || stones.some(o => Math.hypot(x - o.x, s - o.s) < 1.5) || lanes.some(o => Math.abs(x - o.x) < 0.9)) continue
    lily(lilies, x, level + 0.01, -s, 0.26 + r() * 0.36, r() * TAU, r() < 0.22 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
  }
  m.mesh(parent)
  return lilies.mesh(parent, 0, 0, 0, undefined, false)
}

// A pike that leaps between two stones, side-on to the line. Its bubbles and a run of light on the water show where.
function leapOver(parent, { x, from, to }) {
  const g = group(parent, x, 0, 0), way = Math.sign(from - to), m = new Cut()
  g.rotation.y = way > 0 ? -Math.PI / 2 : Math.PI / 2
  const model = pike(g), rings = [ring(parent), ring(parent)]
  // Rolled over on its long axis, so that the flat of the blade shows from above.
  model.rotation.order = 'ZYX'
  model.scale.setScalar(1.2)
  for (let s = Math.min(from, to); s < Math.max(from, to); s += 0.42) m.box(0.07 * Math.sin(s * 5), 0, -s, 0.24, 0.006, 0.16, '#f3fbf0')
  const paint = new MeshBasicMaterial({ color: '#f3fbf0', transparent: true, opacity: 0, depthWrite: false })
  const run = m.mesh(parent, x, level + 0.06, 0, paint, false), beads = Array.from({ length: 8 }, (_, j) => {
    const b = new Cut(), d = 0.05 + (j * 7 % 5) * 0.018
    b.rings(0, 0, 0, [[-d, d * 0.4], [0, d], [d, d * 0.4]], 8, j % 2 ? '#f3fbf0' : '#cfe9df')
    return b.mesh(parent, 0, 0, 0, 'light', false)
  })
  let was = null, gone = 9, left = 0
  return (o, dt, t, reduce) => {
    const out = o.out, swatted = o.swatted !== undefined ? t - o.swatted : 9
    model.visible = !!out || swatted < 0.8 && !reduce
    if (out) {
      const next = o.path(t + 0.03) ?? [out.s, out.y - 0.1]
      g.position.z = -out.s
      model.position.set(0, out.y, 0)
      model.rotation.set(0.85, 0, Math.atan2(next[1] - out.y, Math.abs(next[0] - out.s)))
    } else if (model.visible) {
      model.position.y += dt * (4.5 - swatted * 24)
      model.rotation.z += dt * 15
    }
    const up = o.bubbles(t), low = level + 0.05
    beads.forEach((mesh, j) => {
      mesh.visible = up !== null
      if (up === null) return
      const u = reduce ? j / 8 : (t * 1.7 + j / 8) % 1
      mesh.position.set(x + Math.sin(j * 2.4) * 0.4, low + u * 0.5, -up[0] + Math.cos(j * 2.4) * 0.3)
      mesh.scale.setScalar(0.8 + u)
    })
    const warn = up !== null ? reduce ? 0.6 : 0.35 + 0.3 * Math.sin(t * 19) : out ? 0.5 : 0
    paint.opacity += (warn - paint.opacity) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    run.visible = paint.opacity > 0.02
    if (!was !== !out && swatted > 1) [gone, left] = [0, out ? from : to]
    was = out
    gone += dt
    rings.forEach((mesh, k) => {
      const u = clamp(gone / 0.8 - k * 0.22, 0, 1)
      mesh.visible = u > 0 && u < 1 && !reduce
      mesh.position.set(x, low, -left)
      mesh.scale.set(0.3 + u * 1.2, 1, 0.3 + u * 1.2)
    })
  }
}

// It's darker down by the water's edge, under the old walk. And for as long as Mr. Dace is on his round, it's evening.
const dusk = new Color('#dcb98a'), deep = new Color('#55747a'), low = new Color('#ffb46a')
function weather(parent) {
  const scene = parent.parent, lights = scene?.children.filter(o => o.isLight) ?? []
  const kept = lights.map(o => ({ o, power: o.intensity, color: o.color.clone() })), haze = scene?.fog?.color.clone()
  return (evening, gloom) => {
    for (const { o, power, color } of kept) {
      o.intensity = power * (1 - 0.14 * evening) * (1 - 0.56 * gloom)
      o.color.copy(color).lerp(o.isDirectionalLight && o.castShadow ? low : dusk, evening * 0.5)
    }
    if (haze) scene.fog.color.copy(haze).lerp(dusk, evening * 0.55).lerp(deep, gloom * 0.72)
  }
}

export function fordScenery(parent) {
  const r = random(6001)
  water(parent, r, {
    x: [-42, 42], z: [-31, 18], y: level, cell: 1.5,
    depth: (x, z) => Math.min(1, Math.max(0, shore(x, -z) * 0.3) + 0.1 * Math.sin(x * 0.7 + z * 0.4) + 0.5 * smooth((z - 2) / 6)),
  })
  const sky = glints(parent, r, 460, r => { const x = (r() - 0.5) * 62, s = -6 + r() * 32; return inBank(x, s, 0.3) ? null : [x, -s] }, level)
  const land = new Cut()
  for (const at of Object.values(banks)) mudbank(land, r, at, level)
  // The end of the post road, which comes in from the Mile.
  mudbank(land, r, [-27, 13.4, 9.5, 2.3], level)
  land.mesh(parent)
  soundStones(parent, r)
  const walks = new Cut()
  for (const [key, [x, s, w, d]] of Object.entries(boards)) if (key !== 'bridge') boardwalk(walks, r, { x, z: -s, width: w * 2, depth: d * 2, y: 0.012, bed })
  boardwalk(walks, r, { x: -13, z: 1.6, width: 13.2, depth: 2.1, y: 0.01, bed })
  walks.mesh(parent)
  bridge(parent, r, boards.bridge[0] - boards.bridge[2], -boards.bridge[1], { length: 11, depth: boards.bridge[3] * 2 })
  ruin(parent, r)
  const book = postOffice(parent, r), sealed = letterNest(parent, r), lilies = marsh(parent, r)
  address(parent, r)
  dryingPost(parent, r)

  const silver = [stones.find(o => o.x === 0.9 && o.s === 14.2), { x: 0.5, s: 11.2 }, { x: 1.2, s: 17 }]
  const trails = group(parent)
  for (const { x, s } of silver) trail(trails, r, x, -s, 0.03)
  const tips = stones.filter(o => o.dark).map(o => darkStone(parent, r, o, o.x === 1.1))
  const box = group(parent, perch.x, level, -perch.s)
  box.scale.setScalar(0.62)
  mailbox(box, 0, 0, 0, r)
  const crawl = lanternSnail(group(parent, 0, 0, -snail.s - 0.72), [[snail.x - 0.5, 0], [snail.x + 0.5, 0]])
  const card = group(parent, snail.x + 0.2, 0, -snail.s + 0.55), note = new Cut()
  note.quad([-0.2, 0, 0], [0.2, 0, 0], [0.18, 0.34, -0.12], [-0.18, 0.34, -0.12], pulp)
  note.quad([-0.2, 0, 0], [0.2, 0, 0], [0.18, 0.3, 0.16], [-0.18, 0.3, 0.16], '#fffaea')
  note.mesh(card)
  // What the Bittern got, left where it was dropped.
  const post = group(parent, reedRow[2][0] + 0.9, 0, -reedRow[2][1] + 0.5), bill = new Cut()
  bill.quad([-0.3, 0.02, -0.2], [0.3, 0.02, -0.2], [0.3, 0.1, 0.2], [-0.3, 0.05, 0.2], pulp)
  for (let j = 0; j < 4; j++) bill.box(0, 0.06 + j * 0.008, -0.1 + j * 0.08, 0.4 - j * 0.05, 0.008, 0.02, pencil)
  bill.mesh(post)

  const leaps = lanes.map(o => leapOver(parent, o))
  for (const [x, z, h, nests] of [[-27, -22, 9, [[1, 0.6, 1], [-1, 0.8, 0.8]]], [-24, 3, 7, [[1, 0.7, 0.9]]], [-3.5, -24.5, 8, [[-1, 0.66, 0.9]]]]) deadTree(parent, r, x, level, z, h, nests)
  // The first maples of Lantern Wood, on the far side.
  for (const [x, s, size] of [[28.5, 16.8, 1.15], [30.5, 11.5, 1], [26.2, 20.8, 1.05], [33, 15.4, 1.3], [22, 23.4, 0.95], [31, 6.8, 1.1]]) tree(group(parent, 0, -0.5, 0), x, -s, r, size)
  const fleet = [0, 1, 2].map(j => { const b = new Cut(); paperBoat(b, 0, 0, 0, 0.42, j, j % 2 ? pulp : '#e9dcb4'); return b.mesh(parent) })

  const show = shadowSheet(parent, sheet.x, 0, -sheet.s, 'postman'), flame = rushlight(parent, rush.x, 0, -rush.s)
  const shape = new Cut(), ink = new MeshBasicMaterial({ color: '#25343f', transparent: true, opacity: 0, depthWrite: false, side: DoubleSide })
  // The rush throws it out over the open bank, away from everybody else's.
  loneShadow(shape, rush.x + 1, 0.045, -rush.s + 1, 2.9, 0.74)
  const other = shape.mesh(parent, 0, 0, 0, ink, false)
  other.name = 'other'
  // He puts a light at every call from now on.
  const lamps = [[-10.1, 11.4], [-1.2, 11.85], [1.9, -1.1], [10.2, 16.4], [8.9, 5.4]].map(([x, s]) => rushlight(parent, x, 0, -s, { tall: 1, pool: false }))
  lightPool(group(parent, office.x - 0.2, 0, -16.2), 3.6, 2.4, true)

  const air = weather(parent)
  let light, evening, gloom = 0
  return (s, dt, x, reduce, hero, p) => {
    const ford = hero?.ford, t = ford?.time ?? 0, at = stage(p?.flags ?? {}), ease = (from, to, rate) => from === undefined || reduce ? to : from + (to - from) * (1 - Math.exp(-dt * rate))
    const lit = at > 7
    light = light === undefined || reduce ? +lit : Math.min(+lit, light + dt / 1.5)
    show(light)
    flame(lit, t, reduce)
    evening = ease(evening, at > 0 && at < 9 ? 1 : 0, 0.5)
    gloom = ease(gloom, smooth((4.5 - s) / 4.5) * smooth((x + 9) / 5) * (1 - 0.45 * light), 2)
    air(evening, gloom)
    for (const lamp of lamps) lamp(at > 9, t, reduce)
    ink.opacity = 0.62 * (ford?.still ?? 0)
    other.visible = ink.opacity > 0.01
    book.visible = at > 8
    sealed.visible = !p?.flags['60sealed']
    card.visible = at > 4
    post.visible = !!ford?.read
    crawl(t, reduce)
    if (ford) {
      ford.tips.forEach((o, n) => tips[n](o, t, reduce, 1))
      ford.pikes.forEach((o, n) => leaps[n](o, dt, t, reduce))
    }
    if (reduce) return
    sky.position.x = 0.3 * Math.sin(t * 0.35)
    lilies.position.y = 0.012 * Math.sin(t * 1.2)
    fleet.forEach((mesh, j) => {
      const u = (t * 0.018 + j / 3) % 1
      mesh.position.set(-8 + u * 17 + Math.sin(u * 9 + j), level + 0.02, 5.6 + Math.sin(u * 7 + j * 2) * 0.6)
      mesh.rotation.y = 0.4 * Math.sin(t * 0.3 + j)
      mesh.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9))
    })
  }
}
