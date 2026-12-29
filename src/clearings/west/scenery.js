import { Cut, choose, cream, gold, group } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { besideWater, ditch, hillTrack, lane, plank, pondDistance } from './layout.js'
import { grain, oak, wood } from './farm.js'

export function landscape(parent, channel, r) {
  const m = new Cut(), plants = new Cut()
  const { s, half, crossing, span } = channel, farm = channel === ditch
  const path = (x, t) => farm ? Math.abs(t - lane(x)) < 1.55 || (t > 9 && Math.abs(x - hillTrack(t)) < 1.05) :
    Math.abs(t - 5) < 1.65 || (t > 11 && t < 14.6 && x > -0.4)
  m.box(0, -0.33, -s, 100, 0.1, 2 * half, '#2498a8')
  for (const side of [-1, 1]) {
    m.box(0, -0.32, -s + side * (20 + half), 100, 0.64, 40, '#94a044')
    m.box(0, -0.2, -s + side * half, 100, 0.36, 0.06, '#79503c')
    for (let j = 0; j < 135; j++) {
      const x = j * 0.45 - 30
      m.box(x, -0.24, -s + side * r() * half, 0.17 + r() * 0.76, 0.012, 0.075,
        choose(r, ['#93e6d9', '#3cb6c4', '#287d91']))
      if (Math.abs(x - crossing) < span || (!farm && Math.abs(x - plank) < 0.95)) continue
      const z = -s + side * (half + 0.08)
      m.rings(x, -0.31, z, [[0, 0.4, 0.25], [0.36, 0.31, 0.23], [0.45, 0.17]], 5,
        choose(r, ['#877268', '#97887b', '#839343']), r())
      if (r() < 0.36) plants.sprig(x, 0, z, 0.35 + r() * 0.65, '#70852e')
    }
  }
  for (let j = -22; j < 65; j++) {
    const t = j * 0.5
    if (!besideWater(t, channel)) continue
    for (let i = -52; i <= 52; i++) {
      const x = i * 0.52 + (j % 2) * 0.26
      if (!farm && pondDistance(x, t) < 1.04) continue
      const walk = path(x, t) || (!farm && t > 5 && t < 14.5 && Math.abs(x - plank) < 0.98) ||
        (Math.abs(x - crossing) < span && t < (farm ? 9 : 14) && (farm || t > 4))
      if (walk) {
        m.box(x, 0.009, -t, 0.54, 0.022, 0.51, choose(r, farm ?
          ['#ddac62', '#e0b26b', '#e6b568'] : ['#cf9861', '#d89d61', '#e6b977']), 0, 0, r() * 0.08)
        if (r() < 0.25) m.box(x, 0.022, -t, r() * 0.28, 0.01, 0.085, '#b77946', 0, 0, r())
      } else if (farm && (t > 11.3 && t < 23 && (x < 1 || x > 10) ||
        t < 7.5 && t > 5.4 && Math.abs(x) > 11 || t < 0.5 && t > -6)) {
        grain(plants, r, x + 0.14 * r(), -t)
        grain(plants, r, x + 0.25, -t - 0.18)
      } else if (r() < 0.41) {
        const h = 0.14 + r() * 0.32
        for (const k of [-1, 0, 1]) plants.blade([x, 0, -t], [x + k * 0.15, h, -t + r() * 0.15], 0.067,
          choose(r, ['#60822f', '#bfbe44', '#8c962a']))
        if (r() < 0.24) plants.tube(x, h, -t, 0.09, 0.07, choose(r, [cream, '#f75224', gold]), 5)
      }
    }
  }
  for (let x = -26; x < 26; x += 0.4)
    for (const side of [-1, 1]) m.box(x, 0.032, -(farm ? lane(x) : 5) + side * 0.69, 0.42, 0.01, 0.13, '#af7342',
      0, 0, farm ? lane(x + 0.5) - lane(x - 0.5) : 0)
  // The deck stays flat to match the ground on both banks.
  const deck = new Cut()
  for (let t = -half - 0.35; t < half + 0.55; t += 0.31)
    deck.box(crossing, 0, -s + t, span * 2, 0.12, 0.29, choose(r, [wood, oak, '#bc7542']))
  for (const side of [-1, 1]) {
    const x = crossing + side * span
    deck.box(x, 0.64, -s, 0.1, 0.13, half * 2 + 1.1, oak)
    for (const end of [-1, 1])
      deck.box(x, 0.33, -s + end * (half + 0.34), 0.17, 1.24, 0.18, wood)
    if (!farm) deck.box(x, 1.27, -s, 0.14, 2.58, 0.14, wood)
  }
  if (!farm) {
    const roof = new Cut()
    for (const side of [-1, 1]) {
      for (let i = -5; i <= 5; i++)
        roof.box(side, 0, i * 0.45, 2.35, 0.16, 0.47, choose(r, ['#a63a28', '#c94d27', '#b64428']), -side * 0.47)
      roof.box(side * 1.8, -0.55, 0, 0.21, 0.2, 5, wood)
    }
    roof.mesh(group(parent, crossing, 2.95, -s)).parent.name = 'bridgeRoof'
    for (const offset of [-0.52, 0, 0.52])
      deck.box(plank + offset, 0, -s, 0.49, 0.14, 4.6, offset ? oak : wood)
  }
  deck.mesh(parent)
  m.mesh(parent, 0, 0, 0, undefined, false)
  plants.mesh(parent, 0, 0, 0, undefined, false)
  for (let i = 0; i < 22; i++) tree(parent, -30 + i * 2.8, -24 - r() * 8, r, 0.8 + r() * 0.65, i % 3 === 0)
  const post = new Cut()
  for (const side of [-1, 1]) {
    const exit = farm || side === 1
    for (const t of [-3, 0, 14, 18, 22]) tree(parent, side * (17 + r() * 4), -t, r, 0.6 + r() * 0.53)
    if (exit) for (const t of [-1, 1]) lantern(parent, side * 14.6, 1.83, -(farm ? 9 : 5) + t * 2, 0.8, true)
    for (let t = 0; t < 19; t += 2) {
      if (!besideWater(t, channel) || (exit && Math.abs(t - (farm ? 9 : 5)) < 2.5)) continue
      post.box(side * 15.9, 0.48, -t, 0.16, 1, 0.16, wood)
      for (const h of [0.39, 0.77]) post.box(side * 15.9, h, -t, 0.12, 0.12, 2.1, oak)
    }
  }
  post.mesh(parent)
}
