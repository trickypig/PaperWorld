import { Cut, TAU, choose, group, random, shade } from '../../paper.js'
import { cliffStone } from '../cliffStone.js'
import { barrier, cart } from '../oldQuarry/camp.js'
import { brass, causeway, clay, mauve, parchment, receding, rose, rubble, sheet, slate, sunlit, torn, turquoise } from '../oldQuarry/stone.js'
import { entrances, path, tub, track } from './layout.js'

const wood = '#673e3e', oak = '#8d5b48', plank = '#b17d5a', iron = '#634c47'
// Dusty rose at the foot of the climb, pale mauve by the hog's back, and the first cold slate on top.
const cold = ['#7c86a0', '#8f97ad', '#6d7690', '#a3a5b5']
const pale = ['#b795a0', '#a98b9c', '#c3a3a6', '#9d8296']
const faces = j => j < 27 ? sunlit : j < 58 ? pale : cold
const paving = j => j < 15 ? '#d19a76' : j < 27 ? '#cf9c82' : j < 40 ? '#c9a08f' : j < 55 ? '#c0a09c' : j < 66 ? '#b6a3a6' : '#a5a5b2'
const middle = s => path.section(s)[1]
const height = s => path.elevation(0, s)

// Stacks of torn card on either side. The left one climbs with the path and the right one falls away.
function ridges(parent, r) {
  const m = new Cut()
  for (const side of [-1, 1]) for (let s = -8; s < path.length + 18; s += 7) {
    const x = side * (side < 0 ? 19 : 25) + (r() - 0.5) * 3
    let high = height(s) + (side < 0 ? -2.5 : -8) + r() * 6
    for (let k = 0; k < 6; k++) {
      const rim = torn(r, { x, s, width: 3.2 + k * 0.85, depth: 4 + k * 0.45 }, 18)
      const low = k === 5 ? -30 : high - 2 - r() * 2
      sheet(m, r, rim, low, high, k < 3 ? faces(s) : receding, { foil: 0.02 })
      high = low
    }
  }
  // Slate shoulders behind the stairs.
  for (let j = -3; j <= 3; j++) {
    const rim = torn(r, { x: j * 8, s: path.length + 17 + Math.abs(j), width: 5.5, depth: 6 }, 16)
    sheet(m, r, rim, -30, 12 + r() * 5 + Math.abs(j) * 1.5, cold)
  }
  m.box(0, -30, -36, 110, 1, 150, '#8c5a6a')
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// Sleepers and rails across the landing. They run straight on through the fence.
function tubTrack(parent) {
  const m = new Cut(), y = height(track.s), end = path.edge(track.s, 1) + 0.7
  for (let x = track.from; x < end; x += 0.75) m.box(x, y + 0.03, -track.s, 0.3, 0.07, 1.5, x > end - 1 ? oak : wood, 0, 0, Math.sin(x * 5) * 0.06)
  for (const k of [-1, 1]) {
    m.beam([track.from - 0.2, y + 0.12, -track.s + k * 0.45], [end - 0.5, y + 0.12, -track.s + k * 0.45], 0.07, iron, 5)
    // Bent over at the lip.
    m.beam([end - 0.5, y + 0.12, -track.s + k * 0.45], [end + 0.25, y - 0.4 - k * 0.12, -track.s + k * 0.6], 0.07, iron, 5)
  }
  m.box(track.from - 0.3, y + 0.35, -track.s, 0.28, 0.7, 1.5, turquoise)
  m.mesh(parent).name = 'track'
}

// The outline of a Shovehog seen from behind: how high it reaches, and how low, `u` metres from its
// middle. A round body, two ears and that snout.
const snout = 1.12, body = 0.84
function above(u) {
  const a = Math.abs(u), ear = 1.34 + 0.72 * (1 - Math.abs(a - 0.56) / 0.21)
  return Math.max(a < body ? 0.86 + 0.68 * Math.sqrt(1 - (a / body) ** 2) : 0, a < snout ? 0.66 : 0, a > 0.35 && a < 0.77 ? ear : 0)
}
const below = u => Math.abs(u) > 0.74 ? 0.26 : 0

// Boards nailed across the end of the track. Whatever went through left them leaning over the drop,
// which also turns the hole to face the camera.
function boards(parent, r) {
  const x = path.edge(track.s, 1) + 0.22, g = group(parent, x, height(track.s), -track.s), m = new Cut()
  const wide = 0.44, half = 4.5, top = 2.55, cell = wide / 8
  g.name = 'hole'
  g.rotation.z = -1.1
  function strip(u, v, low, high, color) {
    m.quad([-0.06, low[0], u], [-0.06, low[1], v], [-0.06, high[1], v], [-0.06, high[0], u], color)
    m.quad([0.03, low[0], u], [0.03, low[1], v], [0.03, high[1], v], [0.03, high[0], u], wood)
  }
  for (let i = 0; i < half * 2; i++) {
    const color = shade(i % 2 ? plank : '#a06e50', 0.92 + r() * 0.16), tall = top + (r() - 0.5) * 0.26
    for (let j = 0; j < 8; j++) {
      const u = (i - half) * wide + j * cell + (j ? 0 : 0.012), v = (i - half) * wide + (j + 1) * cell - (j === 7 ? 0.012 : 0)
      const over = [above(u), above(v)], under = [below(u), below(v)]
      if (Math.abs((u + v) / 2) > snout) {
        strip(u, v, [0, 0], [tall, tall], color)
        continue
      }
      strip(u, v, over, [tall, tall], color)
      if (under[0]) strip(u, v, [0, 0], under, color)
      // Pale torn wood all the way around.
      const lip = () => 0.07 + r() * 0.08
      m.quad([-0.08, over[0], u], [-0.08, over[1], v], [-0.08, over[1] + lip(), v], [-0.08, over[0] + lip(), u], parchment)
      if (under[0]) m.quad([-0.08, under[0], u], [-0.08, under[1], v], [-0.08, under[1] - lip(), v], [-0.08, under[0] - lip(), u], parchment)
    }
  }
  for (const side of [-1, 1]) m.box(-0.08, 0.46, side * (snout + 0.04), 0.01, 0.42, 0.08, parchment)
  // Battens, with the lower one snapped.
  m.box(-0.11, 2.26, 0, 0.09, 0.15, 3.9, wood)
  for (const k of [-1, 1]) m.box(-0.11, 0.12, k * 1.55, 0.09, 0.15, 0.8, wood, 0, k * 0.1)
  m.mesh(g)
}

// Where they land: soft spoil, with the missing piece of fence on top.
function spoilHeap(parent, r) {
  const g = group(parent, path.edge(track.s, 1) + 5, height(track.s) - 6.2, -track.s), m = new Cut()
  g.name = 'spoil'
  m.rings(0, -24, 0, [[0, 9], [18, 6.4], [22, 4.4, 4], [23.7, 1.7, 1.5], [24, 0.4]], 11, ['#7c5a68', '#8b6573', '#a27a78', clay])
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = 1.3 + r() * 3.7
    rubble(m, r, Math.sin(a) * d, -d * 0.62 + 0.25, Math.cos(a) * d * 0.9, 0.2 + r() * 0.45, [rose, clay, mauve, brass])
  }
  // It lies face up, ears to the north.
  const at = (u, h) => [u * 1.15 - 0.3, 0.75 + h * 0.12, 1.1 - h * 1.15]
  for (let u = -snout; u < snout - 0.01; u += 0.056) {
    const v = u + 0.056, color = Math.floor((u + 4) / 0.44) % 2 ? plank : '#a06e50'
    m.quad(at(u, below(u)), at(v, below(v)), at(v, above(v)), at(u, above(u)), color)
  }
  m.mesh(g)
}

