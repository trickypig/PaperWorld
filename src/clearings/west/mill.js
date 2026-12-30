import { Cut, TAU, choose, cream, gold, red } from '../../paper.js'
import { oak, sack, wood } from './farm.js'

// The façade faces the millrace. The flume runs above the bank to the rim. Call `work` each frame to
// turn the wheel once the mill is mended.
export function mill(parent, r) {
  const m = new Cut(), wall = '#ffe1ab', dark = '#432536'
  for (const [x, w, h, z] of [[-5, 3.9, 6.5, -12], [1, 2.2, 7.35, -12.4]]) {
    m.box(x, h / 2, z - 3, w * 2, h, 6, wall)
    m.box(x, 0.5, z - 3, w * 2 + 0.2, 1, 6.1, '#816266')
    for (const y of [1, 3.25, 5.7, h]) m.box(x, y, z - 3, 2 * w + 0.26, 0.2, 6.3, wood)
    m.triangle([x - w, h, z], [x + w, h, z], [x, h + 2.5, z], wall)
    for (const side of [-1, 1]) {
      for (const offset of [0.42, 0.98]) m.box(x + side * w * offset, h / 2, z, 0.18, h, 0.32, wood)
      m.beam([x, h + 2.6, z + 0.5], [x + side * (w + 0.5), h - 0.13, z + 0.5], 0.18, wood, 4)
      for (let row = 0; row < 7; row++) {
        const a = Math.atan2(2.6, w + 0.5), f = (row + 0.5) / 7
        for (let j = 0; j < 10; j++)
          m.box(x + side * (w + 0.5) * f, h + 2.6 * (1 - f) + r() * 0.05, z + 0.15 - j * 0.7,
            Math.hypot(w + 0.5, 2.6) / 7 + 0.14, 0.18, 0.72,
            choose(r, ['#386659', '#548052', '#718b49', '#33645a']), -side * a * 0.88)
      }
      for (const y of [2.1, 4.46]) {
        const u = x + side * w * 0.7
        m.box(u, y, z + 0.07, 1, 1.4, 0.18, dark)
        for (const dx of [-0.19, 0.19])
          for (const dy of [-0.27, 0.27]) m.box(u + dx, y + dy, z + 0.18, 0.31, 0.46, 0.07, gold)
      }
    }
    m.box(x, h + 0.6, z, 0.23, 3.5, 0.28, wood)
    m.box(x, h + 2.64, z - 3, 0.32, 0.22, 7.2, dark)
  }
  // Loading bay, loft hoist and hanging flour sack.
  m.box(1, 1.38, -12.23, 1.7, 2.8, 0.26, dark)
  m.box(1, 6.44, -12.23, 1.45, 1.47, 0.26, dark)
  m.box(1, 7.21, -11.4, 0.26, 0.29, 3.5, wood)
  // Hoisted clear of a knight on the dock.
  m.tube(1, 5.5, -9.96, 0.036, 1.67, '#e6ab54')
  sack(m, 1, 4.69, -9.96)
  for (let j = 0; j < 10; j++) m.box(-0.9 + j * 0.43, 0.31, -11.57, 0.41, 0.22, 1.6, oak)
  // The boards in front of the door stay clear.
  for (const [x, y] of [[-0.8, 0.42], [-0.12, 0.42], [-0.46, 1.1]]) sack(m, x, y, -11.72)
  // Leave the cellar arch visible between the two supports by the plank.
  for (const x of [-19, -16, -13.5, -8.8, -7]) {
    m.box(x, 3.2, -10.81, 0.39, 6.4, 0.42, wood)
    m.beam([x, 4.6, -10.8], [x + 1.31, 6.2, -10.8], 0.15, oak, 4)
  }
  m.box(-13.55, 6.25, -10.55, 13, 0.37, 1.14, wood)
  m.box(-13.55, 6.51, -10.55, 13, 0.2, 0.97, '#5edce1')
  for (const z of [-11.1, -10]) m.box(-13.55, 6.48, z, 13, 0.42, 0.14, oak)
  m.mesh(parent)
  // Two laminated rims, paddle boards and an axle.
  const turning = new Cut(), hub = [-4.9, 2.88]
  const at = (a, radius, z) => [radius * Math.sin(a), radius * Math.cos(a), z]
  for (let i = 0; i < 20; i++) {
    const a = TAU * i / 20
    for (const z of [-11.22, -9.93]) {
      turning.box(...at(a, 2.78, z), 0.93, 0.26, 0.21, wood, -a)
      turning.box(...at(a, 2.78, z + 0.12), 0.1, 0.1, 0.07, gold, -a)
    }
    turning.box(...at(a, 2.97, -10.58), 0.13, 0.54, 1.6, oak, -a)
    if (i % 2 === 0) turning.beam(at(a, 0, -10.1), at(a, 2.77, -10.1), 0.15, oak, 4)
  }
  turning.beam(at(0, 0, -12), at(0, 0, -9.58), 0.54, dark, 12)
  turning.beam(at(0, 0, -9.6), at(0, 0, -9.49), 0.38, gold, 10)
  const wheel = turning.mesh(parent, ...hub)
  wheel.name = 'wheel'
  // The prize sash, from the loading window to the hub.
  const silk = new Cut()
  silk.beam([1, 6.62, -11.98], [-4.7, 2.84, -9.7], 0.16, red, 4)
  silk.box(-4.9, 2.88, -9.42, 1.25, 0.28, 0.08, red, -0.29)
  silk.box(-5.34, 1.45, -9.42, 0.29, 3, 0.08, red, -0.13)
  const sash = silk.mesh(parent)
  sash.name = 'sash'
  // Strands on the upstream side leave the spokes visible.
  const water = new Cut()
  for (let i = 0; i < 10; i++) {
    const x = -7.35 + r() * 0.65, z = -10.8 + r()
    water.beam([-7.11, 6.54, z], [x, 5.2, z], 0.104, '#96ecdf', 4)
    water.beam([x, 5.2, z], [x - 0.68, -0.18, z], 0.105, choose(r, ['#63c6d5', '#b7f2e9', '#49b8ca']), 4)
  }
  water.mesh(parent)
  const spray = new Cut()
  for (let j = 0; j < 30; j++)
    spray.tube(r() * 1.65 - 0.8, r() ** 3, r() - 0.5, r() * 0.13 + 0.04, 0.13, j % 3 ? '#e7fff2' : cream, 5)
  const foam = spray.mesh(parent, -7.74, -0.18, -10.12)
  let time = 0
  return {
    work(done, dt, reduce) {
      if (!reduce) time += dt
      sash.visible = !done
      if (done && !reduce) wheel.rotation.z += dt * 0.7
      foam.scale.y = (0.88 + Math.sin(14 * time) * 0.24) * (done ? 1.7 : 1)
    },
  }
}
