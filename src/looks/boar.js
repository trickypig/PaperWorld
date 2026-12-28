import { cream, gold, ink } from '../paper.js'
import { chargeLane, facePath } from './shared.js'
import { walkingBeast } from './walking.js'

function brambleBoar(m) {
  const wine = '#72152f', dark = '#3c1730'
  m.rings(0, 0, -0.09, [
    [0.35, 0.32, 0.54], [0.66, 0.55, 0.8], [1.04, 0.5, 0.72], [1.25, 0.24, 0.44, 0, 0.14],
  ], 8, [dark, wine, '#962039'])
  // A ridge of overlapping folded thorns rises toward the shoulders.
  for (let i = 0; i < 6; i++) {
    const z = 0.51 - i * 0.2, y = 1.62 - i * 0.085
    for (const side of [-1, 1]) {
      m.blade([0, 0.82, z], [side * 0.23, y, z - 0.42], 0.23, i % 2 ? '#ad2034' : dark,
        [side * 0.09, 0, 0], [side, 0, 0])
    }
  }
  m.rings(0, 0, 0.51, [
    [0.4, 0.24, 0.28], [0.72, 0.5, 0.47], [1, 0.42, 0.33], [1.22, 0.24, 0.22, 0, -0.1],
  ], 8, [dark, wine, '#ae2838'])
  m.beam([0, 0.78, 0.72], [0, 0.62, 1.14], 0.32, dark, 8, 0.2)
  m.beam([0, 0.62, 1.1], [0, 0.62, 1.23], 0.2, '#da5860', 8, 0.21)
  for (const s of [-1, 1]) {
    m.beam([s * 0.082, 0.62, 1.23], [s * 0.082, 0.62, 1.25], 0.049, ink, 5)
    m.blade([s * 0.28, 0.86, 0.49], [s * 0.66, 1.36, 0.26], 0.19, dark)
    m.blade([s * 0.16, 0.85, 0.96], [s * 0.41, 0.97, 0.74], 0.054, cream)
    m.blade([s * 0.09, 0.91, 0.97], [s * 0.52, 1.16, 0.46], 0.097, dark)
    m.beam([s * 0.21, 0.51, 0.91], [s * 0.51, 0.59, 1.13], 0.125, gold, 6, 0.107)
    m.beam([s * 0.51, 0.59, 1.13], [s * 0.63, 0.78, 1.16], 0.11, gold, 6, 0.074)
    m.beam([s * 0.63, 0.78, 1.16], [s * 0.61, 1.04, 1.12], 0.075, cream, 6, 0.003)
  }
}

export const boar = {
  scale: 1.12,
  warning: 'lane',
  build(root, shape, m) {
    brambleBoar(m)
    return walkingBeast(root, shape, '#451228', gold, true)
  },
  face: (f, p) => facePath(f.charge, f, p),
  placeWarning: chargeLane,
  lingers: (f) => !!f.charge,
}
