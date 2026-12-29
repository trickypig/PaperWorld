import { cream, gold } from '../../paper.js'
import { lantern } from '../../village.js'

export function birchScenery(parent, m, r) {
  m.box(0, .02, -9, 4.8, .06, 75, '#3297ac')
  for (let i = 0; i < 126; i++)
    m.box(r()*4-2, .057, r()*36-27, .13+r()*.63, .008, .05, i%3 ? '#79ccc0' : cream)
  for (let j = 0; j < 16; j++)
    m.box(-3 + (j+.5) * .375, .04, -9, .36, .09, 4.3, j%2 ? '#dfab75' : '#e7b988')
  for (const side of [-1, 1]) {
    m.box(side * 2.45, .06, -9, .14, .1, 75, '#bd9158')
    const s = 9 + side * 2.15
    m.box(0, .8, -s, 6, .14, .16, cream)
    m.box(0, .38, -s, 6, .09, .1, '#a55037')
    for (const x of [-3, -1.5, 0, 1.5, 3]) {
      m.box(x, .56, -s, .22, 1.1, .22, '#ffedbf')
      m.box(x, 1.13, -s, .3, .1, .3, gold)
      if (Math.abs(x) === 3) lantern(parent, x, 1.2, -s, .8)
    }
  }
}
