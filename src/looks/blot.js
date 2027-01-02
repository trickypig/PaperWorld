import { TAU, cream, group, Cut, ink } from '../paper.js'
import { small } from '../behaviors/blot.js'

const wet = '#2b2a4a', deep = '#231f3a', sheen = '#4d5688', shine = '#8f9bd0'

// A drop that fell and didn't stop there. Its point leans over, and the light catches one side of it.
function build(root, shape) {
  const drop = group(shape), m = new Cut(), eyes = new Cut()
  m.rings(0, 0.18, 0, [[0, 0.26], [0.13, 0.45], [0.34, 0.47], [0.56, 0.35, 0.35, 0, -0.03], [0.78, 0.17, 0.17, 0, -0.1], [0.95, 0.06, 0.06, 0.02, -0.22], [1, 0.01, 0.01, 0.05, -0.34]], 11, [deep, wet, wet, '#34365a', sheen, sheen])
  m.blade([-0.31, 0.36, 0.3], [-0.2, 0.74, 0.25], 0.06, shine, [-0.03, 0, 0.03])
  m.mesh(drop)
  for (const s of [-1, 1]) {
    eyes.beam([s * 0.17, 0.55, 0.36], [s * 0.18, 0.55, 0.45], 0.115, cream, 10)
    eyes.beam([s * 0.155, 0.54, 0.44], [s * 0.155, 0.54, 0.468], 0.05, ink, 8)
  }
  eyes.mesh(drop, 0, 0, 0, 'light')
  const legs = [-1, 1].flatMap(s => [-1, 1].map(k => {
    const leg = group(shape, s * 0.27, 0.27, k * 0.17), b = new Cut()
    b.beam([0, 0, 0], [s * 0.19, 0.07, k * 0.06], 0.05, wet, 5)
    b.beam([s * 0.19, 0.07, k * 0.06], [s * 0.27, -0.25, k * 0.11], 0.04, deep, 5, 0.06)
    b.mesh(leg)
    return leg
  }))
  // What it leaves behind when it goes into clean water.
  const cloud = new Cut()
  for (let j = 0; j < 14; j++) {
    const a = j * TAU / 14, d = j % 2 ? 1 : 0.72
    const p = (k, e) => [Math.sin(k) * e, 0, Math.cos(k) * e]
    cloud.triangle([0, 0, 0], p(a, d), p(a + TAU / 14, j % 2 ? 0.72 : 1), j % 3 ? '#4d5688' : '#34365a')
  }
  const melt = cloud.mesh(root, 0, -0.33, 0, undefined, false)
  melt.visible = false
  let tall = 1, wide = 1
  return (f, dt, t, reduce) => {
    const { mood, age = 0, wind = 0 } = f, size = f.small ? small : 1
    // From the side it has boards in place of a raft. See side/foes/blot.js.
    const out = !(f.raft ?? f.ledge) || mood === 'under' || mood === 'lost', air = mood === 'leap' || mood === 'drop'
    melt.visible = mood === 'wash'
    shape.visible = !out && !(mood === 'wash' && age > 0.3)
    f.shadePatch.visible = !out && !['wash', 'climb', 'drunk'].includes(mood) && !(air && f.ledge)
    f.shadePatch.scale.set(1.25 * size, 1.25 * size, 1)
    if (melt.visible) melt.scale.setScalar(size * (0.3 + 1.5 * Math.min(1, age / 0.7)))
    if (out) return
    // Down flat before a jump, long in the air, and a puddle when it lands.
    const goal = mood === 'wind' ? 0.52 + 0.06 * Math.sin(t * 30) * !reduce : air ? 1.28 : mood === 'drunk' ? 0.06 : mood === 'rest' ? 0.42 : mood === 'slide' ? 0.62 : 1
    tall += (goal - tall) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    wide = Math.min(1.9, 1 / Math.sqrt(tall))
    const bob = mood === 'prowl' && !reduce ? 0.05 * Math.sin(t * 6 + (f.pair ?? f.half ?? 0)) : 0
    drop.scale.set(wide, tall + bob, wide)
    // Paper drinks it from the middle out, until there's only a spot.
    shape.scale.setScalar(size * (mood === 'drunk' ? Math.max(0.05, 1 - age / 0.75) : 1))
    shape.position.y = mood === 'climb' ? -1.15 * (1 - Math.min(1, age / 0.6)) : mood === 'wash' ? -age * 4 : f.high ?? 0
    shape.rotation.x = air ? 0.3 : 0
    shape.rotation.z = f.flash > 0 ? 0.25 : 0
    const step = reduce ? 0 : 0.5 * Math.sin((f.walked ?? 0) * 11)
    legs.forEach((leg, n) => {
      leg.rotation.x = (n % 2 ? 1 : -1) * step * (n < 2 ? 1 : -1)
      leg.rotation.z = (n < 2 ? 1 : -1) * (air ? -0.7 : 1 - Math.min(1, tall)) * 0.9
    })
  }
}

// On the boards where it's about to come down.
function placeWarning(f, ring) {
  if (!f.raft || !(f.wind > 0 || f.mood === 'leap')) return false
  const { x, s } = f.raft.spot(f.aim.u, f.aim.v)
  ring.position.x = x
  ring.position.z = -s
  ring.scale.setScalar(f.small ? small + 0.15 : 1)
  return true
}

export const blot = { shadow: 1.25, barHeight: () => 1.6, placeWarning, build }
