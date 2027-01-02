import { Cut, gold, group, ink } from '../paper.js'
import { statsOf } from '../behaviors/shared.js'
import { facePath } from './shared.js'

const white = '#fcf7e6', frost = '#b0e5fa', dusk = '#343469', navy = '#202044', blue = '#398bb1'

// Two luminous, dark-edged flight feathers, one primed under each wing.
export function quill(parent) {
  const m = new Cut()
  m.blade([0, -0.45, 0], [0, 0.54, 0], 0.19, navy)
  m.blade([0, -0.42, 0.04], [0, 0.46, 0.04], 0.14, '#fa5c31')
  m.beam([0, -0.53, 0.09], [0, 0.38, 0.09], 0.028, '#ffdd75', 5)
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++)
    m.blade([0, -0.17 + i * 0.14, 0.09], [d * 0.17, -0.29 + i * 0.14, 0.09], 0.04, white)
  const mesh = m.mesh(parent, 0, 0, 0, 'light', false)
  mesh.rotation.x = -0.56
  return mesh
}

function mask(body) {
  const head = group(body, 0, 0.38, 0.14), m = new Cut(), eyes = new Cut()
  m.rings(0, 0, 0, [[-0.38, 0.27], [-0.13, 0.61, 0.43], [0.26, 0.55, 0.39], [0.43, 0.28]], 10, [frost, navy, white])
  for (const d of [-1, 1]) {
    const at = (x, y, z) => [d * x, y, z]
    m.blade(at(0.16, 0.12, 0), at(0.69, 0.67, -0.15), 0.18, white)
    m.blade(at(0.36, 0.22, 0.09), at(0.59, 0.55, 0), 0.07, blue)
    m.beam(at(0.22, 0.03, 0.27), at(0.24, 0.01, 0.47), 0.314, white, 9, 0.27)
    m.beam(at(0.21, 0.036, 0.45), at(0.22, 0.02, 0.5), 0.2, navy, 9)
    eyes.beam(at(0.22, 0.02, 0.5), at(0.22, 0.02, 0.52), 0.143, '#ffab28', 10)
    eyes.beam(at(0.2, 0.03, 0.52), at(0.2, 0.03, 0.54), 0.089, ink, 9)
    eyes.beam(at(0.18, 0.075, 0.54), at(0.18, 0.075, 0.55), 0.027, white, 6)
    m.blade(at(0.01, 0.1, 0.55), at(0.61, 0.36, 0.26), 0.105, frost, at(0, 0.01, 0.1))
    m.blade(at(0.08, -0.26, 0.41), at(0.59, -0.15, 0.29), 0.11, white)
  }
  m.beam([0, -0.05, 0.51], [0, -0.26, 0.59], 0.116, '#ff8a20', 5, 0.012)
  m.blade([0, 0.12, 0.47], [0, 0.41, 0.29], 0.12, white, [0, 0.02, 0.067])
  m.mesh(head)
  eyes.mesh(head, 0, 0, 0, 'light')
  return head
}

function wing(body, side) {
  const joint = group(body, side * 0.35, 0.15, 0), m = new Cut()
  const at = (x, y, z) => [side * x, y, z]
  // Overlapping primary feathers spread out behind the shorter white coverts.
  for (let i = 0; i < 6; i++) {
    const end = at(1.58 - i * 0.17, 0.52 - i * 0.218, -0.36 - i * 0.055)
    m.blade(at(0, 0.01, 0), end, 0.235, i % 2 ? dusk : navy)
    m.blade(at(0.18, 0.05, 0.06), end.map((v, j) => j === 2 ? v + 0.08 : v * 0.85), 0.161, i % 2 ? blue : frost)
    m.blade(at(0, 0.02, 0.1), at(1.06 - i * 0.12, 0.48 - i * 0.171, -0.11), 0.152, white)
  }
  m.mesh(joint)
  const shot = quill(body)
  return (flap, open, span) => {
    joint.rotation.z = side * flap
    joint.rotation.y = side * (0.46 - open * 0.59)
    shot.visible = open > 0
    shot.position.set(side * span, -0.25, 0.03)
    shot.rotation.z = side * (0.57 - open * 0.45)
    shot.scale.setScalar(open)
  }
}

export const snowquill = {
  placeWarning(f, ring) {
    if (!f.sight || f.wind <= 0) return false
    ring.position.set(f.sight.x, f.sight.y + 0.09, -f.sight.s)
    return true
  },
  face: (f, p) => facePath(f.direction, f, p),
  barHeight: () => 2.65,
  shadow: 1.85,
  build(root, body, m) {
    m.rings(0, 0, 0, [[-0.61, 0.19], [-0.25, 0.45], [0.13, 0.48], [0.41, 0.22]], 9, [dusk, frost, white])
    const head = mask(body), wings = [-1, 1].map(d => wing(body, d))
    for (let i = -2; i <= 2; i++) m.blade([0, -0.17, -0.16], [i * 0.25, -0.75 + Math.abs(i) * 0.09, -0.86], 0.18, i % 2 ? blue : white)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        m.blade([d * 0.1, -0.13 - j * 0.14, 0.48 - j * 0.034], [d * 0.31, -0.07 - j * 0.13, 0.36 - j * 0.03], 0.064, dusk)
        m.blade([d * (0.13 + j * 0.08), -0.42, 0.13], [d * (0.13 + j * 0.1), -0.67, 0.24], 0.047, gold)
      }
    }
    return (f, dt, t, reduce) => {
      const stats = statsOf(f), ready = f.wind > 0
      const open = ready ? Math.min(1, 0.18 + 1.1 * (1 - f.wind / stats.windup)) : 0
      const beat = reduce ? 0 : Math.sin(t * 8 + f.x * 0.2)
      body.position.y = 1.26 + (1 - open) * 0.092 * beat
      body.rotation.z = f.flash > 0 ? 0.21 : 0
      head.rotation.z = ready || reduce ? 0 : Math.sin(t * 2.4) * 0.13
      head.rotation.x = -0.15 + open * 0.18
      const release = Math.max(0, 1 - (stats.cooldown - (f.cd ?? 0)) / 0.19)
      const flap = (0.13 + 0.54 * beat) * (1 - open) + 0.47 * open - release * 0.92
      for (const move of wings) move(flap, open, stats.wing)
    }
  },
}
