import { Cut, choose, group, red } from '../paper.js'

// A wattle hurdle across a path that doesn't lead anywhere yet, facing dx, ds.
export function hurdle(parent, { x, y = 0, s, dx }, r) {
  const g = group(parent, x, y, -s), m = new Cut(), half = 1.15
  g.rotation.y = dx ? Math.PI / 2 : 0
  for (const side of [-1, 1]) m.box(side * half, 0.55, 0, 0.16, 1.25, 0.16, '#6b3b31', side * 0.05)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const u = -half + (j * half) / 3, bow = (j + i) % 2 ? 0.07 : -0.07
      m.beam([u, 0.17 + i * 0.13, -bow], [u + half / 3, 0.17 + i * 0.13, bow], 0.055, choose(r, ['#a87646', '#956139', '#b98852']), 4)
    }
  m.triangle([half, 1.14, 0.12], [half + 0.08, 0.8, 0.14], [half + 0.6, 0.9, 0.12], red)
  m.mesh(g)
}
