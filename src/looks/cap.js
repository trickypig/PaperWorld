import { Cut, cream, gold, ink, TAU } from '../paper.js'
import { tuning } from '../tuning.js'
import { faceKnight } from './shared.js'

function build(root, shape, body) {
  const cap = new Cut(), feet = []
  body.rings(0, 0, 0, [
    [0.15, 0.26], [0.38, 0.42], [0.75, 0.31], [1.03, 0.42],
  ], 9, ['#b45b37', '#ffcc80', cream])
  body.rings(0, 0, 0.2, [[0.48, 0.18], [0.7, 0.29], [0.89, 0.22]], 8, ink)
  body.beam([0, 0.59, 0.38], [0, 0.59, 0.56], 0.075, '#ff6430', 8, 0.12)
  body.beam([0, 0.59, 0.55], [0, 0.59, 0.57], 0.075, ink, 8)
  for (const s of [-1, 1]) {
    body.blade([s * 0.045, 0.69, 0.5], [s * 0.21, 0.81, 0.41], 0.045, gold)
    body.blade([s * 0.24, 0.59, 0], [s * 0.62, 0.35, 0.25], 0.14, '#ff7834')
    const foot = new Cut()
    foot.rings(0, 0, 0.06, [[0, 0.15, 0.23], [0.13, 0.17, 0.24], [0.24, 0.08]], 6, '#632038')
    feet.push(foot.mesh(shape, s * 0.19, 0.04, 0))
  }
  cap.rings(0, 0, 0, [
    [-0.05, 0.34], [0.07, 0.86], [0.15, 0.9], [0.52, 0.56], [0.68, 0.19, 0.19, -0.09],
  ], 12, ['#ff9630', cream, '#f44421', '#b51935'])
  for (let j = 0; j < 12; j++) {
    const a = j * TAU / 12, x = Math.sin(a), z = Math.cos(a)
    cap.beam([x * 0.39, -0.05, z * 0.39], [x * 0.84, 0.07, z * 0.84], 0.024, gold, 4)
    const r = j % 2 ? 0.62 : 0.75
    cap.beam([x * r, 1 - r, z * r], [x * (r + 0.042), 1.08 - r, z * (r + 0.042)], j % 2 ? 0.103 : 0.056, cream, 6)
  }
  const hat = cap.mesh(shape, 0, 0.93, 0)
  return (f, dt, t, reduce) => {
    const step = reduce ? 0 : Math.sin(f.walked * 6)
    const puff = Math.max(0, f.wind / tuning.enemies.cap.windup)
    const swell = puff ? 1 - puff : 0
    shape.rotation.z = f.flash > 0 ? 0.2 : step * 0.09
    shape.position.y = Math.abs(step) * 0.083
    hat.scale.setScalar(1 + 0.32 * swell)
    hat.position.y = 0.93 + swell * 0.23 + (reduce ? 0 : 0.035 * Math.sin(t * 4))
    hat.rotation.x = 0.12 - swell * 0.42
    feet.forEach((foot, i) => {
      const stride = i ? step : -step
      foot.position.z = stride * 0.18
      foot.position.y = 0.04 + Math.max(0, stride) * 0.13
    })
  }
}

export const cap = {
  warning: 'none',
  build,
  face: (f, p) => (f.wind > 0 ? Math.PI - f.aim : faceKnight(f, p)),
}
