import { Cut, cream, gold, ink, TAU } from './paper.js'
import { tuning } from './tuning.js'

export function cinderCap(shape, body) {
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

export function quartzCrab(shape, body, king) {
  const shell = king ? '#7a2567' : '#155567'
  const edge = king ? gold : '#54e3da'
  const legs = [], claws = []
  body.rings(0, 0, 0, [
    [0.26, 0.43, 0.35], [0.48, 0.81, 0.59], [0.58, 0.84, 0.61], [0.89, 0.65, 0.49], [1, 0.38],
  ], 9, [ink, edge, shell, '#42204c'])
  // A fan of geodes grows out of the shell. The king has a taller, gold-banded crest.
  for (let j = -2; j <= 2; j++) {
    const h = (king ? 1.22 : 0.9) - Math.abs(j) * 0.2
    body.rings(j * 0.24, 0.78, -0.12, [
      [0, 0.18], [h * 0.58, 0.19, 0.16, j * 0.07], [h * 0.65, 0.18, 0.15, j * 0.08],
      [h, 0.005, 0.005, j * 0.14],
    ], 5, ['#803ac8', edge, '#f2aeff'])
  }
  for (const s of [-1, 1]) {
    body.beam([s * 0.28, 0.67, 0.35], [s * 0.32, 0.96, 0.54], 0.09, shell)
    body.tube(s * 0.32, 0.87, 0.54, 0.145, 0.23, ink, 7)
    body.box(s * 0.32, 0.98, 0.68, 0.16, 0.081, 0.04, gold, s * 0.29)
    for (let j = 0; j < 3; j++) {
      const limb = new Cut(), spread = (j - 1) * 0.32
      const knee = [s * 0.52, 0.16, spread * 0.65]
      limb.beam([0, 0, 0], knee, 0.105, shell, 5, 0.145)
      limb.beam(knee, [s * 0.71, -0.46, spread], 0.138, edge, 5, 0.016)
      legs.push(limb.mesh(shape, s * 0.55, 0.52, spread))
    }
    const claw = new Cut()
    claw.beam([0, 0, 0], [s * 0.36, 0.02, 0.46], 0.11, ink, 6, 0.18)
    claw.rings(s * 0.4, 0, 0.61, [[-0.22, 0.16], [0.03, 0.34], [0.32, 0.22]], 7, [shell, edge])
    for (const jaw of [-1, 1]) {
      claw.beam([s * 0.4 + jaw * 0.14, 0.09, 0.77], [s * 0.35 + jaw * 0.07, 0.19, 1.25],
        0.145, jaw === s ? edge : cream, 5, 0.015)
    }
    claws.push(claw.mesh(shape, s * 0.54, 0.53, 0.31))
  }
  return (f, dt, t, reduce) => {
    const lift = f.wind > 0 ? 1 - f.wind / tuning.enemies[f.type].windup : 0
    const hit = Math.max(0, 1 - (f.swipeAge ?? 1) / 0.32)
    shape.rotation.z = f.flash > 0 ? 0.09 : 0
    shape.position.y = lift * 0.12 - hit * 0.13
    for (const claw of claws) claw.rotation.x = -lift * 1.35 + hit * 0.27
    legs.forEach((leg, j) => {
      const phase = f.walked * 5 + (j % 2) * Math.PI
      leg.rotation.y = reduce ? 0 : Math.sin(phase) * 0.37
      leg.position.y = 0.52 + (reduce ? 0 : Math.max(0, Math.cos(phase)) * 0.147)
    })
  }
}
