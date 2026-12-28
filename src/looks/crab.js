import { Cut, cream, gold, ink } from '../paper.js'
import { tuning } from '../tuning.js'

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

export const crab = {
  shadow: 2.5,
  build: (root, shape, m) => quartzCrab(shape, m, false),
}
