import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Cut, TAU, choose, cream, glow, gold, group, random, red } from '../../../paper.js'
import { lantern } from '../../../village.js'
import { wayOut } from '../../../wayOut.js'
import { stripes } from '../../../clearings/oldQuarry/camp.js'
import { brass, clay, mauve, rose, rubble, sheet, star, starlight, torn, turquoise } from '../../../clearings/oldQuarry/stone.js'
import { lump } from '../../hazards.js'
import { bruises, cold, frost, mouth, oak, seam, steppe, wood } from '../slateSteps/rock.js'
import { heights } from './heights.js'
import { ledges, ridge, slide, slope } from './level.js'

const find = part => ledges.find(l => l.part === part)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const [landing, pit, track, sump, siding, block, top, perch, spit] = ['landing', 'catch', 'track', 'sump', 'siding', 'block', 'top', 'perch', 'spit'].map(find)
const plank = '#b17d5a', iron = '#4a4458', rail = '#6d6578', ties = ['#7a4a3a', '#8b5540', '#6d4038']
// The frost line is at the long shelf, and it's deep by the crown.
const snow = x => Math.max(0, Math.min(1, (x - 44) / 60))

function stone(parent, r) {
  const m = new Cut()
  for (const ledge of ledges) if (ledge.solid && ledge !== block) steppe(m, r, ledge, snow(ledge.x))
  for (const ledge of [track, find('long')]) seam(m, r, ledge)
  // Worn steps down to Slate Steps.
  for (let i = 0; i < 9; i++) m.box(left(landing) - 0.3 - i * 0.55, -0.12 - i * 0.34, 0, 0.6, 0.22, 2, choose(r, cold))
  // What the hogs have knocked off the track so far.
  for (const { x, y, width } of [pit, sump]) for (let i = 0; i < 9; i++) rubble(m, r, x + (r() - 0.5) * (width - 0.5), y, -0.55 - r() * 0.5, 0.08 + r() * 0.16, i % 3 ? [rose, clay, mauve] : [gold])
  m.mesh(parent)
}

// The rails the tubs ran on, torn off over both pits.
function rails(parent, r) {
  const g = group(parent), m = new Cut()
  g.name = 'rails'
  for (const [from, to, y] of [[left(track), right(track), track.y], [right(block) + 0.1, right(siding), siding.y]]) {
    for (let x = from + 0.35; x < to - 0.1; x += 0.62) m.box(x, y + 0.03, 0, 0.24, 0.05, 1.5, choose(r, ties), 0, 0, (r() - 0.5) * 0.1)
    for (const z of [-0.48, 0.48]) for (let x = from; x < to; x += 1) m.beam([x, y + 0.09, z], [Math.min(to, x + 1), y + 0.09, z], 0.045, rail, 4)
  }
  for (const [x, way] of [[left(track), -1], [right(track), 1]]) for (const z of [-0.48, 0.48])
    m.beam([x, track.y + 0.09, z], [x + way * (0.5 + r() * 0.3), track.y - 0.15 - r() * 0.3, z + (r() - 0.5) * 0.3], 0.045, rail, 4)
  m.mesh(g)
}

// It was built to stop a loaded tub, and a hog is no heavier.
function stopBlock(parent) {
  const g = group(parent, block.x, siding.y, 0), m = new Cut(), high = block.y - siding.y, wide = block.width
  g.name = 'block'
  for (const z of [-0.72, 0, 0.72]) m.box(-0.06, high / 2, z, wide - 0.1, high, 0.6, z ? oak : wood)
  m.box(0, high - 0.05, 0, wide, 0.1, 2.3, plank)
  // Painted on the side that matters, and along the front.
  for (let i = 0; i < 7; i++) m.box(wide / 2 - 0.05, 0.42, -0.98 + i * 0.326, 0.07, 0.3, 0.326, i % 2 ? cream : red)
  for (let i = 0; i < 2; i++) m.box(-0.14 + i * 0.28, 0.42, 1.05, 0.28, 0.3, 0.06, i % 2 ? red : cream)
  for (const z of [-0.48, 0.48]) m.beam([wide / 2 - 0.08, 0.42, z], [wide / 2 + 0.1, 0.42, z], 0.17, iron, 10)
  m.mesh(g)
}

function chute(parent) {
  const g = group(parent), m = new Cut(), x = left(perch), y = top.y
  g.name = 'chute'
  mouth(m, x, y, 0.5)
  m.box(x - 0.16, y + 1.38, 0.05, 0.3, 0.16, 2.4, oak)
  m.mesh(g)
}

