import { choose, shade } from '../paper.js'
import { parchment, receding, rubble, sunlit, turquoise } from './oldQuarry/stone.js'

const wood = '#673e3e', deep = ['#28253d', '#453755', '#373049']

function brokenLip(m, r, at, s) {
  for (let i = 0; i < 12; i++) {
    const a = i / 6 - 1, b = (i + 1) / 6 - 1
    m.quad(at(s, a), at(s, b), at(s, b, -26), at(s, a, -26), choose(r, deep))
    const [x, y, z] = at(s, (a + b) / 2)
    rubble(m, r, x, y - 0.24, z, 0.24 + r() * 0.2, receding)
  }
}

// The rock under a cliff path, with its torn sides, cracks and railings. Returns at(s, side, h) for
// a spot `side` of the way out to a lip and `h` above the path.
//
//   colors      (metre) => layers of the cliff face there
//   top         (metre) => color of the path there
//   lip         the pale torn edge
//   post, beam  caps and rails of the railings
export function cliffStone(m, r, area, { colors = () => sunlit, top = () => '#d19a76', lip = parchment, post = turquoise, beam = wood } = {}) {
  const at = (s, side, h = 0) => {
    const [, x, y, width] = area.section(s)
    return [x + side * width, y + h, -s]
  }
  for (let j = 0; j < area.length; j++) {
    if (area.broken(j + 0.5)) continue
    const paving = top(j), face = colors(j)
    m.quad(at(j, -1), at(j, 1), at(j + 1, 1), at(j + 1, -1), shade(paving, 0.9 + r() * 0.16))
    for (const k of [-1, 1]) {
      let high = 0
      for (const low of [-0.13, -0.92, -1.05, -2.7, -4.3, -4.5, -9, -35]) {
        m.quad(at(j, k, high), at(j, k, low), at(j + 1, k, low), at(j + 1, k, high),
          high - low < 0.25 ? lip : choose(r, low < -5 ? deep : face))
        high = low
      }
      if (area.section(j)[3] < 2) {
        for (let n = 0; n < 5; n++) {
          const [x, y, z] = at(j + r(), k)
          rubble(m, r, x, y - 0.25 - n * 0.48, z, 0.24 + r() * 0.36, receding)
        }
        m.triangle(at(j, k, 0.03), at(j + 0.55, k * 0.55, 0.03), at(j + 0.28, k, 0.03), deep[1])
      }
      if (r() < 0.45) {
        const [x, y, z] = at(j + 0.4, k * 0.93)
        rubble(m, r, x, y - 0.05, z, 0.12 + r() * 0.25, face)
      }
    }
    for (let k = 0; k < 11; k++) {
      const t = j + 0.2 + r() * 0.6, d = r() * 1.76 - 0.88
      m.triangle(at(t, d, 0.02), at(t + 0.16, d + 0.08, 0.02), at(t - 0.11, d + 0.14, 0.02), shade(paving, 0.7 + r() * 0.72))
    }
  }
  for (const [a, b] of area.cracks) {
    brokenLip(m, r, at, a)
    brokenLip(m, r, at, b)
  }
  for (const [side, start, end] of area.rails) {
    const top = s => [area.edge(s, side), area.elevation(0, s) + 0.94, -s]
    for (let s = start; s <= end; s++) {
      const [x, y, z] = top(s)
      if (s === start || s === end || (s - start) % 2 === 0) {
        m.box(x, y - 0.5, z, 0.22, 1.35, 0.22, wood)
        m.box(x, y + 0.08, z, 0.26, 0.17, 0.26, post)
      }
      if (s < end) m.beam(top(s), top(s + 1), 0.058, beam, 5)
    }
  }
  return at
}
