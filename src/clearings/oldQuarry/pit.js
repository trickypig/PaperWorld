import { Cut, TAU, choose, clamp, glow, gold, group, random, shade } from '../../paper.js'
import { tree } from '../../village.js'
import { bucket, cable, pylon } from '../west/oreCable.js'
import { mill } from '../west/mill.js'
import { oak, wood } from '../west/farm.js'
import { brass, causeway, clay, mauve, parchment, receding, rose, rubble, sheet, slate, star, starlight, sunlit, torn, turquoise } from './stone.js'
import { mesa, parked, station, trails } from './layout.js'

// The open pit north-east of camp, and everything seen from its edge.
export const pit = { x: 17, s: 46, floor: -13, inner: 13 }
const bellHill = { x: 11, s: 50 }
const starPit = { x: 25, s: 47 }
const crane = { x: 25, s: 19 }
const yard = { x: -40, s: 1, y: -14 }

// Terraces ring the pit, stepping up behind it into the mountain and staying low beside camp.
function terraces(parent, r) {
  const m = new Cut(), n = 60, rise = 2.7, tread = 3.6
  const height = a => {
    // `a` runs clockwise from north. South faces camp.
    const north = (Math.cos(a) + 1) / 2
    return -5 + 15 * clamp((north - 0.3) / 0.45, 0, 1)
  }
  const edge = (k, i) => {
    const a = (i % n) * TAU / n
    return pit.inner + k * tread + 1.1 * Math.sin(a * 5 + k * 1.7) + 0.7 * Math.sin(a * 11 + k * 3)
  }
  // The quarry ends behind camp, leaving the valley open to the west and south.
  const limit = i => {
    const u = Math.sin(i * TAU / n) * 1.15, v = Math.cos(i * TAU / n)
    return Math.min(70, u < 0 ? (pit.x + 13) / -u : 70, v < 0 ? (pit.s - 14) / -v : 70)
  }
  const at = (i, d, y) => {
    const a = i * TAU / n, e = Math.min(d, limit(i))
    return [pit.x + Math.sin(a) * e * 1.15, y, -(pit.s + Math.cos(a) * e)]
  }
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) * TAU / n
    m.triangle(at(i, edge(0, i) + 0.1, pit.floor), at(i + 1, edge(0, i + 1) + 0.1, pit.floor), [pit.x, pit.floor, -pit.s], choose(r, ['#b08074', '#a87870']))
    for (let k = 0; k < 9; k++) {
      const low = pit.floor + k * rise, high = low + rise
      const colors = k > 3 ? receding : sunlit
      if (high > height(a) + rise) {
        m.quad(at(i, edge(k, i), low), at(i + 1, edge(k, i + 1), low), at(i + 1, 70, low), at(i, 70, low), choose(r, colors))
        m.quad(at(i, 70, low), at(i + 1, 70, low), at(i + 1, 70, yard.y - 0.5), at(i, 70, yard.y - 0.5), choose(r, colors))
        break
      }
      const d = edge(k, i), e = edge(k, i + 1)
      m.quad(at(i, d, low), at(i + 1, e, low), at(i + 1, e, high - 0.22), at(i, d, high - 0.22), shade(choose(r, colors), 0.85 + r() * 0.15))
      m.quad(at(i, d - 0.12, high - 0.22), at(i + 1, e - 0.12, high - 0.22), at(i + 1, e - 0.12, high), at(i, d - 0.12, high), parchment)
      m.quad(at(i, d - 0.12, high), at(i + 1, e - 0.12, high), at(i + 1, edge(k + 1, i + 1), high), at(i, edge(k + 1, i), high), choose(r, colors))
      // More gold shows the deeper the terrace.
      if (r() < 0.42 - k * 0.07) m.quad(at(i, d - 0.06, low + 1.2), at(i + 1, e - 0.06, low + 1.35), at(i + 1, e - 0.06, low + 1.5), at(i, d - 0.06, low + 1.42), starlight)
    }
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// Bell Hill, the buried ramp and the chute that will clear it.
function workings(parent, r) {
  const m = new Cut(), { x, s } = bellHill
  for (let k = 0; k < 4; k++)
    sheet(m, r, torn(r, { x, s: s + k * 0.7, width: 6 - k * 1.05, depth: 4.6 - k * 0.8, power: 2.5 }, 22, 0.5),
      pit.floor + k * 1.9, pit.floor + (k + 1) * 1.9, sunlit, { foil: 0.12 })
  const top = pit.floor + 7.6, bellS = s + 2.1
  for (const side of [-1, 1]) m.box(x + side * 1.15, top + 1.6, -bellS, 0.28, 3.2, 0.3, wood)
  m.box(x, top + 3.3, -bellS, 3.1, 0.3, 0.42, oak)
  m.rings(x, top + 2.95, -bellS, [[-1.6, 1.02], [-1.3, 0.78], [-0.5, 0.6], [0, 0.26]], 12, [brass, gold, starlight])
  m.tube(x, top + 1.15, -bellS, 0.16, 0.3, slate, 8)
  // Stairs climb its front, out of a heap of fallen stone.
  for (let i = 0; i < 16; i++) m.box(x + 0.4 - i * 0.05, pit.floor + i * 0.47 + 0.24, -(s - 5.4 + i * 0.42), 1.5, 0.48, 0.5, choose(r, [parchment, '#d9bd95']))
  const pile = new Cut()
  for (let i = 0; i < 26; i++) rubble(pile, r, x + 0.4 + (r() - 0.5) * 4, pit.floor + r() * 0.9, -(s - 6 + (r() - 0.5) * 1.8), 0.45 + r() * 0.6)
  // A turquoise chute comes down the eastern terraces.
  for (const side of [-1, 1]) m.beam([33, -5.4, -(s + 2 + side)], [18, pit.floor + 1, -(s - 5 + side)], 0.18, turquoise, 4)
  m.quad([33, -5.6, -(s + 1)], [33, -5.6, -(s + 3)], [18, pit.floor + 0.8, -(s - 4)], [18, pit.floor + 0.8, -(s - 6)], '#527a77')
  for (const t of [0.25, 0.6]) m.beam([33 - 15 * t, pit.floor, -(s + 2 - 7 * t)], [33 - 15 * t, -5.4 - 6.6 * t, -(s + 2 - 7 * t)], 0.2, wood, 5)
  m.mesh(parent)
  // The mouth of the Star Pit glows below.
  const hole = new Cut()
  hole.rings(starPit.x, pit.floor + 0.03, -starPit.s, [[0, 3.8, 3], [0.12, 3.6, 2.8]], 14, parchment)
  hole.rings(starPit.x, pit.floor + 0.16, -starPit.s, [[0, 3.3, 2.5], [0.02, 3.3, 2.5]], 14, '#33243f')
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = 0.5 + (i % 4) * 0.55
    star(hole, starPit.x + Math.sin(a) * d * 1.2, pit.floor + 0.2, -starPit.s + Math.cos(a) * d * 0.85, 0.14 + r() * 0.2, starlight, { turn: a })
  }
  hole.mesh(parent)
  glow(parent, starPit.x, pit.floor + 1.4, -starPit.s, 11)
  return pile.mesh(parent)
}

