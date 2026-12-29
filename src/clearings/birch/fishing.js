import { Cut, cream, gold, group, red, TAU } from '../../paper.js'
import { badger } from '../../actors/villagers.js'
import { angler, cart, water } from './layout.js'

const oak = '#8b4a32', timber = '#572c32'

function creel(m, x, y, z) {
  m.tube(x, y, z, 0.33, 0.51, '#aa5b2d', 9, 0.41)
  for (let i = 0; i < 4; i++) m.tube(x, y + i * 0.14, z, 0.36 + i * 0.023, 0.05, '#ecaa50', 9)
  m.tube(x, y + 0.5, z, 0.32, 0.02, timber, 9)
  for (const side of [-1, 1])
    m.blade([x, y + 0.4, z], [x + side * 0.18, y + 0.96, z + 0.08], 0.1, '#87d0b8')
}

function wagon(parent) {
  const g = group(parent, cart.x, 0, -cart.s), m = new Cut()
  g.rotation.y = 0.21
  m.box(0, 0.64, 0, 2.86, 0.18, 1.54, timber)
  for (const side of [-1, 1]) {
    m.box(1.87, 0.5, side * 0.52, 2, 0.12, 0.14, oak, -0.22)
    for (let j = 0; j < 3; j++)
      m.box(0, 0.76 + 0.2 * j, side * 0.75, 2.93, 0.18, 0.14, j === 1 ? '#b36333' : oak)
    for (const x of [-1.28, 1.28]) m.box(x, 1.24, side * 0.76, 0.13, 1.98, 0.14, timber)
    const z = side * 0.99
    const rim = j => [-0.2 + 0.69 * Math.sin(j * TAU / 12), 0.73 + 0.69 * Math.cos(j * TAU / 12), z]
    for (let i = 0; i < 12; i++) {
      m.beam(rim(i), rim(i + 1), 0.102, timber, 6)
      m.beam([-0.2, 0.73, z], rim(i), 0.051, '#c68441', 5)
    }
    m.beam([-0.2, 0.73, 0], [-0.2, 0.73, z * 1.21], 0.155, gold, 8)
    creel(m, side * 0.7, 0.74, 0.1)
  }
  // Striped oiled-cloth cover, open at both ends.
  for (let j = 0; j < 9; j++) {
    const x = -1.53 + j * 0.34, color = j % 2 ? cream : '#217671'
    const p = (k, u) => [x + u, 2.02 + 0.82 * Math.sin(k * Math.PI / 8), 1.01 * Math.cos(k * Math.PI / 8)]
    for (let i = 0; i < 8; i++) m.quad(p(i, 0), p(i, 0.34), p(i + 1, 0.34), p(i + 1, 0), color)
    m.triangle(p(0, 0), p(0, 0.34), [x + 0.17, 1.76, 1.04], color)
  }
  m.mesh(g)
}

export function fishing(parent) {
  wagon(parent)
  const m = new Cut()
  for (let j = 0; j < 9; j++)
    m.box(-3.66 - j * 0.04, -0.058, -12.59 - j * 0.31, 2.49, 0.14, 0.294, j % 2 ? '#b77342' : '#cc8950')
  for (const s of [12.55, 15]) m.tube(-2.7, water, -s, 0.135, 3.33, timber, 7)
  creel(m, -3.72, 0, -12.85)
  const body = badger(parent, '#208583')
  body.position.set(angler.x, 0.03, -angler.s)
  body.rotation.y = 0.87
  const hat = new Cut()
  hat.rings(0, 1.41, 0, [[0, 0.78], [0.09, 0.77], [0.42, 0.25], [0.5, 0.1]], 10,
    ['#ae6235', '#ffcb62', '#ec9f37'])
  hat.tube(0, 1.62, 0, 0.61, 0.085, red, 10, 0.47)
  hat.blade([-0.3, 1.67, 0.3], [-0.74, 2.08, 0.3], 0.1, cream)
  hat.mesh(body)
  const tip = [-1.16, 2.25, -12.32]
  m.beam([-3.27, 0.33, -13.11], [-2.35, 1.69, -12.77], 0.051, '#844228', 6, 0.035)
  m.beam([-2.35, 1.69, -12.77], tip, 0.035, '#bb7133', 6, 0.018)
  m.beam(tip, [-1.16, water + 0.15, -12.32], 0.012, cream, 4)
  m.mesh(parent)
  const b = new Cut()
  b.tube(0, 0, 0, 0.14, 0.14, cream, 8)
  b.tube(0, 0.14, 0, 0.14, 0.19, red, 8, 0.053)
  const bobber = b.mesh(parent, tip[0], water, tip[2])
  const ripple = new Cut()
  for (let i = 0; i < 20; i++) {
    const at = j => [Math.sin(j * TAU / 20), 0, Math.cos(j * TAU / 20)]
    ripple.beam(at(i), at(i + 1), 0.031, '#aff6ea', 4)
  }
  const ring = ripple.mesh(parent, tip[0], water + 0.055, tip[2], undefined, false)
  return t => {
    const phase = (t / 3.5) % 1
    bobber.position.y = water + 0.044 + Math.sin(t * 4) * 0.038 - 0.13 * Math.max(0, 1 - 12 * phase)
    ring.scale.setScalar(0.18 + phase * 0.61)
    ring.visible = phase < 0.84
    body.rotation.x = 0.06 + 0.044 * Math.sin(t * 1.6)
  }
}
