import { Cut, TAU, gold } from '../paper.js'
import { tuning } from '../tuning.js'
import { eyes, frost, jade, navy, plum } from './sky.js'

function build(root, shape, m) {
  m.rings(0, 1.04, 0, [[-0.15, 0.4], [0, 0.78], [0.16, 0.84], [0.62, 0.57], [0.83, 0.19]],
    10, [navy, '#24d4dd', plum, '#c256cb'])
  m.beam([0, 1.43, 0.52], [0, 1.37, 0.76], 0.34, navy, 8, 0.24)
  eyes(m, 0.26, 1.38, 0.8)
  m.blade([0, 1.7, 0], [0, 2.28, 0], 0.14, gold)
  const ribbons = []
  for (let j = 0; j < 8; j++) {
    const a = j * TAU / 8, strip = new Cut()
    const y = j % 2 ? -0.94 : -0.67
    strip.blade([0, 0, 0], [0.14, -0.45, 0], 0.09, jade)
    strip.blade([0.14, -0.38, 0], [-0.08, y, 0], 0.074, frost)
    ribbons.push(strip.mesh(shape, Math.sin(a) * 0.49, 1, Math.cos(a) * 0.49))
  }
  return (f, dt, t, reduce) => {
    const pulse = f.strike ? 1 - f.wind / tuning.enemies.jelly.windup : 0
    shape.position.y = pulse * 0.38 + (reduce ? 0 : 0.1 * Math.sin(t * 3))
    shape.scale.y = 1 + pulse * 0.18
    shape.rotation.z = f.flash > 0 ? 0.2 : 0
    if (!reduce) ribbons.forEach((mesh, j) => mesh.rotation.z = Math.sin(t * 5 + j) * (0.34 + pulse * 0.5))
  }
}

function lightning(parent) {
  const m = new Cut()
  const path = [[0, 0, 0], [-0.39, 1.34, 0], [0.23, 1.16, 0], [-0.24, 2.8, 0], [0.5, 2.47, 0], [0, 6, 0]]
  for (let j = 1; j < path.length; j++) {
    m.beam(path[j - 1], path[j], 0.12, '#53d9ff', 4)
    m.beam(path[j - 1].with(2, 0.1), path[j].with(2, 0.1), 0.06, '#ffffd2', 4)
  }
  const bolt = m.mesh(parent, 0, 0, 0, 'light', false)
  bolt.visible = false
  return (f, { active }) => {
    bolt.visible = active && !!f.lightning
    // The strike is cleared as the bolt lands, so it stays where the warning was.
    if (f.strike) bolt.position.set(f.strike.x, 0.087, -f.strike.s)
  }
}
export const jelly = {
  build,
  effects: lightning,
  placeWarning(f, ring) {
    if (!f.strike) return false
    ring.position.set(f.strike.x, 0.087, -f.strike.s)
    return true
  },
  lingers: (f) => !!f.strike || !!f.lightning,
}
