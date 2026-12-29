import { Cut, TAU, choose, cream, gold, group, red } from '../../paper.js'

export const wood = '#673b30', oak = '#a85e34', straw = '#eda333'

export function grain(m, r, x, z) {
  const y = 0.65 + r() * 0.55, tip = x + 0.13 + r() * 0.13
  const c = choose(r, [straw, '#ffcd53', '#f9b341', '#ffdc75'])
  m.blade([x, 0, z], [tip, y, z], 0.052, '#d88d2e')
  m.blade([x, 0.12, z], [x - 0.19, y * 0.76, z - 0.12], 0.085, c)
  m.blade([tip - 0.1, y - 0.28, z], [tip + 0.12, y + 0.12, z], 0.09, c)
}

export function sack(m, x, y, z) {
  m.rings(x, y, z, [[0, 0.32], [0.18, 0.4], [0.64, 0.33], [0.8, 0.1], [0.94, 0.19]], 8, '#f6d7a0')
  m.tube(x, y + 0.77, z, 0.14, 0.07, red)
  m.sprig(x, y + 0.15, z + 0.38, 0.42, '#ae5628')
}

export function cart(parent, x, z) {
  const body = group(parent, x, 0, z), m = new Cut()
  body.rotation.z = -0.23
  m.box(0, 0.55, 0, 2, 0.17, 1.1, wood)
  for (const side of [-1, 1]) {
    for (const h of [0.73, 0.98]) m.box(0, h, side * 0.52, 2.15, 0.2, 0.08, oak)
    m.box(1.55, 0.53, side * 0.38, 1.4, 0.1, 0.1, wood)
    for (let i = 0; i < 10; i++) {
      const a = TAU * i / 10, u = 0.6 * Math.sin(a), v = 0.6 * Math.cos(a)
      m.box(u - 0.44, 0.59 + v, side * 0.7, 0.43, 0.13, 0.17, wood, -a)
      m.beam([-0.44, 0.59, side * 0.7], [u - 0.44, 0.59 + v, side * 0.7], 0.045, oak, 4)
    }
    m.beam([-0.44, 0.59, 0], [-0.44, 0.59, side * 0.84], 0.13, gold)
    sack(m, side * 0.42, 0.6, 0)
  }
  m.mesh(body)
  return body
}

export function windmill(parent, x, z) {
  const m = new Cut(), sails = new Cut()
  m.tube(x, 0, z, 2.1, 6.5, '#ffe5b3', 10, 1.35)
  m.tube(x, 6.42, z, 1.8, 2.2, '#b13d31', 10, 0.08)
  m.tube(x, 3.4, z, 1.85, 0.22, wood)
  m.box(x, 1, z + 2, 1.22, 2, 0.23, wood)
  for (let j = 0; j < 4; j++) {
    const a = TAU * j / 4
    const at = (u, v) => [u * Math.cos(a) + v * Math.sin(a), v * Math.cos(a) - u * Math.sin(a), 0]
    sails.beam(at(0, 0), at(0, 4.6), 0.094, wood, 5)
    for (let i = 0; i < 7; i++) {
      const h = 1.35 + i * 0.44
      sails.quad(at(0, h), at(0.98, h), at(0.98, h + 0.4), at(0, h + 0.4), i === 5 ? red : cream)
    }
  }
  sails.beam([0, 0, -2.3], [0, 0, 0.24], 0.31, oak)
  m.mesh(parent)
  return sails.mesh(parent, x, 5.7, z + 2.35)
}

// A little folded hen on the farm, or a mallard in the millrace.
export function bird(parent, duck) {
  const m = new Cut()
  m.rings(0, 0, 0, [[0, 0.13], [0.14, 0.36, 0.23], [0.32, 0.25, 0.17], [0.4, 0.07]], 7, duck ? '#bc7142' : '#fff3cf')
  m.tube(0.23, 0.26, 0, 0.167, 0.28, duck ? '#196559' : cream, 7)
  m.box(0.43, 0.39, 0, 0.21, 0.07, 0.16, '#ff8d17')
  if (!duck) m.box(0.23, 0.58, 0, 0.19, 0.11, 0.063, red)
  for (const side of [-1, 1]) {
    m.box(0.29, 0.46, 0.15 * side, 0.047, 0.047, 0.04, '#32172a')
    m.blade([-0.13, 0.16, 0], [-0.48, 0.41, side * 0.1], 0.115, duck ? wood : '#ba4230')
    if (!duck) m.tube(0.08 * side, -0.17, 0, 0.026, 0.22, '#ef8420')
  }
  return m.mesh(parent)
}
