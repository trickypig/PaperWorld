import * as T from 'three'
import { Cut, group, TAU, gold, ink } from '../paper.js'
import { tuning } from '../tuning.js'
import { facePath, gustLane, swoosh } from './shared.js'
import { eyes, frost, jade, navy } from './sky.js'

function build(root, shape, m) {
  // A woolly cloud with curled brass horns and a flared windpipe.
  m.rings(0, 1, 0, [[-0.6, 0.25], [-0.26, 0.65], [0.23, 0.69], [0.62, 0.33]], 9, [navy, jade, frost])
  for (let j = 0; j < 9; j++) {
    const a = j * TAU / 9
    m.rings(0.61 * Math.sin(a), 1.02 + 0.57 * Math.cos(a), 0.04,
      [[-0.31, 0.16], [0, 0.36], [0.34, 0.2]], 7, ['#6cbace', frost])
  }
  m.beam([0, 1.15, 0.26], [0, 1, 0.76], 0.56, navy, 8, 0.41)
  eyes(m, 0.36, 1.09, 0.8)
  for (const side of [-1, 1]) {
    const at = j => {
      const a = j * 0.51, r = 0.56 - j * 0.033
      return [side * (0.78 - r * Math.cos(a)), 1.36 + r * Math.sin(a), 0.29 + 0.026 * j]
    }
    for (let j = 0; j < 12; j++)
      m.beam(at(j), at(j + 1), 0.215 - j * 0.014, j % 3 ? gold : '#be6024', 7, 0.201 - j * 0.014)
    m.blade([0, 0.68, 0.39], [side * 0.54, 0.09, -0.35], 0.17, jade)
  }
  const horn = new Cut()
  horn.beam([0, 0, 0], [0, 0, 0.36], 0.12, '#cf542b', 9, 0.25)
  horn.beam([0, 0, 0.36], [0, 0, 0.42], 0.29, gold, 9)
  horn.beam([0, 0, 0.42], [0, 0, 0.43], 0.21, ink, 9)
  const snout = horn.mesh(shape, 0, 0.83, 0.67)
  return (f, dt, t, reduce) => {
    const breath = f.gust ? 1 - f.wind / tuning.enemies.ram.windup : 0
    snout.scale.setScalar(1 + breath * 0.75)
    shape.scale.setScalar(1 + breath * 0.19)
    shape.position.y = reduce ? 0 : 0.09 * Math.sin(t * 4 + f.s)
    shape.rotation.x = f.flash > 0 ? -0.28 : -breath * 0.14
  }
}

// Rings of air that travel along a gust.
export function windRings(parent) {
  const trail = group(parent)
  for (let j = 0; j < 3; j++) {
    const ring = new T.Mesh(new T.RingGeometry(0.88, 1, 32, 2, j * 2, 5.3), swoosh)
    trail.add(ring)
  }
  return (f, { reduce }) => {
    const blast = f.hp && f.blast
    trail.visible = !!blast && !reduce
    if (!trail.visible) return
    trail.position.set(blast.x, 1, -blast.s)
    trail.rotation.y = blast.angle
    trail.children.forEach((ring, j) => {
      const q = (blast.age - j * 0.05) / 0.26
      ring.visible = q > 0 && q < 1
      ring.position.z = q * f.range
      ring.scale.setScalar(0.38 + q * 0.59)
      ring.rotation.z = q * 3
    })
  }
}

export const ram = {
  warning: 'lane',
  build,
  effects: windRings,
  face: (f, p) => facePath(f.gust, f, p),
  placeWarning: gustLane,
  lingers: (f) => !!f.gust,
}
