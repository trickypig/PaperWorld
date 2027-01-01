import { Cut, TAU, group } from '../paper.js'
import { tuning } from '../tuning.js'

const husk = '#e3b557', inkwell = '#231f3a', pulp = '#fff8e4'
// How high the nest hangs, and how low they come.
export const hung = 3.05, low = 1.05
const count = 7

// Folded from a scrap each, with the last of the writing still on their wings.
function one(parent) {
  const g = group(parent), m = new Cut(), w = [-1, 1].map(() => new Cut())
  g.name = 'wasp'
  for (const [z, r, c] of [[-0.2, 0.035, inkwell], [-0.14, 0.075, husk], [-0.07, 0.095, inkwell], [0, 0.09, husk], [0.06, 0.05, inkwell], [0.14, 0.075, husk]])
    m.beam([0, 0, z - 0.03], [0, 0, z + 0.04], r, c, 7, r * 0.85)
  m.beam([0, 0, -0.22], [0, -0.03, -0.36], 0.022, inkwell, 4, 0.002)
  for (const s of [-1, 1]) m.beam([s * 0.03, 0.04, 0.17], [s * 0.08, 0.1, 0.27], 0.009, inkwell, 3)
  m.mesh(g)
  const wings = w.map((c, n) => {
    const s = n ? 1 : -1
    c.blade([0, 0, 0.02], [s * 0.34, 0.06, -0.14], 0.085, pulp, [0, 0.02, 0], [0, 1, 0])
    c.blade([0, 0, -0.03], [s * 0.22, 0.03, -0.2], 0.06, '#efe0b8', [0, 0.02, 0], [0, 1, 0])
    return c.mesh(g, 0, 0.07, 0.03)
  })
  return { g, wings }
}

function build(root, shape) {
  const swarm = Array.from({ length: count }, () => one(shape))
  let height = hung, spread = 0.5, spin = 0, aim = 0
  return (f, dt, t, reduce) => {
    const left = Math.max(1, Math.ceil(count * f.hp / f.max)), alarm = f.alarm ?? 0, ease = k => reduce ? 1 : 1 - Math.exp(-dt * k)
    height += ((f.out ? low : hung) - height) * ease(f.out ? 6 : 4)
    spread += ((f.dart ? 0.16 : f.wind > 0 ? 0.3 : f.out ? 0.62 : f.dozy ? 0.36 : 0.46 + alarm * 0.55) - spread) * ease(9)
    aim += ((f.wind > 0 || f.dart ? 1 : 0) - aim) * ease(f.wind > 0 ? 9 : 14)
    if (!reduce) spin += dt * (f.out ? 5.5 : f.dozy ? 0.25 : 1.3 + alarm * 6.5)
    shape.position.y = height
    swarm.forEach(({ g, wings }, n) => {
      g.visible = n < left
      const a = spin * (1 + (n % 3) * 0.16) + n * TAU / count, bob = reduce ? 0 : 0.09 * Math.sin(t * 5 + n * 1.7)
      // A loose ring around the nest or its own middle, which closes up into an arrow.
      const ring = [Math.sin(a) * spread, bob + (n % 3 - 1) * 0.17, Math.cos(a) * spread]
      const row = Math.ceil(n / 2), side = n % 2 ? 1 : -1, arrow = [side * row * 0.17, (n % 3) * 0.05, 0.42 - row * 0.24]
      g.position.set(...ring.map((v, i) => v + (arrow[i] - v) * aim))
      g.rotation.y = (a + Math.PI / 2) * (1 - aim)
      g.rotation.x = f.dozy && !f.out ? 0.5 : -0.12
      g.rotation.z = f.flash > 0 ? 0.5 : 0
      const beat = reduce ? 0.3 : f.dozy && !f.out ? 0.15 + 0.1 * Math.sin(t * 2 + n) : 0.5 * Math.sin(t * 46 + n * 2)
      wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * beat })
    })
  }
}

// The line they will come down, as far as they'll go.
function placeWarning(f, strip) {
  if (!(f.wind > 0) || !f.aim) return false
  strip.rotation.y = f.root.rotation.y
  const { range, reach } = tuning.enemies.wasps
  strip.scale.set(range / tuning.hazards.chargeRadius, 1, reach)
  return true
}

export const wasps = {
  warning: 'lane', shadow: 1.1, barHeight: f => f.out ? 2 : 4.1, placeWarning, build,
  face: (f, p) => f.aim && (f.wind > 0 || f.dart) ? Math.atan2(f.aim.x, -f.aim.s) : Math.atan2(p.x - f.x, f.s - p.s),
}
