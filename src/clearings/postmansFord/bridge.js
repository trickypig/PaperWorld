import { Cut, choose, glow, group, lightPool } from '../../paper.js'
import { flame, grey, plank, pulp, timber } from '../reeds/plants.js'

// The lower bridge, from its near end at x, z and running east. The same one is drawn at the Ford and in the wood.
// `water` is how far below the boards its posts go.
export function bridge(parent, r, x, z, { length, depth = 2.3, water = 1.7 }) {
  const g = group(parent, x, 0, z), m = new Cut()
  g.name = 'lowerBridge'
  for (let u = 0.21; u < length; u += 0.43) m.box(u, 0.005 - r() * 0.012, 0, 0.4, 0.1, depth + (r() - 0.5) * 0.16, choose(r, plank), 0, 0, (r() - 0.5) * 0.02)
  for (const k of [-1, 1]) {
    const side = k * (depth / 2 + 0.03)
    m.box(length / 2, -0.12, side * 0.86, length, 0.15, 0.13, timber)
    for (let u = 0.15, j = 0; u < length; u += 2, j++) {
      m.tube(u, -water, side, 0.095, water + 1, choose(r, grey), 6, 0.075)
      m.rings(u, 0.98, side, [[0, 0.12], [0.07, 0.1], [0.11, 0.02]], 6, '#8a6a45')
      if (u + 2 < length) for (let n = 0; n < 4; n++) {
        const at = q => [u + q * 2, 0.86 - 0.5 * q * (1 - q), side]
        m.beam(at(n / 4), at((n + 1) / 4), 0.024, '#d8c27a', 4)
      }
    }
    // A paper lantern at the end, so that it can be found from the other side.
    m.beam([0.15, 0.9, side], [0.15, 1.95, side], 0.05, timber, 6)
    m.beam([0.15, 1.9, side], [0.5, 1.96, side], 0.035, timber, 5)
  }
  m.mesh(g)
  const lamp = new Cut()
  for (const k of [-1, 1]) {
    const side = k * (depth / 2 + 0.03)
    lamp.rings(0.5, 1.68, side, [[-0.17, 0.08], [-0.1, 0.15], [0.08, 0.15], [0.16, 0.08]], 9, [flame, pulp, flame])
    glow(g, 0.5, 1.68, side, 1.4)
  }
  lamp.mesh(g, 0, 0, 0, 'light', false)
  lightPool(group(g, 0.4), 3, 3, true)
  return g
}
