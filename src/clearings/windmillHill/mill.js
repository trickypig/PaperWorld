import { Cut, TAU, choose, cream, group, red } from '../../paper.js'
import { oak, sack, wood } from '../west/farm.js'
import { aroundTower, deck, gallery, stairs, tower } from './layout.js'

const plaster = ['#f6d6a2', '#eccb96', '#ffe1ab', '#e3bd8c'], dark = '#3f2433'

// The abandoned mill with two sails left. Its foot is at the origin and it faces +z.
export function oldMill(parent, r) {
  const g = group(parent), m = new Cut(), sails = new Cut()
  const { height, hub, radius } = tower, width = y => radius - 0.75 * y / height
  // Plaster courses, with brick showing where they have fallen away.
  for (let row = 0; row < 16; row++) {
    const y = row * height / 16, w = width(y)
    for (let j = 0; j < 14; j++) {
      const a = (j + (row % 2) / 2) * TAU / 14, bare = r() < 0.13 + (row < 2 ? 0.4 : 0)
      m.box(Math.sin(a) * w, y + height / 32, Math.cos(a) * w, w * TAU / 14 + 0.05, height / 16 - 0.015, bare ? 0.16 : 0.24,
        bare ? choose(r, ['#ad6550', '#995343', '#bb7657']) : choose(r, plaster), 0, 0, a)
    }
  }
  for (const y of [2.9, 6.3, height]) m.tube(0, y - 0.1, 0, width(y) + 0.34, 0.2, wood, 14)
  // The cap has lost some shingles.
  m.tube(0, height, 0, 1.55, 2, dark, 10, 0.05)
  for (let row = 0; row < 5; row++)
    for (let j = 0; j < 13; j++) {
      if (r() < 0.16) continue
      const a = (j + (row % 2) / 2) * TAU / 13, d = 1.78 - row * 0.33
      m.box(Math.sin(a) * d, height + 0.12 + row * 0.42, Math.cos(a) * d, d * 0.47, 0.07, 0.6, choose(r, ['#b13d31', '#963228', '#c54c32']), 0, 0.88, a)
    }
  // Doorway at the foot, and windows with a warm light left inside.
  const window = (a, y, w, h, color) => {
    const x = Math.sin(a), z = Math.cos(a), d = width(y) + 0.1
    m.box(x * d, y, z * d, w + 0.24, h + 0.24, 0.14, wood, 0, 0, a)
    m.box(x * (d + 0.06), y, z * (d + 0.06), w, h, 0.1, color, 0, 0, a)
    m.box(x * (d + 0.12), y, z * (d + 0.12), 0.07, h, 0.05, wood, 0, 0, a)
  }
  window(0.1, 1, 1, 1.9, dark)
  window(-0.75, 5.3, 0.6, 0.85, '#ffc45c')
  window(0.75, 7.2, 0.55, 0.7, '#ffc45c')
  m.beam([0, hub, 1], [0, hub, 2.25], 0.24, oak, 8)
  m.mesh(g)
  const at = (a, u, v) => [u * Math.cos(a) + v * Math.sin(a), v * Math.cos(a) - u * Math.sin(a), 0]
  for (let j = 0; j < 4; j++) {
    const a = j * TAU / 4, broken = j % 2, reach = broken ? 1.3 : 3.9
    sails.beam(at(a, 0, 0), at(a, 0, reach), 0.1, wood, 5, broken ? 0.03 : 0.07)
    if (broken) continue
    for (let i = 0; i < 6; i++) {
      const v = 0.95 + i * 0.48
      sails.beam(at(a, -0.06, v), at(a, 0.98, v), 0.035, oak, 4)
      // Torn canvas, patched in red.
      if ((i + j) % 5 !== 3) sails.quad(at(a, 0.05, v), at(a, 0.95, v), at(a, 0.95 - r() * 0.35, v + 0.45), at(a, 0.05, v + 0.45), i === 4 ? red : cream)
    }
    sails.beam(at(a, 0.98, 0.95), at(a, 0.98, 3.4), 0.035, oak, 4)
  }
  sails.beam([0, 0, -0.2], [0, 0, 0.22], 0.27, '#c98338', 8)
  const turning = sails.mesh(g, 0, hub, 2.3)
  turning.name = 'sails'
  turning.rotation.z = 0.5
  return { root: g, sails: turning }
}

// Steps and the gallery around the tower, in the coordinates of the hill.
export function climb(parent, r) {
  const m = new Cut()
  const spot = (a, d, y) => { const [x, s] = aroundTower(a, d); return [x, y, -s] }
  const { outer, from, to } = stairs, count = 21
  const plank = (a, b, inner, wide, y, thick, color) => {
    const top = [spot(a, inner, y), spot(a, wide, y), spot(b, wide, y), spot(b, inner, y)]
    const under = top.map(([x, h, z]) => [x, h - thick, z])
    m.quad(...top, color)
    m.quad(under[1], top[1], top[2], under[2], '#6b3b31')
    m.quad(under[0], top[0], top[1], under[1], '#7a4635')
    m.quad(under[3], top[3], top[2], under[2], '#7a4635')
  }
  for (let i = 0; i < count; i++) {
    const a = from + (to - from) * i / count, b = from + (to - from) * (i + 1) / count, y = deck * (i + 0.6) / count
    plank(a, b - 0.012, tower.radius - 0.2, outer, y, 0.17, choose(r, ['#c98a52', '#bd7c48', '#d79a5e']))
    if (i > 2 && i % 4 === 0) m.beam(spot(a, outer - 0.2, 0), spot(a, outer - 0.2, y), 0.1, wood, 5)
  }
  const boards = 20
  for (let i = 0; i < boards; i++) {
    const a = to + (gallery.to - to) * i / boards, b = to + (gallery.to - to) * (i + 1) / boards
    plank(a, b - 0.01, tower.radius - 0.5, gallery.outer, deck, 0.18, choose(r, ['#c98a52', '#bd7c48', '#d79a5e']))
    if (i % 5 === 2) m.beam(spot(a, 1.8, 1.9), spot(a, gallery.outer - 0.25, deck - 0.15), 0.12, wood, 5)
  }
  for (const a of [2.28, 2.58, 2.86]) sack(m, ...spot(a, 2.55, deck))
  // A rail up the steps and along the gallery.
  const rail = []
  for (let a = from + 0.3; a < to - 0.05; a += 0.3) rail.push([a, outer, deck * (a - from) / (to - from)])
  rail.push([to, outer, deck], [to + 0.01, gallery.outer, deck])
  for (let a = to + 0.22; a < gallery.to; a += 0.22) rail.push([a, gallery.outer, deck])
  rail.push([gallery.to, gallery.outer, deck], [gallery.to, tower.radius, deck])
  rail.forEach(([a, d, y], i) => {
    m.beam(spot(a, d, y), spot(a, d, y + 0.95), 0.06, wood, 5)
    if (!i) return
    const [b, e, h] = rail[i - 1]
    for (const lift of [0.5, 0.92]) m.beam(spot(b, e, h + lift), spot(a, d, y + lift), 0.05, oak, 4)
  })
  m.mesh(parent)
}
