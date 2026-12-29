import { gold, red } from '../../paper.js'
import { lantern, house } from '../../village.js'

export function ciderScenery(parent, m, r) {
  house(parent, -5, -20, r, true).scale.setScalar(.84)
  for (const s of [6.6, 11.4]) {
    m.box(4, 1.9, -s, .42, 3.8, .42, '#69322f')
    m.box(4, .32, -s, .66, .64, .66, '#955944')
    m.box(4, 3.42, -s, .53, .16, .53, gold)
    lantern(parent, 4, 3.8, -s, .9)
  }
  for (let j = 0; j < 9; j++) {
    const t = j / 9, z = -6.6 - t * 4.8
    const y = 3.55 - Math.sin(t * Math.PI) * .55
    m.beam([4,y,z], [4,3.55 - Math.sin((j+1) / 9 * Math.PI) * .55,z-.54], .034, '#482638')
    m.triangle([4,y,z],[4,y,z-.42],[4,y-.5,z-.21],j % 2 ? gold : red)
  }
}
