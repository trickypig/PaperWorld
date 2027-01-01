import { Cut, choose, cream, glow, gold, group, random, red } from '../../../paper.js'
import { lantern } from '../../../village.js'
import { wayOut } from '../../../wayOut.js'
import { barrier } from '../../../clearings/oldQuarry/camp.js'
import { lump } from '../../hazards.js'
import { starMite } from '../../mite.js'
import { slateSteps } from './area.js'
import { boulder, ledges, resting, steps } from './level.js'
import { bruises, cold, jaws, mountain, seam, steppe } from './rock.js'

const find = part => ledges.find(l => l.part === part)
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const [landing, one, nook, hood, shelf, crest, brink, ridge] = ['landing', 'one', 'nook', 'hood', 'shelf', 'crest', 'brink', 'ridge'].map(find)
const wood = '#673e3e', oak = '#8d5b48', plank = '#b17d5a', iron = '#4a4458', dark = '#241c33'

function stone(parent, r) {
  const m = new Cut()
  for (const ledge of ledges) if (ledge.solid) steppe(m, r, ledge)
  seam(m, r, nook)
  seam(m, r, shelf)
  jaws(m, r, right(brink), left(ridge), 7.4)
  // Worn steps down to Hogback Ledge at one end, and up toward the ridge at the other.
  for (let i = 0; i < 9; i++) m.box(left(landing) - 0.3 - i * 0.55, -0.12 - i * 0.34, 0, 0.6, 0.22, 2, choose(r, cold))
  for (let i = 0; i < 9; i++) m.box(right(ridge) + 0.1 + i * 0.6, ridge.y + 0.1 + i * 0.32, -0.4 - i * 0.3, 0.7, 0.32, 2.2, choose(r, cold))
  m.mesh(parent)
}

// A mouth in the rock that boulders roll out of: dark behind, with a timber frame around it.
function mouth(m, x, y, reach) {
  // The rock's own face, and the back of the tunnel as far as the roof covers it.
  m.box(x - 0.03, y + 0.66, 0, 0.05, 1.32, 1.9, dark)
  m.box(x - reach / 2, y + 0.66, -1.06, reach, 1.32, 0.08, dark)
  for (const z of [-0.95, 1.08]) m.box(x - 0.12, y + 0.66, z, 0.2, 1.34, 0.2, wood)
}

// The roof over the first chute is strong enough to stand on.
function chute(parent, r) {
  const g = group(parent), m = new Cut(), y = find('two').y, from = left(hood), to = right(hood)
  g.name = 'chute'
  mouth(m, to, y, hood.width)
  for (let x = from + 0.2; x < to; x += 0.4) m.box(x, hood.y - 0.07, 0.05, 0.37, 0.14, 2.5 + r() * 0.2, choose(r, [oak, plank, '#9c6a50']), 0, 0, (r() - 0.5) * 0.03)
  for (const z of [-0.95, 1.1]) {
    m.box((from + to) / 2, hood.y - 0.22, z, hood.width, 0.16, 0.18, wood)
    m.box(from + 0.16, (y + hood.y) / 2 - 0.14, z, 0.18, hood.y - y - 0.28, 0.18, wood)
  }
  // Red ends, as on every beam in the quarry that somebody has hit their head on.
  for (const z of [-0.95, 1.1]) m.box(from - 0.02, hood.y - 0.22, z, 0.1, 0.2, 0.22, red)
  m.mesh(g)
}

// The same under the crest, without a roof to climb on.
function upperMouth(parent) {
  const m = new Cut(), y = find('three').y, x = left(crest)
  mouth(m, x, y, 0.5)
  m.box(x - 0.16, y + 1.38, 0.05, 0.3, 0.16, 2.4, oak)
  m.mesh(parent)
}

const back = -2.75
// A trestle along the back of the brink, with a sloping bed for the last boulder and a wedge to hold it.
function loader(parent, r) {
  const g = group(parent, 0, brink.y, 0), m = new Cut(), from = left(brink) + 0.2, to = right(brink) + 0.6
  g.name = 'loader'
  for (const z of [back - 1.1, back + 1.1]) {
    m.beam([from, 0.5, z], [to, 0.24, z], 0.13, oak, 5)
    for (const x of [from + 0.3, (from + to) / 2, to - 0.8]) m.box(x, 0.2, z, 0.2, 0.44, 0.2, wood)
  }
  for (let x = from + 0.3; x < to; x += 0.62) m.box(x, 0.32 - (x - from) * 0.03, back, 0.4, 0.1, 2.5, choose(r, [oak, plank]))
  // A stop behind it, and a hoist frame that lifted it here.
  for (const z of [back - 1.2, back + 1.2]) {
    m.beam([from - 0.1, 0, z], [from + 0.5, 4.9, back], 0.11, wood, 5)
    m.box(from + 0.1, 1.2, z, 0.16, 2.1, 0.16, iron)
  }
  m.box(from + 0.1, 1.6, back, 0.2, 0.3, 2.6, red)
  m.beam([from + 0.5, 4.9, back], [from + 2.6, 5.2, back], 0.1, wood, 5)
  m.beam([from + 2.5, 5.2, back], [from + 2.5, 4.55, back], 0.035, iron, 4)
  m.mesh(g)
}

