import { Cut, TAU, cream, glow, gold, group, lightPool, shadow } from '../../paper.js'

export const lacquer = '#d73826', wine = '#852031', timber = '#42233a'
const bronze = '#ad6934', tile = '#16515b'

// Round pleated lamps. The glow is on separate paper so it survives the shade of the eaves.
export function lamp(parent, x, y, z, size = 1, hanging = false) {
  const g = group(parent, x, y, z), m = new Cut(), light = new Cut()
  g.scale.setScalar(size)
  for (const side of [-1, 1]) {
    m.tube(0, side * 0.45 - 0.05, 0, 0.245, 0.1, timber)
    m.tube(0, side * 0.409 - 0.02, 0, 0.26, 0.04, gold)
  }
  light.rings(0, 0, 0, [[-0.42, 0.22], [-0.29, 0.35], [0, 0.39], [0.29, 0.35], [0.42, 0.22]], 12,
    ['#ff7433', '#ffbc55', '#ffdc72', '#ff9325'])
  for (const h of [-0.28, -0.14, 0, 0.14, 0.28]) m.tube(0, h, 0, 0.4 - Math.abs(h) * 0.14, 0.012, '#ec7234', 12)
  if (hanging) {
    m.tube(0, -0.78, 0, 0.05, 0.31, gold, 5)
    m.tube(0, -0.96, 0, 0.1, 0.29, lacquer, 7, 0.04)
  }
  light.mesh(g, 0, 0, 0, 'light')
  m.mesh(g)
  glow(g, 0, 0, 0.28, 3.6)
  return g
}

// The four corners rise faster than the center of each folded sheet.
// Build the hips and the long faces from the same edge so they meet exactly.
function roof(m, y, width, depth, height, ridge) {
  const edge = (u, v) => [width * u, y + 0.85 * (u * v) ** 4, depth * v]
  for (const sign of [-1, 1]) {
    const cap = [ridge * sign, y + height, 0]
    for (let j = -12; j < 12; j++) {
      const u = j / 12, v = u + 1 / 12
      const a = edge(u, sign), b = edge(v, sign)
      const c = [v * ridge, y + height, 0], d = [u * ridge, y + height, 0]
      m.quad(a, b, c, d, j % 2 ? '#247175' : '#21676e')
      m.beam(a, d, 0.044, tile, 5)
      m.beam(a, b, 0.17, timber, 6)
      m.beam([a[0], a[1] + 0.12, a[2]], [b[0], b[1] + 0.12, b[2]], 0.085, gold, 5)
      const l = edge(sign, u), r = edge(sign, v)
      m.triangle(l, r, cap, j % 2 ? tile : '#1c6267')
      m.beam(l, r, 0.11, bronze, 5)
    }
    for (const back of [-1, 1]) {
      const tip = edge(sign, back)
      m.beam(cap, tip, 0.09, gold)
      m.blade(tip, [tip[0] + sign * 0.44, tip[1] + 0.5, tip[2]], 0.13, gold)
    }
  }
  m.beam([-ridge, y + height, 0], [ridge, y + height, 0], 0.17, bronze, 8)
  m.box(0, y + height + 0.13, 0, 2 * ridge + 0.3, 0.085, 0.24, gold)
}

