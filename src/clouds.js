import { Cut, cream, gold, choose, group, random, TAU, shade } from './paper.js'

const ice = '#edeeee', blue = '#357598', deep = '#23315c'
const skies = [
  ['#cddce6', '#d1e6ec', '#c5d3e3', '#e3ebec'],
  ['#96b4cc', '#acc3da', '#b3d1df', '#93abc9'],
  ['#c8bddd', '#b0b1d6', '#d4cee1', '#becadd'],
]

// The cloud deck is cut into transverse strips at the bevels of each hole.
// Leave a one-unit diagonal at each corner, matching aboveHole().
function deck(m, z, j, r) {
  const h = z.holes.find(h => j >= h.s - h.d && j < h.s + h.d)
  const palette = skies[z.cloud - 1]
  function slab(a, b, c, d) {
    const n = Math.ceil(Math.max(b - a, d - c) / 1.6)
    const point = (u, v, y) => [a + u * (b - a) + v * (c - a + u * (d - c - b + a)), y, -j - v]
    for (let k = 0; k < n; k++) {
      const left = k / n, right = (k + 1) / n
      const ring = [point(left, 0, 0), point(right, 0, 0), point(right, 1, 0), point(left, 1, 0)]
      const peak = point((left + right) / 2, 0.5, 0.015 + r() * 0.03)
      const paint = choose(r, palette)
      for (let i = 0; i < 4; i++) m.triangle(ring[i], ring[(i + 1) % 4], peak, shade(paint, 0.93 + r() * 0.1))
    }
  }
  function lip(x1, s1, x2, s2) {
    const at = (x, s, k, y) => {
      // Miter adjacent rims at the same offset from both edges.
      const dx = (x - h.x) / Math.max(h.w - 1, Math.abs(x - h.x))
      const ds = (s - h.s) / Math.max(h.d - 1, Math.abs(s - h.s))
      const u = Math.abs(x - h.x) === h.w ? 1 : Math.SQRT2 - 1
      const v = Math.abs(s - h.s) === h.d ? 1 : Math.SQRT2 - 1
      return [x + dx * u * k, y, -s - ds * v * k]
    }
    const band = (a, b, y, v, color) =>
      m.quad(at(x1, s1, a, y), at(x2, s2, a, y), at(x2, s2, b, v), at(x1, s1, b, v), color)
    band(0, 0.22, 0.052, 0.052, deep)
    band(0.045, 0.113, 0.058, 0.058, gold)
    band(0, 0, 0.052, -0.28, '#5b6aa2')
    band(0, 0, -0.28, -0.73, '#313e71')
    band(0, 0.38, -0.73, -1.16, '#203154')
  }
  const w = z.width
  if (!h) slab(-w, w, -w, w)
  else {
    for (const side of [-1, 1]) {
      const edge = s => h.x + side * (h.w - Math.max(0, Math.abs(s - h.s) - h.d + 1))
      const a = edge(j), b = edge(j + 1)
      if (side < 0) slab(-w, a, -w, b)
      else slab(a, w, b, w)
      lip(a, j, b, j + 1)
      const end = h.s + side * h.d
      if (end === j || end === j + 1) lip(h.x - h.w + 1, end, h.x + h.w - 1, end)
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * w
    m.box(x, -0.08, -j - 0.5, 0.38, 0.32, 1, blue)
    m.box(x, 0.095, -j - 0.5, 0.17, 0.04, 1, gold)
    if (j % 3 === 0) {
      m.box(x, 0.17, -j, 0.35, 0.1, 0.35, cream, 0, 0, Math.PI / 4)
      m.box(x, 0.236, -j, 0.19, 0.05, 0.19, blue, 0, 0, Math.PI / 4)
    }
    if (j % 6 === 0 && !z.holes.some(h => Math.abs(h.s - j) < h.d + 2 && Math.abs(h.x - x) < h.w + 1.6)) {
      for (let k = 0; k < 3; k++) {
        const a = x - sign * 0.36, b = a - sign * (1.12 - 0.25 * k)
        m.blade([a, 0.054, -j + k * 0.32], [b, 0.054, -j - 0.91 + k * 0.47],
          0.105, k === 1 ? gold : blue, [0, 0, 0], [0, 1, 0])
      }
    }
  }
}

function billow(m, x, y, z, size, r) {
  for (let i = -2; i <= 2; i++) {
    const a = size * (0.8 + r() * 0.28 - Math.abs(i) * 0.18)
    m.rings(x + i * size * 0.61, y - Math.abs(i) * size * 0.12, z + i * 0.28, [
      [-a, 0.25 * a], [-0.37 * a, a], [0.18 * a, a], [0.68 * a, a * 0.72], [0.94 * a, a * 0.27],
    ], 8, ['#7794c4', '#adc9e2', '#e1e9ee', '#fff3dd'])
  }
}

function windmill(chunk, m, x, y, z) {
  m.rings(x, y, z, [[-3, 0.1], [-0.75, 1.12], [0, 1.42], [0.22, 1.42]], 8, [deep, blue, cream])
  m.tube(x, y, z, 0.93, 3.2, ice, 8, 0.69)
  for (const h of [0.41, 2.67, 3.1]) m.tube(x, y + h, z, h < 1 ? 1 : 0.84, 0.13, gold, 8)
  m.tube(x, y + 3.2, z, 1.02, 1.64, '#197387', 8, 0.04)
  m.tube(x, y + 4.84, z, 0.087, 0.73, gold)
  m.triangle([x, y + 5.57, z], [x, y + 5.14, z], [x + 1.25, y + 5.39, z], '#cf3346')
  const sails = new Cut()
  for (let i = 0; i < 4; i++) {
    const a = TAU * i / 4
    const at = (u, v) => [u * Math.sin(a) + v * Math.cos(a), u * Math.cos(a) - v * Math.sin(a), 0]
    sails.beam(at(0, 0), at(2.16, 0), 0.04, deep)
    sails.quad(at(0.46, 0), at(1.84, 0), at(1.84, 0.62), at(0.46, 0.14), cream)
    sails.quad(at(1.84, 0), at(2.12, 0), at(2.12, 0.72), at(1.84, 0.62), '#ce3647')
  }
  sails.beam([0, 0, -0.5], [0, 0, 0.18], 0.21, gold)
  return sails.mesh(chunk, x, y + 2.64, z + 1.02)
}

export function cloudscape(parent, z) {
  const r = random(117 + z.cloud), chunks = []
  for (let start = -10; start < z.length + 8; start += 10) {
    const chunk = group(parent), ground = new Cut(), air = new Cut()
    const sails = []
    for (let j = start; j < start + 10; j++) deck(ground, z, j, r)
    for (const side of [-1, 1]) {
      const x = side * (z.width + 2.4)
      for (let j = 0; j < 5; j++) billow(air, x + side * 0.36, -1 + r() * 0.75, -start - j * 2, 1.22 + r() * 0.36, r)
      billow(air, x * 2.25, -4 + r() * 4, -start - 5, 3.6 + r() * 1.5, r)
      if ((start / 10 + (side < 0 ? 2 : 0)) % 4 === 0)
        sails.push(windmill(chunk, air, x + side * 1.65, r() * 1.4, -start - 8))
    }
    ground.box(0, -9, -start - 5, 28, 0.1, 10, '#10264b')
    for (let j = 0; j < 3; j++)
      billow(air, r() * 12 - 6, -7.5, -start - j * 3, 1.1 + r() * 1.2, r)
    ground.mesh(chunk, 0, 0, 0, undefined, false)
    air.mesh(chunk)
    chunks.push({ chunk, start, sails })
  }
  return (s, dt) => {
    for (const { chunk, start, sails } of chunks) {
      chunk.visible = start < s + 39 && start > s - 21
      for (const hub of sails) hub.rotation.z -= dt * 0.59
    }
  }
}