// It sticks out over the path, at the height of a swing.
function wedge(parent) {
  const g = group(parent, steps.bell.x, steps.bell.y, -0.62), m = new Cut()
  g.name = 'wedge'
  const near = 0.34, far = -1.5
  const side = z => [[-0.95, 0.02, z], [0.5, 0.02, z], [0.5, 0.95, z]]
  const [a, b] = [side(near), side(far)]
  m.triangle(a[0], a[1], a[2], plank)
  m.triangle(b[0], b[1], b[2], oak)
  m.quad(a[0], a[2], b[2], b[0], '#c8956c')
  m.quad(a[1], a[2], b[2], b[1], red)
  m.box(0.4, 0.5, near + 0.02, 0.24, 0.8, 0.06, red)
  for (const y of [0.3, 0.62]) m.box(0.4, y, near + 0.07, 0.24, 0.07, 0.03, cream)
  m.box(0.56, 0.62, (near + far) / 2, 0.12, 0.34, 1.2, gold)
  m.mesh(g)
  glow(g, 0.2, 0.6, 0.5, 2.3)
  return g
}

// Down the end of the first step, out along the shelf to show that it's safe, and back into the crack
// between the two rocks.
const route = [[one.x + 3.6, one.y], [right(one) + 0.08, one.y], [right(one) + 0.16, nook.y + 0.1], [left(nook) + 0.3, nook.y], [left(nook) + 1.3, nook.y], [left(nook) + 0.1, nook.y], [left(nook) + 0.05, nook.y - 0.6]]

// How far below the top of the last boulder its middle is.
const middle = boulder * 0.97

export function slateScenery(scene, { player, movers, boulders }) {
  const r = random(5303)
  mountain(scene, r)
  stone(scene, r)
  chute(scene, r)
  upperMouth(scene)
  loader(scene, r)
  const chock = wedge(scene), mite = starMite(scene, route)
  // Every boulder on a run of steps comes down in the same places.
  const spots = new Map(boulders.flatMap(b => b.scuffs).map(s => [String(s), s]))
  bruises(scene, r, [...spots.values()])
  for (const [x, y] of [[-3.6, 0], [ridge.x + 1.6, ridge.y]]) lantern(group(scene, x, y, -0.85), 0, 1.94, 0, 0.8, true)
  if (slateSteps.entrances.ridgeTop.barred) barrier(scene, right(ridge) - 1.7, ridge.y, -0.1, -0.5)
  const way = { x: -2.4, s: 0, dx: -1, ds: 0, quiet: true }, out = group(scene, way.x, 0, 0)
  out.scale.setScalar(0.6)
  wayOut(out, null, way)

  // Its flat side is up once it comes to rest.
  const [o] = movers, last = lump(boulder, 4711, { flat: true }).mesh(scene)
  last.name = 'last'
  const flecks = new Cut()
  for (let i = 0; i < 220; i++) flecks.box(-8 + r() * 122, -3 + r() * 18, r() * 6 - 4.5, 0.035, 0.035, 0.035, choose(r, [cream, '#ffffff']), r(), r())
  const dust = flecks.mesh(scene, 0, 0, 0, 'light')
  let struck = player.won ? 9 : 0

  return (dt, reduce) => {
    const t = player.time
    // It rolls along behind the path, and only swings out to the middle once it is past the edge.
    const past = Math.max(0, Math.min(1, (o.x - right(brink) - 0.8) / (resting[0] - right(brink) - 0.8)))
    last.position.set(o.x, o.y - middle, back * (1 - past * past * (3 - 2 * past)))
    last.rotation.z = (resting[0] - o.x) / boulder
    struck = player.won ? struck + dt : 0
    chock.visible = struck < (reduce ? 0.05 : 0.8)
    if (chock.visible) {
      chock.position.set(steps.bell.x + struck * 3.4, steps.bell.y + struck * 4 - struck * struck * 9, -0.62 + struck * 1.2)
      chock.rotation.z = -struck * 7
    }
    mite(t, reduce)
    if (reduce) return
    way.drift(t)
    dust.position.set(Math.sin(t * 0.3) * 0.6, Math.sin(t * 0.21) * 0.4, 0)
  }
}
