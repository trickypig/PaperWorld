import { Cut, cream, gold, group, ink } from '../paper.js'
import { tuning } from '../tuning.js'

const skin = '#1f9c98', dark = '#14676f', spot = '#ff9a3c', frill = '#f0526b'

function build(root, shape, m) {
  // A low, round body with a pale belly.
  m.rings(0, 0, -0.12, [[0.13, 0.2, 0.42], [0.26, 0.37, 0.62], [0.46, 0.35, 0.58], [0.61, 0.15, 0.34]], 9, [cream, skin, dark])
  for (const [x, y, z] of [[0.2, 0.55, 0.06], [-0.2, 0.55, -0.2], [0.16, 0.56, -0.42], [-0.05, 0.62, 0.14]])
    m.rings(x, y, z, [[0, 0.085], [0.05, 0.04]], 6, spot)

  const head = group(shape, 0, 0.36, 0.42), face = new Cut()
  face.rings(0, 0, 0.12, [[-0.17, 0.28, 0.24], [-0.03, 0.51, 0.4], [0.14, 0.48, 0.37], [0.29, 0.24, 0.2]], 10, [cream, skin, skin])
  // A wide smile across the front.
  for (const s of [-1, 1]) {
    face.beam([0, -0.045, 0.53], [s * 0.26, -0.025, 0.47], 0.02, ink, 4)
    face.beam([s * 0.26, -0.025, 0.47], [s * 0.4, 0.05, 0.36], 0.02, ink, 4)
    face.rings(s * 0.27, 0.15, 0.2, [[0, 0.13], [0.13, 0.15], [0.25, 0.08]], 7, [skin, dark])
    face.beam([s * 0.29, 0.29, 0.3], [s * 0.3, 0.29, 0.37], 0.1, gold, 8)
    face.beam([s * 0.295, 0.29, 0.36], [s * 0.305, 0.29, 0.385], 0.054, ink, 8)
    face.rings(s * 0.12, 0.25, 0.04, [[0, 0.07], [0.05, 0.03]], 6, spot)
  }
  face.mesh(head)
  const gills = [-1, 1].map((s) => {
    const b = new Cut()
    for (const [y, z] of [[0.38, -0.12], [0.18, -0.24], [-0.04, -0.22]])
      b.blade([0, 0, 0], [s * 0.42, y, z], 0.085, frill)
    return b.mesh(head, s * 0.42, 0.08, -0.02)
  })
  const sac = new Cut()
  sac.rings(0, 0, 0, [[-0.2, 0.1], [-0.1, 0.23], [0.06, 0.25], [0.18, 0.12]], 9, ['#ffd58a', cream, cream])
  const throat = sac.mesh(head, 0, -0.1, 0.24)

  const legs = [[-1, 0.24], [1, 0.24], [-1, -0.4], [1, -0.4]].map(([s, z]) => {
    const b = new Cut()
    b.beam([0, 0, 0], [s * 0.25, -0.2, 0.04], 0.085, dark, 5, 0.06)
    for (const toe of [-0.1, 0.02, 0.14]) b.blade([s * 0.22, -0.21, 0.04], [s * 0.37, -0.23, 0.06 + toe], 0.045, spot, [0, 0, 0], [0, 1, 0])
    return b.mesh(shape, s * 0.27, 0.27, z)
  })
  // Each length of tail hangs from the one before, so that a swing curls it.
  const tail = []
  let parent = shape, at = [0, 0.38, -0.62]
  for (const [r, end] of [[0.2, 0.15], [0.15, 0.09], [0.09, 0.02]]) {
    const joint = group(parent, ...at), b = new Cut()
    b.beam([0, 0, 0.04], [0, 0, -0.38], r, skin, 7, end)
    b.blade([0, r * 0.6, 0], [0, r + 0.09, -0.36], 0.09, spot, [0, 0, 0], [1, 0, 0])
    b.mesh(joint)
    tail.push(joint)
    parent = joint
    at = [0, 0, -0.35]
  }

  let last, turned, way
  return (f, dt, t, reduce) => {
    const toward = f.root?.rotation.y ?? 0
    // Look where it is running, and at the knight while it blows.
    const dx = last ? f.x - last.x : 0, ds = last ? f.s - last.s : 0
    last = { x: f.x, s: f.s }
    if (f.wind > 0) way = undefined
    else if (!(f.stun > 0) && Math.hypot(dx, ds) > 0.002) way = Math.atan2(dx, -ds)
    const goal = way ?? toward
    turned ??= goal
    turned += Math.atan2(Math.sin(goal - turned), Math.cos(goal - turned)) * (1 - Math.exp(-dt * 16))
    if (f.root) f.root.rotation.y = turned

    const step = reduce ? 0 : Math.sin(f.walked * 9)
    const swell = f.wind > 0 ? 1 - f.wind / tuning.enemies.newt.windup : 0
    const sway = reduce ? 0 : Math.sin(t * 3 + f.x)
    shape.rotation.z = f.flash > 0 ? 0.24 : 0
    shape.rotation.y = step * 0.13
    head.rotation.x = -swell * 0.42
    throat.scale.setScalar(0.75 + swell * 0.95)
    throat.position.y = -0.1 - swell * 0.03
    legs.forEach((leg, n) => (leg.rotation.y = (n === 0 || n === 3 ? 1 : -1) * step * 0.6))
    gills.forEach((g, n) => (g.rotation.y = (n ? 1 : -1) * (swell * 0.4 + sway * 0.1)))
    tail.forEach((joint, n) => (joint.rotation.y = 0.3 + sway * 0.14 - step * 0.25 * (n + 1) * 0.6))
  }
}

export const newt = { warning: 'none', scale: 1.25, shadow: 1.5, barHeight: () => 1.65, build }
