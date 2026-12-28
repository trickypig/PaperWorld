import { Cut, choose, ink } from './paper.js'
import { banner, bunting, house, lantern, millwheel, tree } from './village.js'

// Four trees in every stretch of road. `pine(j)` picks the kind of each one.
const trees = ({ gap = 1.37, size = 0.72, vary = 1.021, clearing = 0, pine }) => ({ chunk, x, s, side, r }) => {
  if (clearing && s % clearing === 4) return
  for (let j = 0; j < 4; j++) {
    const u = x + side * (gap + r() * 5)
    tree(chunk, u, -s + r() * 8 - 4, r, size + r() * vary, pine(j))
  }
}

function yard({ chunk, base, x, s, side, r }) {
  tree(chunk, x + side * (s === 4 ? 2.2 : 3.24), -s + 4.71, r, (s === 4 ? 1.12 : 0.84) + r() * 0.38)
  if (side < 0 && s % 30 === 4) bunting(chunk, base, -s - 3.54)
  if (s > 9) house(chunk, x + side * 8.2, -s - 2.27, r)
}
function cottage({ chunk, x, s, side, r }) {
  house(chunk, x + side * (s === 4 ? 1.61 : 2.1 + r() * 2), -s, r, side === -1 && s % 20 === 4)
}

// What stands on each side of the road, called once for every ten metres and each side.
//   chunk     group to add to
//   base, x   the middle and the edge of the road
//   s, side   distance from the entrance, and -1 for left or 1 for right
//   r         the area's random numbers, so it looks the same on every visit
//   turn      add a mesh to this list to spin it like a mill wheel
export const decor = {
  village(spot) {
    cottage(spot)
    const { chunk, x, s, side, turn } = spot
    if (s === 14 && side === 1) turn.push(millwheel(chunk, x + side * 1.46, -s + 1.22))
    yard(spot)
  },
  mills(spot) {
    const { chunk, x, s, side, turn } = spot
    if (s % 20 !== 4) {
      cottage(spot)
      if (side === 1) turn.push(millwheel(chunk, x + side * 1.46, -s + 1.22))
    }
    yard(spot)
  },
  maples: trees({ pine: () => false }),
  pines: trees({ pine: () => true }),
  mixedTrees: trees({ pine: (j) => j % 2 === 1 }),
  distantPines: trees({ gap: 6, size: 0.39, vary: 0.42, clearing: 20, pine: () => true }),
  hollow({ chunk, x, s, side, r }) {
    for (let j = 0; j < 3; j++) tree(chunk, x + side * (2 + r() * 3), -s + r() * 7, r, 1.6 + r() * 0.4)
    lantern(chunk, x - side * 0.61, 1.04, -s, 0.87, true)
  },
  flags({ chunk, x, s }) {
    const flags = new Cut()
    flags.tube(x, 0, -s, 0.049, 3.99, ink)
    banner(flags, x, 4, -s, 1.26)
    flags.mesh(chunk)
  },
  bookshelves({ chunk, x, s, side, r }) {
    const books = new Cut()
    for (let j = 0; j < 5; j++) {
      books.box(x + side, j * 0.641 + 0.08, -s, 0.762, 0.155, 7, '#382039')
      for (let k = 0; k < 32; k++)
        books.box(
          x + side * 0.97,
          j * 0.641 + 0.383,
          -s - 3.24 + k * 0.207,
          0.637,
          0.348 + r() * 0.19,
          0.191,
          choose(r, ['#d62931', '#97513c', '#288b89', '#773358', '#946429', '#3872a5']),
        )
    }
    books.mesh(chunk)
  },
}
