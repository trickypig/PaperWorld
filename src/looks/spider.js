import { Cut, TAU, cream, gold, ink } from '../paper.js'
import { stride, pawStep } from '../gait.js'
import { statsOf } from '../behaviors/shared.js'
import { crystal, iceShot } from './ice.js'

// The same scalloped net flies face-on and drapes from the knight's waist to the ground.
export function silk(parent, trapped = false) {
  const m = new Cut()
  const point = (i, r) => {
    const a = (i * TAU) / 8
    return trapped
      ? [Math.sin(a) * r, 0.1 + (1.24 - r) * 0.9, Math.cos(a) * r]
      : [Math.sin(a) * r, Math.cos(a) * r, 0]
  }
  for (let i = 0; i < 8; i++) {
    m.beam(point(i, trapped ? 0.38 : 0), point(i, trapped ? 1.24 : 0.51), 0.021, '#ffffff', 4)
    for (const r of trapped ? [0.52, 0.81, 1.09] : [0.21, 0.42]) {
      const mid = point(i + 0.5, r * 0.83)
      m.beam(point(i, r), mid, 0.017, '#befaff', 4)
      m.beam(mid, point(i + 1, r), 0.017, '#befaff', 4)
    }
  }
  return m.mesh(parent, 0, 0, 0, 'light', false)
}

function build(root, body, shell, icy = false) {
  const leg = icy ? '#245e94' : '#432049', band = icy ? '#99faff' : gold
  if (icy) {
    crystal(shell, 0, 0.39, -0.46, 0.23, 0.91)
    for (const d of [-1, 1]) {
      crystal(shell, d * 0.29, 0.27, -0.61, 0.18, 0.68, d * 0.23)
      crystal(shell, d * 0.37, 0.17, -0.23, 0.14, 0.47, d * 0.28)
    }
  }
  shell.rings(0, 0, -0.42, [
    [-0.26, 0.25], [0.12, 0.57, 0.62], [0.39, 0.47, 0.51], [0.57, 0.23, 0.32],
  ], 8, icy ? ['#153056', '#267da3', '#7bdded'] : [ink, '#492452', '#823460'])
  shell.rings(0, 0, 0.33, [
    [-0.23, 0.26], [0.02, 0.46, 0.43], [0.27, 0.32, 0.31], [0.33, 0.13],
  ], 8, icy ? ['#0e1f47', '#103657', '#53b4df'] : [ink, '#322039', '#48274e'])
  for (const side of [-1, 1]) {
    shell.blade([0, 0.59, -0.16], [0.38 * side, 0.46, -0.68], 0.1, band, [0, 0.06, 0], [0, 1, 0])
    shell.blade([0.16 * side, -0.04, 0.7], [0.09 * side, -0.31, 0.84], 0.081, cream, [0.05 * side, 0, 0.09])
    for (const [x, y, z, r] of [[0.13, 0.1, 0.7, 0.1], [0.3, 0.12, 0.58, 0.054], [0.22, 0.23, 0.59, 0.04]]) {
      shell.beam([side * x, y, z - 0.09], [side * x, y, z + 0.04], r, icy ? '#ffbc26' : '#ff422d', 6)
    }
  }
  const shot = icy ? iceShot(body) : silk(body)
  shot.position.set(0, -0.05, 0.94)

  // Alternate sets of four feet. Each knee folds above the line from hip to foot.
  const legs = []
  const thigh = 0.71,
    shin = 0.97
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const upper = new Cut(),
        lower = new Cut()
      upper.tube(0, 0, 0, 0.079, thigh, leg, 5, 0.104)
      lower.tube(0, 0, 0, 0.109, shin, icy ? '#183c68' : ink, 5, 0.012)
      lower.tube(0, 0.09, 0, 0.104, 0.07, band, 5, 0.099)
      if (icy) lower.tube(0, 0.46, 0, 0.068, 0.51, '#63e6ff', 5, 0.011)
      const hip = upper.mesh(root, side * 0.26, 0.6, (i - 1.5) * 0.2)
      hip.rotation.order = 'YXZ'
      const knee = lower.mesh(hip, 0, thigh)
      legs.push({ hip, knee, i, side, offset: (i % 2 === 0) === (side > 0) ? 0 : 0.5 })
    }
  }
  let lastDistance = 0,
    weight = 0
  return (f, dt, t, reduce) => {
    weight = f.walked > lastDistance ? Math.min(1, weight + dt * 12) : Math.max(0, weight - dt * 9)
    lastDistance = f.walked
    const stats = statsOf(f)
    const wind = f.wind > 0 ? Math.max(0, 1 - f.wind / (f.spitting ? stats.web.windup : stats.windup)) : 0
    body.position.y = 0.6 + (reduce ? 0 : 0.024 * Math.sin(t * 5))
    body.rotation.x = -wind * (f.spitting ? 0.42 : 0.23)
    body.rotation.z = f.flash > 0 ? 0.23 : 0
    shot.visible = !!f.spitting
    shot.scale.setScalar(0.2 + 1.2 * wind)
    if (icy && !reduce) shot.rotation.z = wind * Math.PI * 0.67
    for (const { hip, knee, i, side, offset } of legs) {
      const step = pawStep((f.walked / stride + offset) % 1)
      const x = side * (i === 0 || i === 3 ? 0.69 : 1.05)
      const z = (i - 1.5) * 0.58 + step.reach * weight
      const drop = 0.56 - step.lift * weight - (i === 3 ? 0.43 * wind : 0)
      const reach = Math.hypot(x, z)
      const bend = Math.acos((reach ** 2 + drop ** 2 - thigh ** 2 - shin ** 2) / (2 * thigh * shin))
      hip.rotation.y = Math.atan2(x, z)
      hip.rotation.x = Math.atan2(reach, -drop) - Math.atan2(shin * Math.sin(bend), thigh + shin * Math.cos(bend))
      knee.rotation.x = bend
    }
  }
}

export const spider = {
  build,
  // A web flies too far for a circle on the ground to warn of it.
  placeWarning: (f) => f.wind > 0 && !f.spitting,
}

export const iceSpider = {
  ...spider,
  build: (root, body, shell) => build(root, body, shell, true),
}