// A thin shelf of slate with the slide running out beneath it, held up by the rock behind the rockfall.
const column = 126.3, beyond = 148
function overhang(parent, r) {
  const m = new Cut(), y = spit.y
  for (const [from, high, low, colors] of [[spit.x - spit.width / 2, y, y - 0.34, cold], [119.3, y - 0.34, y - 0.85, cold], [121.4, y - 0.85, y - 1.5, ['#5f6985', '#6d7690']]])
    sheet(m, r, torn(r, { x: (from + beyond) / 2, s: 0.1, width: (beyond - from) / 2, depth: 1.2, power: 11 }, 48, 0.07), low, high, colors, { top: high === y ? '#c5c9d4' : undefined, foil: 0.1 })
  steppe(m, r, { x: (column + beyond) / 2, y: y - 1.4, width: beyond - column })
  for (const z of [-0.95, 0.95]) m.beam([column + 0.2, y - 4.4, z], [121.2, y - 0.9, z], 0.13, oak, 5)
  for (let i = 0; i < 16; i++) m.rings(118.6 + r() * 8.5, y - 0.005, i % 2 ? -0.9 : 0.95, [[0, 0.3 + r() * 0.4, 0.2], [0.04, 0.3, 0.14]], 9, choose(r, frost), r())
  for (let x = 118.2; x < 127; x += 0.24) m.blade([x, y + 0.03, 1.2], [x + (r() - 0.5) * 0.12, y - 0.12 - r() * 0.36, 1.27], 0.13, choose(r, frost))
  m.mesh(parent)
}

// Rails down off the crown, out under the spit and into a tunnel that bends away to camp. They are
// fixed to the cliff behind the tub, which hangs from them by its back.
const behind = -1.3
function oreSlide(parent, r) {
  const g = group(parent), track = new Cut(), m = new Cut()
  g.name = 'slide'
  const at = u => u <= 1 ? slope(Math.max(0, u)) : [slide.foot[0] + (u - 1) * 15, slide.foot[1] - (u - 1) * 6]
  const points = Array.from({ length: 34 }, (_, i) => at(i * 0.04)).map(([x, y]) => [x, y - 0.55])
  const turns = points.map((p, i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
    return Math.atan2(b[1] - a[1], b[0] - a[0])
  })
  const side = (i, out) => [points[i][0] - Math.sin(turns[i]) * out, points[i][1] + Math.cos(turns[i]) * out, behind]
  points.forEach(([x, y], i) => {
    track.box(x, y, behind - 0.1, 1.5, 0.22, 0.1, choose(r, ties), turns[i] + Math.PI / 2)
    if (i) for (const out of [-0.44, 0.44]) track.beam(side(i - 1, out), side(i, out), 0.06, rail, 5)
  })
  track.mesh(g).name = 'slideRails'
  // Timbers hold it off the cliff.
  for (let i = 2; i < 30; i += 5) {
    const [x, y] = points[i]
    m.beam([x + 0.5, y, behind - 0.3], [Math.min(x - 0.6, 115), y - 1.7, behind - 0.3], 0.11, wood, 5)
    m.beam([x, y + 0.4, behind - 0.35], [x, y - 7.5, behind - 0.35], 0.11, oak, 5)
  }
  // The tunnel has a lamp burning somewhere inside.
  const low = points.find(([x]) => x >= column - 0.1)[1] - 0.9
  m.box(column - 0.05, low + 1.35, -0.45, 0.1, 3, 2.9, '#241c33')
  for (const z of [-1.95, 1.05]) m.box(column - 0.16, low + 1.25, z, 0.24, 3, 0.24, wood)
  m.box(column - 0.18, low + 2.85, -0.45, 0.3, 0.26, 3.5, oak)
  m.mesh(g)
  glow(g, column - 0.3, low + 1.2, 0, 2.6)
}

// Broad enough to stand in, with what nobody came back for still heaped along the back.
function oreTub(parent, r) {
  const g = group(parent), m = new Cut(), half = 1.46, low = -0.98
  g.name = 'tub'
  for (let x = -half + 0.2; x < half; x += 0.38) m.box(x, -0.05, 0, 0.36, 0.1, 2, choose(r, [oak, plank, '#9c6a50']))
  const panel = (z, slant) => m.quad([-half, -0.1, z], [half, -0.1, z], [half - 0.42, low, slant], [-half + 0.42, low, slant], turquoise)
  panel(1.02, 0.72)
  panel(-1.02, -0.72)
  for (const side of [-1, 1]) m.quad([side * half, -0.1, 1.02], [side * half, -0.1, -1.02], [side * (half - 0.42), low, -0.72], [side * (half - 0.42), low, 0.72], '#527a77')
  for (const z of [-1.04, 1.04]) m.box(0, -0.09, z, half * 2, 0.16, 0.07, brass)
  star(m, 0, -0.52, 0.93, 0.3, starlight, { up: true })
  for (const x of [-0.72, 0.72]) for (const z of [-0.62, 0.62]) m.beam([x, low - 0.14, z - 0.06], [x, low - 0.14, z + 0.06], 0.22, iron, 10)
  for (let i = 0; i < 13; i++) rubble(m, r, -1 + i * 0.165, 0, -0.82 - r() * 0.1, 0.13 + r() * 0.13, [rose, clay, mauve, i % 4 ? cold[1] : gold])
  m.mesh(g)
  return g
}

