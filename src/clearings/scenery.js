import { Cut, choose, random, shadow, cream, gold } from '../paper.js'
import { tree } from '../village.js'
import { exits } from './layout.js'
import { ciderScenery } from './cider/scenery.js'
import { birchScenery } from './birch/scenery.js'
import { orchardScenery } from './orchard/scenery.js'
import { poolScenery } from './pool/scenery.js'
import { cider } from './cider/layout.js'
import { birch } from './birch/layout.js'
import { orchard } from './orchard/layout.js'
import { pool } from './pool/layout.js'

const builders = new Map([[cider, ciderScenery], [birch, birchScenery]])

// Paths, gaps in the fence and the destination signs all use the same exit coordinates.
export function clearingScenery(parent, i, area) {
  if (area === orchard) return orchardScenery(parent)
  if (area === pool) return poolScenery(parent)
  const r = random(127 * i), m = new Cut(), doors = exits(i)
  const lane = (x, s) => doors.some(o => o.dx
    ? Math.abs(s - 9) < 1.65 && x * o.dx >= -1.6
    : Math.abs(x - o.x) < 1.5 && (s - 9) * o.ds >= -1.4)
  m.box(0, -0.3, -9, 100, 0.6, 88, '#a2a244')
  for (let x = -19; x < 20; x += 0.6) {
    for (let s = -6; s < 26; s += 0.55) {
      if (lane(x + r() * .23, s + r() * .23)) {
        m.box(x, .012, -s, .61, .025 + r() * .008, .56, choose(r, ['#dfa76e', '#edbb7e', '#e2b574']))
        if (r() < .15) m.box(x, .035, -s, .14, .01, .08, '#bb7c4b', 0, 0, r())
      } else if (!area.blocked?.(x, s) && r() < .45) {
        const h = .13 + r() * .31
        for (const k of [-1, 0, 1])
          m.blade([x, 0, -s], [x + k * h * .58, h * (.65 + r() * .35), -s + .13], .06,
            choose(r, ['#526c39', '#798d2c', '#d7b32a']))
        if (r() < .16) m.tube(x, h, -s, .1, .055, choose(r, [cream, gold, '#fa6332']), 5)
      }
    }
  }
  for (const side of [-1, 1]) {
    for (const vertical of [true, false]) {
      const end = vertical ? 19 : 13
      for (let j = vertical ? -1 : -13; j < end; j++) {
        const x = vertical ? side * 13 : j + .5
        const s = vertical ? j + .5 : 9 + side * 10
        if (doors.some(o => Math.hypot(x - o.x, s - o.s) < 2.1)) continue
        if (area === birch && Math.abs(x) < 2.5) continue
        m.box(x, .42, -s, .15, .95, .15, '#714034')
        for (const h of [.32, .68]) m.box(x, h, -s, vertical ? .09 : 1.03, .12, vertical ? 1.03 : .09, '#975534')
      }
    }
    for (let j = 0; j < 9; j++) {
      const x = j * 4 - 16
      if (!lane(x, 9 + side * 15)) tree(parent, x, -9 - side * (15 + r() * 3), r, .72 + r() * .42, r() < .6)
      const s = j * 3 - 3
      if (!lane(side * 17, s)) tree(parent, side * (16 + r() * 3), -s, r, .8, r() < .65)
    }
  }
  const trees = area.trees.map(([x, s]) => {
    shadow(parent, x, -s, 3)
    return tree(parent, x, -s, r, .56)
  })
  builders.get(area)(parent, m, r, trees)
  m.mesh(parent)
  return (s, dt, x, reduce) => {
    trees.forEach((g, index) => {
      const [tx, ts] = area.trees[index]
      const behind = s > ts && s - ts < 5 && Math.abs(x - tx) < 2.6
      g.scale.y += ((behind ? .08 : .56) - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 14))
    })
  }
}
