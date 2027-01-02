import { Cut, cream, gold, group, ink, shadow } from '../paper.js'
import { boar } from './boar.js'
import { walkingBeast } from './walking.js'

const blue = '#334074', wool = '#fff5db', frost = '#a2d6ec', horn = '#402845'

// Big sweeping horns and a shaggy bib. The kids wear a red collar with a little brass bell.
function fleece(m, kid) {
  m.rings(0, 0, -0.12, [[0.38, 0.29, 0.61], [0.74, 0.56, 0.8], [1.12, 0.47, 0.71], [1.32, 0.24, 0.52]], 9,
    [blue, frost, wool])
  for (let j = 0; j < 11; j++) {
    const a = j * 0.571
    const x = 0.5 * Math.sin(a), z = 0.7 * Math.cos(a) - 0.12
    m.blade([x * 0.65, 1.19, z * 0.74], [1.22 * x, j % 2 ? 0.41 : 0.26, z - 0.17],
      0.25, j % 2 ? wool : '#d5eaf4', [x * 0.41, 0.07, z * 0.26], [x, 0, z])
  }
  m.rings(0, 1.14, 0.49, [[-0.72, 0.24], [-0.33, 0.56], [0.1, 0.49], [0.41, 0.3]], 8, [frost, wool, wool])
  m.tube(0, 0.89, 0.49, 0.56, 0.11, kid ? '#c12638' : '#188394', 9, 0.54)
  m.tube(0, 0.65, 1.05, 0.14, 0.19, gold, 6, 0.07)
  m.rings(0, 1.32, 0.8, [[-0.38, 0.22, 0.26, 0, 0.22], [-0.06, 0.38, 0.36], [0.21, 0.4, 0.35], [0.37, 0.22]],
    8, ['#574262', kid ? '#884332' : blue, frost])
  m.beam([0, 1.19, 1.01], [0, 1.05, 1.29], 0.24, '#ced4e1', 7, 0.18)
  m.beam([0, 1.11, 1.27], [0, 1.07, 1.37], 0.106, ink, 6, 0.064)
  m.blade([0, 0.99, 1.2], [0, kid ? 0.81 : 0.56, 1.26], 0.14, wool)
  for (const side of [-1, 1]) {
    const at = (x, y, z) => [side * x, y, z]
    m.blade(at(0.27, 1.42, 0.73), at(0.81, 1.33, 0.74), 0.144, frost)
    m.beam(at(0.21, 1.31, 1.04), at(0.24, 1.32, 1.12), 0.081, kid ? ink : '#ff7821', 7)
    m.blade(at(0.075, 1.38, 1.19), at(0.42, 1.58, 0.97), 0.08, wool)
    if (kid) {
      m.beam(at(0.25, 1.47, 0.71), at(0.38, 1.98, 0.57), 0.127, horn, 6, 0.01)
      continue
    }
    // Start above the eye, spiral back past the ear and curl out to the tip.
    const arc = i => {
      const a = i * 0.44, r = 0.65 - i * 0.034
      return at(0.82 - r * Math.cos(a), 1.55 + r * Math.sin(a), 0.68 + 0.027 * i)
    }
    for (let i = 0; i < 13; i++) {
      m.beam(arc(i), arc(i + 1), 0.213 - i * 0.015, i > 10 ? cream : i % 3 === 2 ? gold : horn, 7, 0.2 - i * 0.015)
    }
  }
}

export const frostRam = {
  ...boar,
  scale: 1.05,
  barHeight: () => 2.65,
  build(root, body, m) {
    fleece(m, false)
    return walkingBeast(root, body, blue, frost, true)
  },
}

// A pair on the crags can be called home. No combat state or health bars.
export function kid(parent, x, y, z, yaw) {
  const root = group(parent, x, y, z), body = group(root), m = new Cut()
  root.rotation.y = yaw
  root.scale.setScalar(0.69)
  fleece(m, true)
  for (const d of [-1, 1]) for (const k of [-1, 1]) {
    m.tube(d * 0.3, 0.01, k * 0.42, 0.073, 0.67, horn, 6, 0.106)
    m.tube(d * 0.3, 0.29, k * 0.42, 0.109, 0.31, frost, 6, 0.139)
  }
  m.mesh(body)
  shadow(root, 0, 0, 1.65)
  return { root, body }
}
