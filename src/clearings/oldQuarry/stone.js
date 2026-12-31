import { TAU, choose, shade } from '../../paper.js'

// Sandstone made of stacked, torn sheets of card. `sun` faces the light and `deep` recedes.
export const rose = '#b98276', clay = '#c99577', mauve = '#83677b', slate = '#41445f'
export const turquoise = '#67958f', brass = '#c99a45', parchment = '#e8d2aa', starlight = '#ffe39a'
export const sunlit = [rose, clay, '#c08a76', '#b37c74']
export const receding = [mauve, '#937084', '#775f77', '#8b6a7c']

// The outline of a sheet: a rounded rectangle with a torn, uneven edge. Points are [x, s].
export function torn(r, { x, s, width, depth, power = 4 }, n = 40, rough = 0.5) {
  return Array.from({ length: n }, (_, i) => {
    const a = i * TAU / n, u = Math.cos(a), v = Math.sin(a)
    const d = (Math.abs(u / width) ** power + Math.abs(v / depth) ** power) ** (-1 / power) + (r() - 0.5) * rough
    return [x + u * d, s + v * d]
  })
}

// One sheet from `low` up to `high`. Its torn lip is pale, and some hide a seam of gold foil.
export function sheet(m, r, outline, low, high, colors, { top = choose(r, colors), foil = 0 } = {}) {
  const n = outline.length, lip = Math.min(0.16, (high - low) * 0.2)
  const cx = outline.reduce((sum, p) => sum + p[0], 0) / n, cs = outline.reduce((sum, p) => sum + p[1], 0) / n
  const out = ([x, s], d) => {
    const far = Math.hypot(x - cx, s - cs)
    return [x + (x - cx) / far * d, s + (s - cs) / far * d]
  }
  const seam = low + (high - low) * 0.55
  for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n], c = out(a, 0.14), d = out(b, 0.14)
    const wall = shade(choose(r, colors), 0.86 + r() * 0.16)
    m.quad([a[0], low, -a[1]], [b[0], low, -b[1]], [b[0], high - lip, -b[1]], [a[0], high - lip, -a[1]], wall)
    m.quad([c[0], high - lip, -c[1]], [d[0], high - lip, -d[1]], [d[0], high, -d[1]], [c[0], high, -c[1]], parchment)
    m.triangle([c[0], high, -c[1]], [d[0], high, -d[1]], [cx, high, -cs], top)
    if (r() < foil) {
      const e = out(a, 0.05), f = out(b, 0.05), h = 0.06 + r() * 0.1
      m.quad([e[0], seam, -e[1]], [f[0], seam, -f[1]], [f[0], seam + h, -f[1]], [e[0], seam + h * 0.6, -e[1]], starlight)
    }
  }
}

// A five-pointed star lying flat, or upright when `up` is set.
export function star(m, x, y, z, size, color, { up = false, turn = 0 } = {}) {
  const at = i => {
    const a = i * TAU / 10 + turn, d = i % 2 ? size * 0.42 : size
    return up ? [x + Math.sin(a) * d, y + Math.cos(a) * d, z] : [x + Math.sin(a) * d, y, z - Math.cos(a) * d]
  }
  for (let i = 0; i < 10; i++) m.triangle([x, y, z], at(i), at(i + 1), color)
}

// A trail held up by blocks of stone, following [x, s, height] corners.
export function causeway(m, r, line, { width = 3.1, deep = 3, colors = sunlit, steps = false } = {}) {
  for (let i = 1; i < line.length; i++) {
    const [ax, as, ay] = line[i - 1], [bx, bs, by] = line[i]
    const length = Math.hypot(bx - ax, bs - as), n = Math.ceil(length / 0.8), turn = Math.atan2(bs - as, bx - ax)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = ax + (bx - ax) * t, s = as + (bs - as) * t
      const y = ay + (by - ay) * t - 0.06, w = width + r() * 0.5
      if (steps) m.box(x, y, -s, length / n * 0.86, 0.16, width * 0.8, choose(r, ['#c98a52', '#b9753f', '#d79a5e']), 0, 0, turn)
      else {
        m.box(x, y - deep / 2, -s, length / n + 0.5, deep, w, choose(r, colors), 0, 0, turn)
        m.box(x, y + 0.01, -s, length / n + 0.35, 0.08, width * 0.62, choose(r, ['#d9ab86', '#d3a27e', '#deb48f']), 0, 0, turn)
      }
    }
  }
}

// Straight rails and sleepers along `s`. Short lengths let a sloping road bend them.
export function track(m, r, from, to) {
  for (let s = from + 0.62; s < to - 0.12; s += 0.62)
    m.box(0, 0.035, -s, 1.5, 0.05, 0.24, choose(r, ['#7a4a3a', '#8b5540', '#6d4038']), 0, 0, (r() - 0.5) * 0.1)
  for (const x of [-0.48, 0.48])
    for (let s = from; s < to; s += 0.5)
      m.beam([x, 0.11, -s], [x, 0.11, -Math.min(to, s + 0.5)], 0.05, '#6d6578', 4)
}

export function rubble(m, r, x, y, z, size, colors = sunlit) {
  m.rings(x, y, z, [[0, size * 1.05], [size * 0.55, size], [size * 1.1, size * 0.5, size * 0.6]], 6, [choose(r, colors), choose(r, colors)], r() * 6)
}
