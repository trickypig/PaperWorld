import { choose, shade, gold, TAU } from './paper.js'
import { roostHeight } from './story.js'

const rock = ['#353055', '#483563', '#2c3152', '#403e72']
const quartz = ['#9370df', '#8453cf', '#bd7bda']
const jade = ['#34cbd0', '#39d7b6', '#52accf']

function crystal(m, x, y, z, h, tilt, c) {
  const w = h * 0.16, dx = h * tilt
  m.rings(x, y, z, [
    [0, w], [h * 0.7, w, w, dx * 0.7], [h, 0.005, 0.005, dx],
  ], 5, [c, shade(c, 1.65)])
  m.blade([x, y, z + w], [x + dx * 0.7, y + h * 0.7, z + w], w * 0.065, '#ddffff')
}

function mushrooms(m, x, z, r) {
  for (let j = 0; j < 3; j++) {
    const h = 0.88 - j * 0.24 + r() * 0.13
    const u = x + j * 0.17, v = z + j * 0.26
    m.tube(u, 0, v, h * 0.111, h * 0.73, '#97cbbf', 6, h * 0.064)
    m.rings(u, 0, v, [
      [h * 0.61, h * 0.09], [h * 0.68, h * 0.4], [h * 0.83, h * 0.32], [h, h * 0.08],
    ], 8, ['#d7fff7', '#41ecd5', '#2aa4c0'])
    for (let k = 0; k < 4; k++) {
      const a = TAU * k / 4
      m.tube(u + Math.sin(a) * h * 0.21, h * 0.88, v + Math.cos(a) * h * 0.21, h * 0.05, h * 0.05, '#f8ffc8', 5)
    }
  }
}

// Keep the tall formations beyond the playable strip, with low outcrops along its rim.
export function caveEdge(m, kind, x, z, side, r, nextX, roost) {
  const narrows = kind === 'narrows', grotto = kind === 'grotto'
  const colors = kind === 'geode' ? quartz : jade
  if (narrows) {
    const post = z % 3 === 0
    if (post) {
      m.tube(x, 0, z, 0.1, 1.08, '#753e44', 6)
      m.tube(x, 0.98, z, 0.116, 0.09, gold, 6)
    }
    m.beam([x, post ? 0.89 : 0.73, z], [nextX, (z - 1) % 3 === 0 ? 0.89 : 0.73, z - 1], 0.041, '#d69764')
  } else {
    m.rings(x + side * 0.48, 0, z, [
      [-0.63, 1, 1.15], [0.1, 0.98, 0.86], [0.17 + r() * 0.42, 0.45, 0.48, side * 0.21],
    ], 6, choose(r, rock))
    if (grotto && r() < 0.43) mushrooms(m, x - 0.34 * side, z, r)
    else if (r() < 0.62) crystal(m, x, 0.13, z, 0.34 + r() * 0.86, side * (r() - 0.4), choose(r, colors))
  }
  if (z % 4 !== 0) return
  const u = x + side * (narrows ? 5 + r() * 4 : 2.85 + r() * 2)
  const h = 0.85 + r() * 2.8
  m.rings(u, 0, z, [
    [-0.65, 2.75, 2.6], [h * 0.41, 1.82, 2.12], [h, 0.88, 1.13, side * 0.56],
  ], 7, [choose(r, rock), choose(r, rock)])
  if (roost) {
    // A projecting shelf over each bat perch, with stalactites along its outer edge.
    const outer = x + side * 2.3
    const y = roostHeight + 0.49
    m.rings(outer, y, z, [
      [-y - 0.7, 2.1], [-1.8, 1.07], [0, 1.48, 1.1, -side * 0.27], [0.59, 1.7], [5.6, 0.14, 0.2, side],
    ], 6, choose(r, rock))
    m.rings(x, y, z, [[0, 1.48, 0.73], [0.55, 1.63, 0.94, side * 0.39], [1.67, 0.32, 0.6, side * 1.2]], 6, '#443869')
    for (let j = 0; j < 4; j++) {
      const length = 0.35 + r() * 0.9
      m.tube(x + side * (j * 0.36 - 0.24), y - length, z + 0.42, 0.02, length + 0.22, choose(r, rock), 5, 0.25)
    }
  }
  for (let j = -1; j <= 1; j++)
    crystal(m, u + j * 0.57, h * 0.55, z + r() * 0.6, (j ? 1.6 : 3.3) + r() * 2.3, j * 0.31,
      choose(r, r() < 0.8 ? colors : quartz))
}
