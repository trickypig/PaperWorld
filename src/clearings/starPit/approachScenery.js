import { Cut, choose, glow, random, shade } from '../../paper.js'
import { skies } from '../../skies.js'
import { brass, parchment, receding, rubble, sheet, starlight, sunlit, torn, turquoise } from '../oldQuarry/stone.js'
import { cable } from '../west/oreCable.js'
import { machinery } from './scenery.js'
import { caps } from './grotto.js'
import { twinkles } from './twinkles.js'

const wood = '#673e3e', dark = ['#28253d', '#453755', '#373049']

function walls(parent, r, area, upper) {
  const m = new Cut()
  for (const sign of [-1, 1]) for (let s = -6; s < area.length + 14; s += 7) {
    const x = sign * (20 + r() * 3)
    let high = area.elevation(0, s) + (upper ? -3 : 4) + r() * 7
    for (let k = 0; k < 6; k++) {
      const rim = torn(r, { x, s, width: 3 + k * 0.85, depth: 4 + k * 0.45 }, 18)
      const low = k === 5 ? -34 : high - 2 - r() * 2
      sheet(m, r, rim, low, high, upper ? (k < 3 ? sunlit : receding) : k < 2 ? receding : dark)
      high = low
    }
  }
  for (let j = -3; j <= 3; j++) {
    const rim = torn(r, { x: j * 7, s: area.length + 9, width: 6, depth: 7 }, 16)
    sheet(m, r, rim, -34, -5 + r() * 5, upper ? receding : dark)
  }
  m.box(0, -33, -30, 90, 1, 125, upper ? '#94596a' : '#15132b')
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function trail(m, lit, r, area, upper) {
  const colors = upper ? sunlit : skies.shadedCut.paving
  const at = (s, side, h = 0) => {
    const [, x, y, width] = area.section(s)
    return [x + side * width, y + h, -s]
  }
  for (let j = 0; j < area.length; j++) {
    const top = upper ? '#d19a76' : colors[Math.floor(j / 16)]
    m.quad(at(j, -1), at(j, 1), at(j + 1, 1), at(j + 1, -1), shade(top, 0.9 + r() * 0.16))
    for (const k of [-1, 1]) {
      let high = 0
      for (const low of [-0.13, -0.92, -1.05, -2.7, -4.3, -4.5, -9, -35]) {
        const edge = high - low < 0.25
        m.quad(at(j, k, high), at(j, k, low), at(j + 1, k, low), at(j + 1, k, high),
          edge ? (upper ? parchment : '#897998') : choose(r, low < -5 ? dark : colors))
        high = low
      }
      if (r() < 0.45) {
        const [x, y, z] = at(j + 0.4, k * 0.93)
        rubble(m, r, x, y - 0.05, z, 0.12 + r() * 0.25, colors)
      }
    }
    for (let k = 0; k < 11; k++) {
      const t = j + 0.2 + r() * 0.6, d = r() * 1.76 - 0.88
      m.triangle(at(t, d, 0.02), at(t + 0.16, d + 0.08, 0.02), at(t - 0.11, d + 0.14, 0.02), shade(top, 0.7 + r() * 0.72))
    }
    if (upper && j < 18) {
      const [x, y, z] = at(j, 0)
      m.box(x, y + 0.02, z, 2.45, 0.08, 0.24, wood)
      for (const k of [-1, 1]) m.beam(at(j, k * 0.22, 0.1), at(j + 1, k * 0.22, 0.1), 0.068, '#634c47', 5)
    }
  }
  for (const [side, start, end] of area.rails) {
    const post = s => [area.edge(s, side), area.elevation(0, s) + 0.94, -s]
    for (let s = start; s <= end; s++) {
      const [x, y, z] = post(s)
      if (s === start || s === end || (s - start) % 2 === 0) {
        m.box(x, y - 0.5, z, 0.22, 1.35, 0.22, wood)
        m.box(x, y + 0.08, z, 0.26, 0.17, 0.26, turquoise)
      }
      if (s < end) m.beam(post(s), post(s + 1), 0.058, upper ? wood : parchment, 5)
    }
  }
  for (const s of upper ? [49, 56] : [11, 27, 39, 51, 60]) {
    let d = 0.8
    for (let j = 0; j < 6; j++) {
      const next = d - 0.12, t = s + (j % 2) * 0.25 + j * 0.12
      const u = s + ((j + 1) % 2) * 0.25 + (j + 1) * 0.12
      lit.quad(at(t, d, 0.04), at(t + 0.09, d, 0.04), at(u + 0.05, next, 0.04), at(u, next, 0.04), j % 2 ? brass : starlight)
      d = next
    }
  }
}

// A timbered adit frames the way down, with a pair of short posts at the way back.
function tunnel(m, r, area, upper) {
  const z = -area.length, y = area.elevation(0, area.length)
  m.box(0, y + 2, z - 0.24, 5, 4.1, 0.3, '#110e22')
  for (const k of [-1, 1]) {
    m.box(k * 2.32, y + 2, z, 0.48, 4.2, 0.65, wood)
    m.beam([k * 2.3, y + 2, z + 0.34], [k * 0.8, y + 4, z + 0.34], 0.18, turquoise, 4)
    if (!upper) m.box(k * 2.2, 0.55, 0, 0.42, 1.24, 0.42, turquoise)
    for (let j = 0; j < 6; j++) {
      const outline = torn(r, { x: k * (5.1 + r() * 0.8), s: area.length + 1, width: 2.6, depth: 2.3 }, 12)
      sheet(m, r, outline, y + j - 0.5, y + j + 0.55, upper ? sunlit : receding)
    }
  }
  cable(m, [[-2.2, 1, 0], [2.2, 1, 0]], 0.22)
  m.box(0, y + 4, z, 6.8, 0.61, 0.93, wood)
  m.box(0, y + 5.3, z - 1, 8, 2, 3, upper ? '#935e55' : '#514765')
}

export function approachScenery(parent, area) {
  const upper = area.sky === 'sunset', r = random(area.id * 19)
  walls(parent, r, area, upper)
  const m = new Cut(), lit = new Cut()
  trail(m, lit, r, area, upper)
  tunnel(m, r, area, upper)
  if (!upper) {
    for (const s of [22, 44, 57]) {
      const x = area.edge(s, s === 44 ? -1 : 1), y = area.elevation(x, s)
      for (const k of [-1, 0, 1]) {
        const h = (k ? 0.8 : 1.4)
        m.rings(x + k * 0.25, y, -s, [[0, 0.18], [h * 0.7, 0.16, 0.16, k * 0.18], [h, 0.01, 0.01, k * 0.29]], 5, [brass, starlight])
      }
      glow(parent, x, y + 0.6, -s, 2.4)
    }
    for (const s of [36, 50, 61]) {
      const x = area.edge(s, s === 50 ? 1 : -1)
      caps(m, lit, r, x - Math.sign(x - area.section(s)[1]) * 0.5, area.elevation(x, s), -s, 0.94)
    }
  }
  m.mesh(parent)
  lit.mesh(parent, 0, 0, 0, 'light')
  const lift = upper && machinery(parent, r), stars = !upper && twinkles(parent, r, true)
  let time = 0
  return (s, dt, x, reduce) => {
    if (!reduce) time += dt
    if (upper) lift(time)
    else stars(dt, 0, reduce)
  }
}
