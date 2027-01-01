import { Cut, TAU, choose, random } from '../../paper.js'
import { repaired } from '../../millRepair.js'
import { pathOpen } from '../../story.js'
import { oak, wood } from '../west/farm.js'
import { trailDistance } from '../trail.js'
import { furnish } from './camp.js'
import { surroundings } from './pit.js'
import { parchment, rubble, starlight, star } from './stone.js'
import { exits, mesa, rails, rim, solids, sundial } from './layout.js'

// Worn ways between the exits and the sundial.
const worn = exits.map(o => [[o.x, o.s], [o.x - o.dx * 4, o.s - o.ds * 4], [sundial.x, sundial.s]])
const clear = (x, s, gap) => solids.every(([u, v, d]) => Math.hypot(u - x, v - s) > d + gap)

function ground(parent, r) {
  const m = new Cut()
  // Flakes of card, paler where feet have passed.
  for (let i = 0; i < 1900; i++) {
    const x = (r() - 0.5) * 33, s = mesa.s + (r() - 0.5) * 20
    if (rim(x, s) > 0.86) continue
    const path = trailDistance(worn, x, s) < 1.15 + r() * 0.5
    const size = path ? 0.25 + r() * 0.4 : 0.15 + r() * 0.5
    m.rings(x, 0.004 + r() * 0.012, -s, [[0, size, size * 0.7], [0.012, size * 0.94, size * 0.64]], 6,
      choose(r, path ? ['#e6bf98', '#e0b48c', '#ebc8a3'] : ['#c99577', '#c48d74', '#cf9f80', '#b98276', '#d6a986']), r() * TAU)
  }
  for (let i = 0; i < 260; i++) {
    const x = (r() - 0.5) * 32, s = mesa.s + (r() - 0.5) * 19
    if (rim(x, s) > 0.9 || trailDistance([...worn, rails], x, s) < 1.2) continue
    if (r() < 0.62) rubble(m, r, x, 0, -s, 0.05 + r() * 0.13)
    // Dry grass grows through the cracks.
    else for (const k of [-1, 0, 1]) m.blade([x, 0, -s], [x + k * 0.16, 0.22 + r() * 0.3, -s + r() * 0.1], 0.05, choose(r, ['#a59a4c', '#8a8a45', '#c4a650']))
  }
  // A few gold flecks near the pit, where the ore came up.
  for (let i = 0; i < 9; i++) {
    const x = 5 + r() * 8, s = 13 + r() * 3
    if (rim(x, s) < 0.8 && clear(x, s, 0.1)) star(m, x, 0.05, -s, 0.08 + r() * 0.06, starlight, { turn: r() * 6 })
  }
  // Broken stone lines the edge, with a rope fence where there is a view.
  for (let i = 0; i < 110; i++) {
    const a = i * TAU / 110, u = Math.cos(a), v = Math.sin(a)
    const d = ((u / mesa.width) ** 4 + (v / mesa.depth) ** 4) ** -0.25 * 0.965, x = u * d, s = mesa.s + v * d
    if (exits.some(o => Math.hypot(o.x - x, o.s - s) < 2.9) || (x < -13 && s > 4.5 && s < 11) || (x > 2.5 && s > 14)) continue
    rubble(m, r, x, -0.1, -s, 0.24 + r() * 0.36)
  }
  const fence = points => points.forEach(([x, s], i) => {
    m.box(x, 0.5, -s, 0.16, 1.05, 0.16, wood)
    m.box(x, 1.05, -s, 0.22, 0.08, 0.22, oak)
    if (!i) return
    const [px, ps] = points[i - 1], at = t => [px + (x - px) * t, 0.86 - 0.8 * t * (1 - t), -(ps + (s - ps) * t)]
    for (let k = 0; k < 5; k++) m.beam(at(k / 5), at((k + 1) / 5), 0.035, parchment, 4)
  })
  fence([[-16, 5.9], [-16.2, 7.4], [-16.1, 8.9]])
  fence([[3.6, 18.4], [5, 18.4], [6.4, 18.3]])
  fence([[11.6, 18.1], [13, 17.4], [14.4, 16.5], [15.4, 15], [15.9, 13.3]])
  m.mesh(parent, 0, 0, 0, undefined, false)
}

export function campScenery(parent) {
  const r = random(4207), around = surroundings(parent, r)
  ground(parent, r)
  const slide = furnish(parent, r)
  slide(false)
  let time = 0
  around(0, 0, true, false)
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) time += dt
    slide(!!p && pathOpen(p, 'oreSlide'))
    around(time, dt, reduce, repaired(p), p?.flags?.foremanResting)
  }
}
