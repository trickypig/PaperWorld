import { PointLight } from 'three'
import { Cut, TAU, choose, glow, gold, group, random } from '../../paper.js'
import { bucket, cable } from '../west/oreCable.js'
import { brass, receding, rubble, starlight, turquoise } from '../oldQuarry/stone.js'
import { cache, clamp, drop, fences, railLength } from './layout.js'
import { basin, terraces } from './terraces.js'
import { twinkles } from './twinkles.js'
import { caps, grotto } from './grotto.js'

const timber = '#6c3936', iron = '#3a2a41'

// Only the return line is still turning. The lift itself waits on the south lip.
export function machinery(parent, r) {
  const lift = group(parent), m = new Cut()
  for (let j = -5; j <= 5; j++) m.box(j * 0.45, 0.06, 0, 0.42, 0.11, 3, j % 2 ? '#a56447' : '#b17351')
  for (const k of [-1, 1]) {
    m.box(k * 2.32, 1.68, 0.77, 0.37, 3.6, 0.47, turquoise)
    for (const h of [0.42, 2.85]) m.box(k * 2.32, h, 0.77, 0.52, 0.32, 0.58, brass)
    m.beam([k * 2.32, 2.1, 0.77], [k * 1.1, 3.3, 0.77], 0.13, timber, 4)
    m.beam([k * 2.32, 3.3, 0.77], [k * 3, 0.08, -2], 0.17, timber, 4)
  }
  m.box(0, 3.48, 0.77, 5.44, 0.49, 0.58, turquoise)
  m.mesh(lift)
  const gear = new Cut()
  for (let j = 0; j < 16; j++) {
    const angle = j * TAU / 16, u = Math.cos(angle), v = Math.sin(angle)
    gear.box(1.2 * u, 1.2 * v, 0, 0.43, 0.3, 0.31, brass, angle)
    gear.box(1.05 * u, 1.05 * v, 0, 0.23, 0.46, 0.36, iron, angle)
    if (j % 2 === 0) gear.beam([0, 0, 0], [u, v, 0], 0.11, turquoise, 5)
  }
  gear.beam([0, 0, -0.4], [0, 0, 0.28], 0.36, brass, 9)
  gear.beam([0, 0, 0.28], [0, 0, 0.37], 0.19, iron, 6)
  const wheel = gear.mesh(lift, -3.25, 3.4, -1.7)
  const rope = new Cut()
  rope.beam([-12.25, 3.4, -1.7], [-11.32, 3.4, 0.77], 0.14, iron)
  rope.beam([-12.25, 3.4, -1.7], [-12.25, 0, -3.6], 0.17, timber, 5)
  const line = cable(rope, [[-12.25, 4.6, -1.7], [-20, 9, -8], [-25, 14, -16]], 0.75)
  rope.mesh(parent, 9)
  for (let j = 0; j < 3; j++) {
    const load = bucket(parent, r)
    load.position.set(...line(0.16 + j * 0.25))
    load.position.x += 9
    load.scale.setScalar(1.75)
  }
  return t => { wheel.rotation.z = -t * 0.64 }
}