// A gallows over the gap, and the drum that winds the tub back up.
const pulley = [slide.top[0], spit.y + 4.1, -1.5], drum = [119.4, spit.y + 0.95, -2.1]
function winch(parent) {
  const m = new Cut(), g = group(parent)
  for (const x of [118.5, 120.4]) for (const way of [-1, 1]) m.beam([x, spit.y - 0.6, drum[2] + way * 0.75], [x, drum[1] + 0.1, drum[2]], 0.1, wood, 5)
  m.box(drum[0], spit.y - 0.3, drum[2], 3, 0.24, 2, oak)
  m.beam([118.3, spit.y - 0.5, -1.7], [118.3, pulley[1] + 0.35, -1.7], 0.15, wood, 6)
  m.beam([118.5, pulley[1] + 0.2, -1.6], [pulley[0] - 0.4, pulley[1] + 0.2, -1.5], 0.13, oak, 5)
  m.beam([118.3, spit.y + 2.6, -1.7], [117.2, pulley[1] + 0.15, -1.55], 0.09, wood, 5)
  m.beam([pulley[0], pulley[1], -1.62], [pulley[0], pulley[1], -1.38], 0.24, brass, 12)
  m.beam([pulley[0] + 0.1, pulley[1] + 0.22, -1.5], [drum[0], drum[1] + 0.34, drum[2] + 0.1], 0.03, iron, 4)
  m.mesh(g)
  const reel = group(g, ...drum), cut = new Cut()
  cut.beam([-0.8, 0, 0], [0.8, 0, 0], 0.34, '#caa777', 12)
  for (const side of [-0.85, 0.85]) cut.beam([side - 0.05, 0, 0], [side + 0.05, 0, 0], 0.52, brass, 14)
  for (let i = 0; i < 5; i++) cut.beam([0.92, 0, 0], [0.92, Math.cos(i * TAU / 5) * 0.62, Math.sin(i * TAU / 5) * 0.62], 0.045, iron, 4)
  cut.mesh(reel)
  const line = new Cut()
  line.beam([0, 0, 0], [0, -1, 0], 0.03, iron, 4)
  return { reel, cable: line.mesh(g, ...pulley) }
}

const held = 0.62, off = -0.72
function brake(parent) {
  const g = group(parent, ridge.bell.x, ridge.bell.y, -0.72), m = new Cut()
  g.name = 'brake'
  m.box(0, 0.12, 0, 0.9, 0.24, 0.7, oak)
  m.beam([0, 0.55, -0.16], [0, 0.55, 0.02], 0.42, iron, 14)
  for (let i = 0; i < 10; i++) m.box(Math.sin(i * TAU / 10) * 0.45, 0.55 + Math.cos(i * TAU / 10) * 0.45, -0.07, 0.13, 0.13, 0.16, iron, i * -TAU / 10)
  m.mesh(g)
  const lever = group(g, 0, 0.5, 0.12), cut = new Cut()
  lever.name = 'lever'
  cut.beam([0, -0.1, 0], [0, 1.35, 0], 0.075, brass, 6)
  cut.beam([0, 1.2, 0], [0, 1.72, 0], 0.13, red, 8)
  cut.rings(0, 1.7, 0, [[0, 0.1], [0.1, 0.15], [0.2, 0.05]], 8, gold)
  cut.mesh(lever)
  glow(g, 0, 1.2, 0.4, 2.3)
  return lever
}

