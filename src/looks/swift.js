import { Cut, gold, cream, red } from '../paper.js'
import { chargeLane, facePath } from './shared.js'
import { eyes, frost, jade, navy, plum } from './sky.js'

export function skyBird(shape, m, boss) {
  const plumage = boss ? plum : jade, edge = boss ? gold : red
  m.rings(0, 1, 0, [[-0.62, 0.1, 0.21], [-0.19, 0.43, 0.56], [0.27, 0.35, 0.51], [0.47, 0.14]],
    8, [plumage, navy, plumage])
  m.beam([0, 1.21, 0.19], [0, 1.17, 0.64], 0.42, navy, 7, 0.32)
  eyes(m, 0.32, 1.24, 0.68)
  m.beam([0, 1.11, 0.65], [0, 0.91, 1], 0.15, gold, 4, 0.02)
  const wings = []
  for (const s of [-1, 1]) {
    m.blade([0, 1.32, 0.56], [s * 0.55, 1.85, -0.16], 0.13, edge)
    m.blade([0, 0.94, 0.53], [s * 0.49, 1.18, 0.15], 0.084, cream)
    m.blade([0, 0.83, -0.1], [s * 0.53, 0.27, -1.09], 0.21, edge)
    if (boss) {
      m.blade([0, 1.4, 0.39], [s * 0.26, 2.14, -0.24], 0.12, frost)
      m.beam([s * 0.16, 0.68, 0.23], [s * 0.31, 0.39, 0.45], 0.085, gold)
      for (const u of [-1, 1]) m.blade([s * 0.31, 0.42, 0.45], [s * 0.31 + u * 0.12, 0.23, 0.62], 0.058, cream)
    }
    const wing = new Cut()
    for (let j = 0; j < 6; j++) {
      const tip = [s * (1.53 - j * 0.162), 0.66 - j * 0.25, -0.54 - j * 0.06]
      wing.blade([0, 0, 0], tip, 0.175, j % 2 ? navy : plumage)
      wing.blade([0, 0, 0.07], tip.map(v => v * 0.71), 0.117, j % 2 ? edge : plumage)
    }
    wing.blade([0, 0, 0.12], [s * 0.78, 0.27, -0.08], 0.12, cream)
    wings.push(wing.mesh(shape, s * 0.28, 1.16, 0))
  }
  return (f, dt, t, reduce) => {
    const diving = f.charge && !f.charge.rest && f.wind <= 0
    const spread = f.wind > 0
    shape.position.y = diving ? -0.17 : reduce ? 0 : 0.13 * Math.sin(t * 5)
    shape.rotation.x = diving ? 0.24 : spread ? -0.18 : 0
    shape.rotation.z = f.flash > 0 ? 0.17 : 0
    wings.forEach((w, i) => {
      const side = i ? 1 : -1
      w.rotation.y = side * (diving ? 1.1 : 0)
      w.rotation.z = side * (spread ? 0.65 : reduce || diving ? 0 : Math.sin(t * (boss ? 5 : 10)) * 0.58)
    })
  }
}

export const swift = {
  scale: 0.84,
  warning: 'lane',
  build: (root, shape, m) => skyBird(shape, m, false),
  face: (f, p) => facePath(f.charge, f, p),
  placeWarning: chargeLane,
  lingers: (f) => !!f.charge,
}