function outcrops(parent, r) {
  const m = new Cut(), light = new Cut()
  // Tall fluted ore, split open like a folded paper fan.
  function bloom(x, h, s, size) {
    for (let i = -2; i <= 2; i++) {
      const y = size * (1 - Math.abs(i) * 0.18) * (0.85 + r() * 0.4), d = y * 0.19
      const u = x + i * 0.31 * size, tip = y * 0.36 * i
      const color = choose(r, [brass, '#f8973e', '#fbb54c', '#fcc770'])
      m.rings(u, h, -s, [[0, d], [y * 0.72, d, d, tip * 0.72], [y, 0.012, 0.012, tip]], 5, [color, starlight])
      light.blade([u, h, -s + d], [u + tip * 0.72, h + y * 0.72, -s + d], d * 0.19, '#fff9c5')
    }
    glow(parent, x, h + size * 0.42, -s + 0.7, size * 3.2)
  }
  for (const [x, s, level, size] of [[-10, 6.65, 0, 1.53], [10.4, 2, 1, 1.3], [12, 11, 1, 1.44],
    [9.4, 20.45, 1, 1.68], [19.3, 19.9, 1, 1.55], [-10, 15.55, 2, 1.24],
    [-12, 25, 2, 1.7], [-10, 34.47, 2, 2.17], [10.6, 30, 3, 1.55]]) {
    bloom(x, -level * drop, s, size)
    const lamp = new PointLight('#ffac54', 10, 9, 1.6)
    lamp.position.set(x, -level * drop + 1.5, -s)
    parent.add(lamp)
    for (let j = 0; j < 6; j++)
      rubble(m, r, x + (r() - 0.5) * 2.3, -level * drop, -s + r() * 0.6, 0.18 + r() * 0.32, receding)
  }
  // A low rope marks the climb back to the Shaded Cut.
  for (const x of [-11.1, -6.9]) {
    m.box(x, 0.59, 0, 0.32, 1.25, 0.32, timber)
    light.box(x, 1.13, 0, 0.34, 0.16, 0.34, brass)
  }
  cable(light, [[-11.1, 0.95, 0], [-6.9, 0.95, 0]], 0.2)
  // One stranded length of the old safety line per turn.
  for (const [x, s, level] of fences) {
    const y = -level * drop
    for (let j = 0; j < 4; j++) {
      const z = -s - j * railLength / 3
      m.box(x, y + 0.57, z, 0.21, 1.17, 0.21, timber)
      light.box(x, y + 1.08, z, 0.28, 0.21, 0.28, brass)
      if (j) cable(light, [[x, y + 0.91, z], [x, y + 0.91, z + railLength / 3]], 0.22)
    }
  }
  for (const x of [12.2, 15]) {
    for (const k of [-1, 1]) {
      const z = -cache.s + k * 1.48
      m.box(x, -drop + 0.21, z, 0.29, 0.45, 0.27, timber)
      for (let j = -1; j <= 1; j++) m.box(x, -drop + 0.065, z - k * (0.7 + j * 0.4), 0.51, 0.07, 0.22, gold, 0, 0, 0.5)
    }
  }
  // The last outcrops are already home to a few of the grotto's mushrooms.
  for (const [x, s] of [[-11.6, 27], [-11, 30], [-7.2, 34.3]]) caps(m, light, r, x, -drop * 2, -s, 1.25)
  m.mesh(parent)
  light.mesh(parent, 0, 0, 0, 'light')
}

function mite(parent) {
  const g = group(parent), body = new Cut()
  body.rings(0, 0, 0, [[0, 0.22], [0.27, 0.31], [0.42, 0.21]], 7, gold)
  body.rings(0, 0.4, 0, [[0, 0.2], [0.11, 0.12], [0.14, 0.04]], 7, starlight)
  for (const k of [-1, 1]) {
    body.tube(k * 0.13, 0.17, 0.25, 0.047, 0.12, iron, 5)
    for (const z of [-0.17, 0.17]) body.beam([0, 0.18, z], [k * 0.36, -0.03, z], 0.058, brass, 4)
  }
  body.mesh(g, 0, 0, 0, 'light')
  glow(g, 0, 0.41, 0, 1.86)
  return (pit, reduce, gone) => {
    g.visible = !gone && pit.mite < 1
    const t = pit.mite, jump = clamp((t - 0.43) * 3)
    g.position.set(8.1 + t * 9.2, -drop + 0.1 + 4.8 * jump * (1 - jump), -cache.s + 2.25 * (1 - t))
    if (!reduce) {
      g.position.y += Math.abs(Math.sin(pit.time * 15)) * 0.12
      g.rotation.z = Math.sin(pit.time * 12) * 0.18
    }
  }
}

export function pitScenery(parent) {
  const r = random(4608)
  basin(parent, r)
  terraces(parent, r)
  outcrops(parent, r)
  // Cool light from the shafts falls across the otherwise dark paths.
  for (const [x, y, s] of [[0, 1, 5], [0, -3, 18], [0, -8, 32], [9, -10, 40]]) {
    const lamp = new PointLight(s === 40 ? '#4aefde' : '#a1bdff', 17, 11, 1.55)
    lamp.position.set(x, y, -s)
    parent.add(lamp)
  }
  const run = mite(parent), mouth = grotto(parent, r), sparkle = twinkles(parent, r)
  return (s, dt, x, reduce, hero, p) => {
    const pit = hero.pit
    sparkle(dt, pit.pulse, reduce)
    run(pit, reduce, p.flags['46chest'])
    mouth(pit, reduce)
  }
}
