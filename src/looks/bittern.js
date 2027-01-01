import { Cut, TAU, cream, gold, group, ink } from '../paper.js'
import { lane as reach } from '../behaviors/bittern.js'
import { tuning } from '../tuning.js'

const straw = '#dcb765', husk = '#c2924a', bark = '#6d4629', pale = '#f4dfa6', shin = '#9aa352'

// A bundle of reeds with a bird in it. Long folded strips run from its tail to its collar.
function body(m) {
  m.rings(0, 0, 0, [[-0.42, 0.1, 0.16, 0, -0.1], [-0.2, 0.29, 0.34], [0.18, 0.3, 0.33], [0.5, 0.17, 0.18, 0, 0.04]], 9, [bark, husk, straw])
  for (let j = 0; j < 14; j++) {
    const a = j * TAU / 14, out = [Math.sin(a), 0, Math.cos(a)]
    m.blade([0.16 * out[0], 0.52, 0.16 * out[2] + 0.04], [0.36 * out[0], -0.34 - (j % 3) * 0.07, 0.38 * out[2] - 0.05], 0.085,
      [straw, bark, pale, husk][j % 4], [0.13 * out[0], 0.05, 0.13 * out[2]], out)
  }
  for (const k of [-1, 0, 1]) m.blade([k * 0.07, -0.2, -0.25], [k * 0.16, -0.5, -0.62], 0.1, k ? bark : husk, [0, 0.04, 0], [0, 1, 0])
}

// Each length of neck hangs from the one before, and can stretch a good deal further than you'd think.
function length(parent, y, wide) {
  const joint = group(parent, 0, y, 0), m = new Cut()
  m.tube(0, -0.04, 0, wide, 0.6, husk, 8, wide * 0.8)
  for (let j = 0; j < 6; j++) {
    const a = (j + 0.5) * TAU / 6, x = Math.sin(a) * wide, z = Math.cos(a) * wide
    m.blade([x, 0.58, z], [x * 1.2, -0.08, z * 1.2], 0.055, j % 2 ? bark : pale, [x * 0.2, 0, z * 0.2], [Math.sin(a), 0, Math.cos(a)])
  }
  // Only the skin stretches. The joints move apart, so that the head keeps its shape.
  joint.userData.skin = m.mesh(joint)
  return joint
}

function face(parent) {
  const head = group(parent, 0, 0.56, 0), m = new Cut()
  m.rings(0, 0, 0.05, [[-0.13, 0.08, 0.13], [0, 0.15, 0.22], [0.11, 0.12, 0.18], [0.16, 0.04, 0.08]], 8, [pale, husk, bark])
  // A beak like a pair of shears, and eyes that can look at you from underneath it.
  for (const s of [-1, 1]) {
    m.triangle([0, 0.06, 0.18], [s * 0.065, -0.01, 0.18], [0, -0.01, 0.84], s > 0 ? '#e7c35c' : '#bd8f35')
    m.triangle([0, -0.07, 0.18], [s * 0.065, -0.01, 0.18], [0, -0.01, 0.84], '#8d6a2c')
    m.beam([s * 0.12, 0.03, 0.13], [s * 0.165, 0.02, 0.15], 0.062, gold, 9)
    m.beam([s * 0.16, 0.02, 0.148], [s * 0.178, 0.018, 0.152], 0.032, ink, 7)
    m.blade([s * 0.09, 0.09, 0.02], [s * 0.05, 0.13, -0.36], 0.05, bark, [0, 0.02, 0], [0, 1, 0])
  }
  m.mesh(head)
  return head
}

// How it holds itself: its lean, its height, each joint of the neck, its head, and how far the neck stretches.
const reed = [0, 0, 0.02, -0.04, -1.5, 1.06], alert = [0.1, -0.05, -0.34, 1.05, -0.5, 0.95]
const cocked = [-0.12, -0.16, -0.85, 1.7, -0.36, 0.9], stuck = [0.75, -0.46, 0.8, 0.4, -1.23, 1.55]

function build(root, shape) {
  const trunk = group(shape, 0, 0.94, 0), m = new Cut()
  body(m)
  const mass = m.mesh(trunk), low = length(trunk, 0.46, 0.15), high = length(low, 0.55, 0.115), head = face(high)
  mass.name = 'body'
  head.name = 'beak'
  const legs = [-1, 1].map(s => {
    const leg = group(shape, s * 0.14, 0.72, 0), b = new Cut()
    b.beam([0, 0, 0], [0, -0.36, 0.05], 0.045, shin, 5)
    b.beam([0, -0.36, 0.05], [0, -0.7, -0.02], 0.036, shin, 5)
    for (const k of [-1, 0, 1]) b.beam([0, -0.7, -0.02], [k * 0.13, -0.71, 0.24 - Math.abs(k) * 0.05], 0.025, shin, 4, 0.008)
    b.mesh(leg)
    return leg
  })
  const pose = [...reed]
  return (f, dt, t, reduce) => {
    const stats = tuning.enemies.bittern
    const jab = f.rest > 0, goal = jab ? stuck : f.wind > 0 ? cocked : f.awake ? alert : reed
    // It comes down all at once, and takes its time about everything else.
    const rate = reduce ? 1 : 1 - Math.exp(-dt * (jab ? 42 : f.wind > 0 ? 15 : 7))
    for (let i = 0; i < pose.length; i++) pose[i] += (goal[i] - pose[i]) * rate
    const [lean, drop, a, b, c, stretch] = pose
    const hidden = !f.awake && !jab && !(f.wind > 0)
    // Every other reed is standing still.
    const sway = hidden && !reduce ? 0.085 * Math.sin(t * 1.9 + f.x) : 0
    const tug = jab && !reduce && f.rest < stats.rest * 0.75 ? 0.07 * Math.max(0, Math.sin(t * 17)) : 0
    trunk.position.y = 0.94 + drop
    trunk.rotation.set(lean - tug, 0, sway + (f.flash > 0 ? 0.22 : 0))
    low.rotation.set(a - tug, 0, sway * 0.7)
    high.rotation.set(b, 0, sway * 0.5)
    low.userData.skin.scale.y = high.userData.skin.scale.y = stretch
    high.position.y = 0.55 * stretch
    head.position.y = 0.56 * stretch
    head.rotation.x = c
    const step = reduce ? 0 : Math.sin((f.walked ?? 0) * 7) * 0.5
    legs.forEach((leg, n) => {
      leg.rotation.x = (n ? 1 : -1) * step
      leg.position.y = 0.72 + drop * 0.1
    })
  }
}

// The same lane as a charge, cut down to where the beak will land.
function placeWarning(f, strip) {
  if (!(f.wind > 0)) return false
  strip.rotation.y = f.root.rotation.y
  strip.scale.set(reach / tuning.hazards.chargeRadius, 1, tuning.enemies.bittern.range)
  return true
}

export const bittern = { warning: 'lane', scale: 1.12, shadow: 1.5, barHeight: f => f.awake || f.rest > 0 ? 2.4 : 3, placeWarning, build }