// The High Crane stands on its own stack of rock beyond the steps. A slab hangs from the jib.
function highCrane(parent, r) {
  const m = new Cut(), { x, s } = crane, base = 3.6, top = 11.5
  for (let k = 0; k < 5; k++)
    sheet(m, r, torn(r, { x: x + 1 + k * 0.3, s: s + k * 0.25, width: 6.2 - k * 0.65, depth: 5.2 - k * 0.55, power: 3 }, 24, 0.6),
      -14 + k * 3.52, -14 + (k + 1) * 3.52, k % 2 ? sunlit : receding, { foil: 0.12 })
  for (const u of [-1, 1]) for (const v of [-1, 1]) m.beam([x + u, base, -s + v], [x + u * 0.45, top, -s + v * 0.45], 0.15, turquoise, 5)
  for (let k = 0; k < 5; k++) {
    const y = base + k * 1.6, w = 1 - k * 0.11
    for (const v of [-1, 1]) m.beam([x - w, y, -s + v * w], [x + w * 0.9, y + 1.6, -s + v * w * 0.9], 0.08, '#8fb8ad', 4)
    for (const u of [-1, 1]) m.beam([x + u * w, y, -s - w], [x + u * w * 0.9, y + 1.6, -s + w * 0.9], 0.08, '#8fb8ad', 4)
  }
  m.box(x, top + 0.1, -s, 1.7, 0.25, 1.7, brass)
  m.mesh(parent)
  const jib = group(parent, x, top, -s), j = new Cut(), reach = 13
  jib.name = 'jib'
  // A triangular truss, balanced by a block of stone.
  for (const v of [-0.4, 0.4]) j.beam([3.6, 0.35, v], [-reach, 0.35, v], 0.1, turquoise, 4)
  j.beam([0, 2.3, 0], [-reach, 0.5, 0], 0.09, turquoise, 4)
  j.beam([0, 2.3, 0], [3.6, 0.5, 0], 0.09, turquoise, 4)
  for (const v of [-0.4, 0.4]) j.beam([0, 0.3, v], [0, 2.3, 0], 0.12, turquoise, 4)
  for (let k = 0; k < 7; k++) j.beam([-k * reach / 7, 0.35, 0.4], [-(k + 1) * reach / 7, 0.4 + 1.8 * (1 - (k + 1) / 7), 0], 0.06, '#8fb8ad', 4)
  j.box(3, -0.2, 0, 1.4, 1.2, 1.3, mauve)
  j.beam([-reach + 1, 0.1, -0.12], [-reach + 1, 0.1, 0.12], 0.36, brass, 12)
  j.mesh(jib)
  jib.rotation.y = -0.5
  const load = group(jib, -reach + 1, 0, 0), l = new Cut()
  l.beam([0, 0, 0], [0, -4.2, 0], 0.045, slate, 4)
  for (const u of [-1, 1]) for (const v of [-1, 1]) l.beam([0, -4.2, 0], [u * 1.4, -5.6, v * 0.8], 0.04, slate, 4)
  l.box(0, -5.9, 0, 3.3, 0.6, 2, rose)
  l.box(0, -5.57, 0, 3.4, 0.08, 2.1, parchment)
  l.mesh(load)
  return load
}