// A railed balcony of planks, wedged into the cliff on timber brackets.
function bay(parent, side, s) {
  const m = new Cut(), [, x, , w] = path.section(s), inner = x + side * (w - 0.1), outer = x + side * (w + 1.5)
  const length = Math.abs(outer - inner)
  for (let j = 0; j < 6; j++) {
    const t = s - 1 + j * 0.4
    m.box((inner + outer) / 2, height(t) - 0.07, -t, length, 0.14, 0.37, j % 2 ? plank : '#c08e68')
  }
  const post = (u, t) => {
    const y = height(t)
    m.box(u, y + 0.42, -t, 0.2, 1.3, 0.2, wood)
    m.box(u, y + 1.1, -t, 0.25, 0.14, 0.25, turquoise)
    return [u, y + 0.94, -t]
  }
  const lip = outer - side * 0.08, near = post(lip, s - 1.15), far = post(lip, s + 1.15)
  const start = post(inner, s - 1.15), end = post(inner, s + 1.15)
  for (const [a, b] of [[start, near], [near, far], [far, end]]) m.beam(a, b, 0.07, oak, 5)
  for (const t of [s - 0.9, s + 0.9]) {
    m.beam([outer - side * 0.2, height(t) - 0.15, -t], [inner - side * 0.3, height(t) - 2, -t], 0.13, wood, 5)
    m.beam([inner - side * 0.4, height(t) - 0.2, -t], [outer, height(t) - 0.2, -t], 0.11, wood, 5)
  }
  m.mesh(parent).name = 'bay'
}