// A piece of the mountain as tall as a house, split from top to bottom. The light in the cracks is cold.
const glint = new MeshBasicMaterial({ color: 0xcdf1ff, side: DoubleSide }), halo = new MeshBasicMaterial({ color: 0x4f9fd8, side: DoubleSide })
function rockfall(parent, r) {
  const g = group(parent, 0, spit.y, 0), slab = lump(1, 9091, { plain: true }).mesh(g, 130.9, 3.35, -0.5)
  g.name = 'rockfall'
  slab.name = 'slab'
  slab.scale.set(3.75, 3.9, 3.3)
  for (const [x, y, z, s, seed] of [[127.7, 0.62, 0.7, 0.72, 3], [128.6, 0.5, 1.5, 0.6, 4], [128.9, 7.1, -1, 1.2, 5], [134.6, 6.4, 0.4, 1.7, 6], [133.6, 1, 1.9, 1.2, 7]]) lump(s, seed * 91, { plain: true }).mesh(g, x, y, z)
  // Jagged cracks run down its face, as [x, top, bottom, lean]. Each is a bright sliver in a soft one.
  g.updateMatrixWorld(true)
  const ray = new Raycaster(), forward = new Vector3(0, 0, -1), bright = new Cut(), soft = new Cut()
  const front = (x, y) => {
    ray.set(new Vector3(x, y + spit.y, 20), forward)
    return ray.intersectObject(slab)[0]?.point.z
  }
  const sliver = (m, a, b, from, to, out) => {
    const corners = [[a[0] - from, a[1]], [a[0] + from, a[1]], [b[0] + to, b[1]], [b[0] - to, b[1]]].map(([x, y]) => [x, y, front(x, y)])
    if (corners.every(([, , z]) => z !== undefined)) m.quad(...corners.map(([x, y, z]) => [x, y, z + out]), '#ffffff')
  }
  for (const [x, top, bottom, lean] of [[128.5, 5.3, 1.9, 0.5], [129.9, 6.7, 0.9, -0.5], [131.6, 6.3, 2.2, 0.7], [130.9, 3.1, 0.6, 0.6]]) {
    const n = Math.round((top - bottom) / 0.24)
    let last = [x, top], wide = 0, sway = 0
    for (let i = 1; i <= n; i++) {
      // It zigzags every third piece, so that it reads as a crack from across the crown.
      sway += (Math.floor(i / 3) % 2 ? -1 : 1) * (0.05 + r() * 0.08)
      const spot = [x + lean * i / n + sway, top - (top - bottom) * i / n], next = i === n ? 0 : 0.025 + 0.045 * Math.sin(i * Math.PI / n)
      sliver(soft, last, spot, wide * 2.2, next * 2.2, 0.06)
      sliver(bright, last, spot, wide, next, 0.1)
      if (i % 5 === 3) {
        const way = Math.floor(i / 3) % 2 ? 1 : -1, fork = [spot[0] + way * 0.28, spot[1] - 0.2]
        sliver(bright, spot, fork, next * 0.7, next * 0.4, 0.09)
        sliver(bright, fork, [fork[0] + way * 0.2, fork[1] - 0.24], next * 0.4, 0, 0.09)
      }
      last = spot
      wide = next
    }
  }
  soft.mesh(g, 0, 0, 0, halo, false)
  bright.mesh(g, 0, 0, 0, glint, false).name = 'cracks'
}

// Returns animate(dt, reduce).
export function ridgeScenery(scene, { player, movers, boulders }) {
  const r = random(4747), [o] = movers
  const clouds = heights(scene, r)
  stone(scene, r)
  rails(scene, r)
  stopBlock(scene)
  chute(scene)
  overhang(scene, r)
  oreSlide(scene, r)
  rockfall(scene, r)
  const tub = oreTub(scene, r), { reel, cable } = winch(scene), lever = brake(scene)
  const spots = new Map(boulders.flatMap(b => b.scuffs).map(s => [String(s), s]))
  bruises(scene, r, [...spots.values()])
  for (const [x, y] of [[-3.6, 0], [124.9, spit.y]]) lantern(group(scene, x, y, -0.85), 0, 1.94, 0, 0.8, true)
  const way = { x: -2.4, s: 0, dx: -1, ds: 0, quiet: true }, out = group(scene, way.x, 0, 0)
  out.scale.setScalar(0.6)
  wayOut(out, null, way)

  const flakes = Array.from({ length: 3 }, () => {
    const m = new Cut()
    for (let i = 0; i < 90; i++) m.box(44 + r() * 90, r() * 18 - 2, r() * 7 - 4, 0.06, 0.06, 0.02, choose(r, frost), r() * 3, r() * 3)
    return m.mesh(scene, 0, 0, 0, 'light', false)
  })
  let pulled = player.won ? 1 : 0
  function haul() {
    tub.position.set(o.x, o.y, 0)
    // The line hangs from the pulley to the back of the tub.
    const dx = o.x - pulley[0], dy = pulley[1] - o.y - 0.1
    cable.scale.y = Math.hypot(dx, dy)
    cable.rotation.z = Math.atan2(dx, dy)
    reel.rotation.x = (slide.top[1] - o.y) * 2.2
  }
  haul()

  return (dt, reduce) => {
    const t = player.time
    haul()
    pulled = player.won ? Math.min(1, pulled + (reduce ? 1 : dt * 5)) : 0
    lever.rotation.z = held + (off - held) * pulled
    if (reduce) return
    clouds(t)
    way.drift(t)
    flakes.forEach((m, i) => {
      // It falls out of sight and starts again at the top, a third of them at a time.
      const u = (t * 0.045 + i / 3) % 1
      m.position.set(Math.sin(t * 0.4 + i * 2) * 0.8 - u * 3, 9 - u * 18, 0)
    })
  }
}