// Cliffs behind camp, parted by the climb to the Broken Ridge.
function cliffs(parent, r) {
  const m = new Cut()
  const left = { x: -19.5, s: 26, width: 12.6, depth: 7.4 }, right = { x: -0.4, s: 24, width: 2.9, depth: 4.4 }
  for (let k = 0; k < 4; k++) {
    const colors = k < 2 ? sunlit : receding
    sheet(m, r, torn(r, { ...left, x: left.x - k * 0.7, s: left.s + k * 1.4, width: left.width - k * 0.9, depth: left.depth - k * 0.9 }, 36, 0.6), k * 2.1 - 0.1, (k + 1) * 2.1, colors, { foil: 0.16 })
    if (!k) sheet(m, r, torn(r, { ...left, width: 13.2, depth: 8 }, 36, 0.8), yard.y - 0.5, -0.1, receding)
    if (k < 3) sheet(m, r, torn(r, { ...right, s: right.s + k * 0.7, width: right.width - k * 0.4, depth: right.depth - k * 0.7 }, 18, 0.4), k * 1.7 - 0.1, (k + 1) * 1.7, colors, { foil: 0.16 })
  }
  // Farther back, broken sheets lead to the snow.
  for (const [x, s, width, depth, low, high] of [[-12, 45, 14, 7, 0, 8], [-26, 50, 14, 9, 4, 13], [-8, 58, 11, 7, 6, 14]])
    for (let k = 0; k < 4; k++) {
      const shrink = 1 - k * 0.14, step = (high - low) / 3
      sheet(m, r, torn(r, { x, s: s + k, width: width * shrink, depth: depth * shrink, power: 3 }, 28, 1), k ? low + (k - 1) * step : yard.y - 0.5, low + k * step, receding, { foil: 0.1 })
    }
  for (const [x, s, w, h] of [[-13, 84, 11, 25], [-1, 88, 9, 19], [-26, 86, 10, 19]]) {
    m.rings(x, 0, -s, [[-10, w * 1.5], [h * 0.6, w * 0.5], [h, 0.1]], 7, ['#8d7f9c', '#f3eeea'], r())
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function valley(parent, r) {
  const m = new Cut()
  m.quad([-110, yard.y, 60], [90, yard.y, 60], [90, yard.y, -70], [-110, yard.y, -70], '#8c953f')
  for (let i = 0; i < 500; i++)
    m.tube(-90 + r() * 150, yard.y + 0.02, 40 - r() * 74, 0.4 + r() * 1.5, 0.03, choose(r, ['#a09f48', '#7e8a3c', '#b4a550', '#748338']), 7)
  // The road, the millrace and the duck pond of Mill Yard.
  m.box(yard.x, yard.y + 0.06, -yard.s - 5, 46, 0.06, 2.6, '#d89d61', 0, 0, 0.62)
  const place = group(parent, yard.x, yard.y, -yard.s), local = new Cut()
  place.rotation.y = 0.62
  local.box(0, 0.08, -9, 50, 0.06, 3.3, '#2498a8')
  for (let i = 0; i < 40; i++) local.box(-24 + r() * 48, 0.13, -9 + (r() - 0.5) * 2.8, 0.6 + r(), 0.02, 0.1, choose(r, ['#93e6d9', '#3cb6c4']))
  local.rings(-1, 0.06, -0.7, [[0, 5, 2.5], [0.06, 5, 2.5]], 22, '#a58a55')
  local.rings(-1, 0.1, -0.7, [[0, 4.6, 2.15], [0.06, 4.6, 2.15]], 22, '#259eae')
  for (let i = -4; i < 5; i++) local.box(6, 0.4, -9 + i * 0.45, 3.4, 0.14, 0.42, i % 2 ? oak : wood)
  for (const side of [-1, 1]) local.box(6 + side * 0.95, 2.4, -9, 2.2, 0.16, 4.6, '#b64428', -side * 0.47)
  local.mesh(place)
  const { work } = mill(place, random(927))
  m.mesh(parent, 0, 0, 0, undefined, false)
  for (let i = 0; i < 44; i++) {
    const x = -74 + r() * 54, s = -30 + r() * 62
    if (Math.hypot(x - yard.x + 3, s - yard.s - 7) < 17 || x > -26) continue
    tree(parent, x, -s, r, 0.8 + r() * 0.5, r() < 0.4).position.y = yard.y - 0.1
  }
  // Pines climb the slope below the crane.
  for (let i = 0; i < 26; i++) tree(parent, 23 + r() * 36, 26 - r() * 34, r, 0.8 + r() * 0.5, i % 4 > 0).position.y = yard.y - 0.1
  return work
}

// The camp's own stack of sheets, growing toward the valley floor.
function terrace(parent, r) {
  const m = new Cut()
  sheet(m, r, torn(r, mesa, 72, 0.35), -1.7, 0, sunlit, { top: '#d3a17f', foil: 0.2 })
  for (let k = 1; k < 7; k++)
    sheet(m, r, torn(r, { ...mesa, width: mesa.width + k * 0.75, depth: mesa.depth + k * 0.6 }, 60, 0.6), -1.7 - k * 2.1, -1.7 - (k - 1) * 2.1, k > 3 ? receding : sunlit, { foil: 0.14 })
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function cableway(parent, r) {
  const m = new Cut(), high = 4.8
  pylon(parent, station.x, 0, -station.s, high, Math.PI / 2 - 0.3)
  pylon(parent, -26, yard.y + 5, 0, 7, Math.PI / 2 - 0.3)
  // A stone foot for the far tower.
  sheet(m, r, torn(r, { x: -26, s: 0, width: 2.6, depth: 2.4, power: 2 }, 12, 0.4), yard.y, yard.y + 5, sunlit)
  // From the pit, over camp's northern corner, and down to the mill's loft.
  const up = cable(m, [[1.5, 8.2, -30], [-13.8, high, -station.s]], 0.7)
  const down = cable(m, [[station.x, high, -station.s], [-26, yard.y + 12, 0], [yard.x + 6, yard.y + 7.4, -yard.s - 9]], 0.7)
  m.mesh(parent)
  const badge = o => { const b = new Cut(); star(b, 0, -1.14, 0.43, 0.19, starlight, { up: true }); b.mesh(o); return o }
  const riding = [0, 1, 2].map(() => badge(bucket(parent, r)))
  badge(bucket(parent, r)).position.set(parked.x, 1.52, -parked.s)
  return t => riding.forEach((o, i) => {
    const u = (t * 0.022 + i / 3) % 1
    o.position.set(...(u < 0.35 ? up(u / 0.35) : down((u - 0.35) / 0.65)))
    o.rotation.set(0, 1, 0.07 * Math.sin(t * 1.3 + i))
  })
}

// Every so often a stone drops onto Boulder Run and rolls away. It only shows what is coming.
const period = 9, rolling = 6.5
function delivery(parent, r) {
  const m = new Cut(), size = 0.85
  m.rings(0, -size, 0, [[0, size * 0.4], [size * 0.5, size * 0.9], [size * 1.1, size], [size * 1.6, size * 0.8], [size * 2, size * 0.3]], 9, [rose, clay, '#a87468', parchment], 0.4)
  const stone = m.mesh(parent), line = trails.boulderRun.slice(1)
  stone.name = 'boulder'
  const lengths = line.slice(1).map(([x, s], i) => Math.hypot(x - line[i][0], s - line[i][1])), total = lengths.reduce((a, b) => a + b)
  return t => {
    const q = (t % period) / rolling
    stone.visible = q < 1
    if (!stone.visible) return
    let d = Math.max(0, q - 0.05) ** 1.35 * total, i = 0
    while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++]
    const u = d / lengths[i], a = line[i], b = line[i + 1]
    stone.position.set(a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u + size + Math.abs(Math.sin(q * 26)) * 0.22 + 10 * Math.max(0, 1 - q / 0.09) ** 2, -(a[1] + (b[1] - a[1]) * u))
    stone.rotation.set(-q * 26, 0.4, 0)
  }
}

export function surroundings(parent, r) {
  terrace(parent, r)
  terraces(parent, r)
  const pile = workings(parent, r)
  cliffs(parent, r)
  const m = new Cut()
  for (const [path, line] of Object.entries(trails)) causeway(m, r, line, path === 'craneSteps' ? { width: 2.8, steps: true } : { deep: path === 'ridgeClimb' ? 5 : 3 })
  // Trestles carry the crane steps across the gap.
  for (const [x, s, y] of trails.craneSteps.slice(1, 3))
    for (const side of [-1, 1]) m.beam([x + side * 0.9, -14, -s + side * 0.5], [x + side * 0.6, y, -s + side * 0.4], 0.14, wood, 5)
  m.mesh(parent)
  const work = valley(parent, r), load = highCrane(parent, r), ride = cableway(parent, r), roll = delivery(parent, r)
  return (t, dt, reduce, mended, resting) => {
    pile.visible = !resting
    ride(t)
    roll(t)
    work(mended, dt, reduce)
    load.rotation.set(0.03 * Math.sin(t * 0.9), 0.12 * Math.sin(t * 0.4), 0.05 * Math.sin(t * 0.7))
  }
}
