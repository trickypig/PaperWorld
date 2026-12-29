import { Cut, TAU, choose, cream, gold, group, red } from '../../paper.js'

const timber = '#5b312d', plaster = '#ecbf8d'
const tiles = [red, '#d42d2b', '#cf2a37', '#a81533', '#b9263a']
export const ivy = ['#3f5a33', '#526f38', '#6c843d', '#8a9440']

export function creeper(m, from, to, r, count, size = 0.17) {
  for (let i = 0; i < count; i++) {
    const t = r(), at = from.map((v, k) => v + (to[k] - v) * t + (r() - 0.5) * 0.34), a = r() * TAU, d = size * (0.7 + r())
    m.blade(at, [at[0] + Math.sin(a) * d, at[1] - d * 0.7, at[2] + 0.08 + r() * 0.1], d * 0.48, choose(r, ivy))
  }
}

// The abandoned post office, facing south. The ridge of its roof sags in the middle, and one end
// has slipped. Returns the envelope that hangs over the door.
export function office(parent, x, y, z, r) {
  const g = group(parent, x, y, z), m = new Cut(), w = 3.5, d = 2.2, h = 3.3
  m.box(0, 0.12, 0, w * 2 + 0.4, 0.5, d * 2 + 0.4, '#806a6c')
  m.box(0, h / 2, 0, w * 2, h, d * 2, plaster)
  for (const u of [-w, -1.25, 1.25, w]) m.box(u, h / 2, d + 0.02, 0.22, h, 0.16, timber)
  for (const u of [-w, w]) m.box(u, h / 2, -d, 0.22, h, 0.22, timber)
  m.box(0, h - 0.06, d + 0.03, w * 2 + 0.2, 0.22, 0.18, timber)
  for (const [u, v, lean] of [[-2.4, 0.75, 0.7], [2.4, 0.75, -0.7]]) m.box(u, v, d + 0.03, 0.12, 1.6, 0.1, timber, lean)
  const sag = u => 2.35 - 0.5 * Math.cos((u / w) * 1.35) - 0.09 * u
  for (const side of [-1, 1]) m.triangle([side * w, h, d], [side * w, h, -d], [side * w, h + sag(side * w), 0], plaster)
  const across = 13, down = 7
  for (const side of [-1, 1])
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const u = -w - 0.45 + ((i + 0.5) * (w * 2 + 0.9)) / across, t = (j + 0.3) / down
        const top = h + sag(u), v = top - t * (top - h + 0.55), out = 0.12 + t * (d + 0.55)
        // Some tiles have gone. Moss and dark boards show underneath.
        const gone = side > 0 && ((i === 9 && j > 1 && j < 5) || (i === 10 && j === 3) || r() < 0.03)
        const pitch = side * Math.atan2(top - h + 0.55, d + 0.55)
        m.box(u, v - (gone ? 0.09 : 0), side * out, 0.56, 0.11, 0.6,
          gone ? '#4d3344' : r() < 0.1 ? choose(r, ['#71872d', '#8a9440']) : choose(r, tiles), (r() - 0.5) * 0.09, pitch, (r() - 0.5) * 0.07)
      }
  for (let i = 0; i < 9; i++) {
    const u = -w - 0.3 + (i * (w * 2 + 0.6)) / 8
    m.box(u, h + sag(u) + 0.06, 0, 0.98, 0.17, 0.36, '#7c1a30', -Math.sin((u / w) * 1.35) * -0.1 - 0.09)
  }
  // The chimney leans the other way, with a nest on top.
  m.box(-2.2, h + 2.2, -0.7, 0.75, 2.2, 0.75, '#8d6a6a', 0.09)
  m.box(-2.3, h + 3.25, -0.7, 0.95, 0.2, 0.95, '#5b4550', 0.09)
  m.rings(-2.32, h + 3.35, -0.7, [[0, 0.3], [0.2, 0.52], [0.28, 0.4]], 9, ['#a87646', '#7a5232'])
  // The door has dropped on its hinge. Two shuttered windows, one with a shutter hanging.
  m.box(0, 1.2, d + 0.03, 1.5, 2.4, 0.1, '#2f1b29')
  m.box(0.16, 1.14, d + 0.2, 1.24, 2.2, 0.1, '#87472e', 0.045, 0, -0.3)
  m.beam([0.6, 1.1, d + 0.36], [0.6, 1.1, d + 0.46], 0.07, gold, 7)
  for (const u of [-2.35, 2.35]) {
    m.box(u, 1.85, d + 0.05, 1.2, 1.15, 0.1, timber)
    m.box(u, 1.85, d + 0.09, 0.98, 0.94, 0.06, '#3b2a45')
    m.box(u, 1.85, d + 0.13, 0.06, 0.94, 0.05, timber)
    m.box(u - 0.72, 1.85, d + 0.12, 0.42, 1.1, 0.08, '#2590a0')
    m.box(u + 0.72 + (u > 0 ? 0.08 : 0), 1.85 - (u > 0 ? 0.2 : 0), d + 0.12, 0.42, 1.1, 0.08, '#2590a0', u > 0 ? -0.32 : 0)
    m.box(u, 1.22, d + 0.2, 1.4, 0.1, 0.34, timber)
  }
  // Porch boards, with letters drifted against the step.
  for (let i = 0; i < 12; i++) m.box(-2.75 + i * 0.5, 0.05, d + 0.62, 0.46, 0.12, 1.05, choose(r, ['#94633f', '#a16f45', '#87593b']), 0, 0, (r() - 0.5) * 0.05)
  for (let i = 0; i < 13; i++) {
    const u = -2.4 + r() * 4.6
    m.box(u, 0.14 + r() * 0.06, d + 0.3 + r() * 0.7, 0.34, 0.03, 0.24, choose(r, [cream, '#fff2c2', '#efd9a4']), (r() - 0.5) * 0.2, 0, r() * TAU)
  }
  creeper(m, [-w - 0.05, 0, d + 0.12], [-w + 0.3, 3.4, d + 0.12], r, 70)
  creeper(m, [-w + 0.2, 3.1, d + 0.2], [-0.8, 3.3, d + 0.2], r, 46)
  creeper(m, [w, 0, d + 0.12], [w - 0.15, 2.2, d + 0.12], r, 42)
  m.mesh(g)
  const sign = group(g, 0, h + 0.62, d + 0.95), s = new Cut()
  for (const u of [-0.62, 0.62]) s.beam([u, 0, 0], [u, -0.32 - u * 0.08, 0], 0.025, timber, 4)
  s.box(0, -0.82, 0, 1.9, 1.12, 0.12, cream, 0.1)
  s.triangle([-0.96, -0.36, 0.08], [0.84, -0.18, 0.08], [0.02, -0.92, 0.1], '#df9b41')
  s.beam([0.02, -0.86, 0.06], [0.02, -0.86, 0.17], 0.19, red, 9)
  s.mesh(sign)
  return sign
}