export function pavilion(parent, x, y, z) {
  const g = group(parent, x, y, z), m = new Cut(), light = new Cut()
  g.name = 'foxPavilion'
  m.box(0, 0.13, 0, 9, 0.26, 4.8, timber)
  m.box(0, 0.31, 0, 9.2, 0.1, 4.9, bronze)
  m.box(0, 1.95, -0.25, 8.24, 3.2, 3.2, wine)
  m.box(0, 1.88, 1.39, 2.7, 3, 0.1, timber)
  for (const sign of [-1, 1]) {
    // Light showing through the lattice and the little cut-out in the doors.
    const cx = sign * 2.7
    light.box(cx, 1.92, 1.38, 2.2, 2.36, 0.05, '#ffb954')
    for (let i = -3; i <= 3; i++) m.box(cx + i * 0.32, 1.92, 1.46, 0.046, 2.42, 0.08, timber)
    for (let i = -2; i <= 2; i++) m.box(cx, 1.92 + i * 0.39, 1.48, 2.3, 0.055, 0.07, wine)
    m.box(sign * 0.08, 1.91, 1.55, 0.09, 3.16, 0.15, bronze)
    for (const u of [1.46, 3.94]) {
      const a = sign * u
      m.tube(a, 0.27, 2.03, 0.202, 3, lacquer, 10)
      for (const [h, w, color] of [[0.31, 0.31, timber], [0.57, 0.24, gold], [2.92, 0.25, bronze], [3.08, 0.36, wine]])
        m.tube(a, h, 2.03, w, 0.13, color, 10)
      m.box(a, 3.14, 1.7, 0.65, 0.28, 2.18, lacquer)
    }
    // Braided cord and folded prayer papers.
    for (let i = 0; i < 12; i++) {
      const knot = k => [sign * k * 0.35, 2.85 + 0.37 * (k / 12) ** 2, 2.54]
      const a = knot(i)
      m.beam(a, knot(i + 1), 0.067, i % 2 ? bronze : gold)
      if (i % 3 === 2) for (let j = 0; j < 3; j++)
        m.box(a[0] + (j % 2) * 0.1, a[1] - j * 0.145 - 0.11, 2.56, 0.155, 0.21, 0.02, '#fff2cf', j % 2 ? -0.6 : 0.6)
    }
    m.tube(sign * 4.55, 2.76, 2.8, 0.024, 1.32, bronze, 5)
    lamp(g, sign * 4.55, 2.4, 2.8, 1.16, true)
    glow(g, cx, 1.95, 1.6, 3.8)
  }
  m.box(0, 3.36, 2.18, 9.45, 0.32, 0.66, lacquer)
  m.box(0, 3.38, 2.53, 9.58, 0.074, 0.1, gold)
  m.box(0, 4.86, 0, 5.92, 1.3, 2.48, wine)
  light.box(0, 4.94, 1.27, 5.65, 0.66, 0.08, '#ff9936')
  for (let j = -6; j <= 6; j++) m.box(j * 0.45, 4.96, 1.33, 0.12, 0.8, 0.07, timber)
  roof(m, 3.58, 5.75, 3.08, 1.44, 3)
  roof(m, 5.22, 4.16, 2.19, 1.52, 1.91)
  // The gilded ears seen from the crane.
  for (const d of [-1, 1]) {
    m.triangle([1.12 * d, 6.78, 0.1], [2.14 * d, 6.78, 0.1], [2.09 * d, 7.96, 0.1], gold)
    m.triangle([1.43 * d, 6.87, 0.12], [1.99 * d, 6.87, 0.12], [1.96 * d, 7.58, 0.12], lacquer)
  }
  m.box(0, 3.26, 2.68, 0.96, 0.96, 0.11, gold, Math.PI / 4)
  m.box(0, 3.26, 2.75, 0.84, 0.84, 0.11, wine, Math.PI / 4)
  for (let j = 0; j < 6; j++) {
    const a = j * TAU / 6
    light.blade([0, 3.26, 2.82], [Math.sin(a) * 0.37, 3.26 + Math.cos(a) * 0.37, 2.82], 0.088, cream)
  }
  m.mesh(g)
  light.mesh(g, 0, 0, 0, 'light')
  return g
}

// Stone garden lights, with a second ring of paper under the stone cap.
export function beacon(parent, x, y, z, size = 1) {
  const g = group(parent, x, y, z), m = new Cut(), lit = new Cut()
  g.scale.setScalar(size)
  m.rings(0, 0, 0, [[0, 0.55], [0.22, 0.49], [0.31, 0.28], [1.13, 0.2], [1.29, 0.57], [1.42, 0.56]], 6,
    ['#4f596a', '#7d9392', '#657583', '#5a6271', '#95a594'])
  lit.tube(0, 1.43, 0, 0.342, 0.58, '#ffcf5c', 6)
  for (let j = 0; j < 6; j++) m.tube(Math.sin(j * TAU / 6) * 0.34, 1.42, Math.cos(j * TAU / 6) * 0.34, 0.038, 0.59, timber, 4)
  m.rings(0, 2, 0, [[0, 0.7], [0.1, 0.72], [0.37, 0.22], [0.52, 0.16], [0.78, 0]], 6,
    ['#435065', '#45686c', '#788e83', '#95a574'])
  m.mesh(g)
  lit.mesh(g, 0, 0, 0, 'light')
  glow(g, 0, 1.68, 0.22, 3.6)
  shadow(g, 0, 0, 2.4)
  lightPool(g, 4.6, 4.6, true)
  return g
}
