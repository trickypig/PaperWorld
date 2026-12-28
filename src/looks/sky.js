import { gold, ink } from '../paper.js'

// Colors and eyes shared by the creatures of the Cloud Isles.
export const navy = '#17264d', jade = '#008899', frost = '#c4fcff', plum = '#502275'

export function eyes(m, x, y, z) {
  for (const side of [-1, 1]) {
    m.blade([side * 0.04, y - 0.07, z], [side * x, y + 0.12, z - 0.07], 0.077, gold)
    m.box(side * x * 0.59, y + 0.007, z + 0.012, 0.036, 0.095, 0.024, ink)
  }
}