// Slabs of slate climb on past the barrier.
function stairs(parent, r) {
  const m = new Cut(), y = height(path.length)
  for (let j = 0; j < 14; j++) {
    const high = y + 0.35 * (j + 1), s = path.length + 0.9 + j * 0.8
    m.box((r() - 0.5) * 0.2, high - 2, -s, 4.8, 4, 0.95, shade(choose(r, cold), 0.85 + r() * 0.2))
    m.box(0, high + 0.02, -s + 0.42, 4.9, 0.09, 0.13, '#cfd0d8')
  }
  for (const side of [-1, 1]) for (let j = 0; j < 5; j++) {
    const rim = torn(r, { x: side * (4.3 + r() * 0.5), s: path.length + 1.6 + j * 2.4, width: 1.8, depth: 1.7 }, 12, 0.35)
    sheet(m, r, rim, y - 6, y + 0.8 + j * 0.8 + r(), cold)
  }
  m.mesh(parent).name = 'stairs'
  if (entrances.slateStair.barred) barrier(parent, 0, y, -path.length + 0.05, 0)
}

// Dry grass, all leaning the way the wind left it.
function grass(m, r) {
  for (let i = 0; i < 90; i++) {
    const s = 53 + r() * 24, side = r() < 0.5 ? -1 : 1, [, x, y, w] = path.section(s)
    const u = x + side * (w - 0.1 - r() * 0.75)
    for (let k = 0; k < 3; k++) {
      const h = 0.25 + r() * 0.35
      m.blade([u + k * 0.09, y, -s], [u + k * 0.09 + 0.3 + r() * 0.3, y + h, -s + 0.1], 0.045, choose(r, ['#b3aa79', '#9c9a6c', '#c9bd8d']))
    }
    if (r() < 0.3) rubble(m, r, u, y - 0.04, -s, 0.1 + r() * 0.2, cold)
  }
}

export function hogbackScenery(parent) {
  const r = random(988), m = new Cut()
  ridges(parent, r)
  cliffStone(m, r, path, { colors: faces, top: paving })
  grass(m, r)
  // The way down to camp.
  causeway(m, r, [[0, 0.4, 0], [0, -4, -0.6], [1.6, -9, -3], [4.8, -14, -6]], { width: 3.4 })
  for (const side of [-1, 1]) {
    m.box(side * 2.3, 0.8, 0, 0.3, 1.7, 0.3, wood)
    m.box(side * 2.3, 1.7, 0, 0.4, 0.2, 0.4, turquoise)
  }
  m.mesh(parent)
  cart(parent, r, { x: tub.x, y: height(tub.s), s: tub.s, turn: 0.75 }).name = 'tub'
  tubTrack(parent)
  boards(parent, r)
  spoilHeap(parent, r)
  for (const [side, s] of path.bays) bay(parent, side, s)
  stairs(parent, r)

  // The same flag as the one in camp. It's windier up here.
  const pole = new Cut(), y = height(74), x = middle(74) - 2.6
  pole.tube(0, 0, 0, 0.06, 3.2, wood, 6)
  pole.mesh(parent, x, y, -74)
  const flag = group(parent, x, y, -74), cloth = new Cut()
  for (const [i, color] of ['#a9c7d6', '#f4f7f2'].entries())
    cloth.triangle([0, 3.1 - i * 0.55, 0], [0, 2.62 - i * 0.55, 0], [1.25, 2.84 - i * 0.55, 0.12], color)
  cloth.mesh(flag)
  let time = 0
  return (s, dt, x, reduce) => {
    if (!reduce) time += dt
    flag.rotation.y = 0.2 + 0.24 * Math.sin(time * 5.3) + 0.1 * Math.sin(time * 11.9)
  }
}
