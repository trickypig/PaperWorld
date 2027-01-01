import { Cut, TAU, choose, group, shade } from '../../paper.js'
import { maple } from '../../village.js'

const bark = '#402037'
export const autumn = ['#bf1640', '#ee392c', '#ff6731', '#ffac2e']

// Big low branches make shelves of foliage. Cut the leaf silhouettes along
// the edges where they stand out against the light between the trees.
export function oldMaple(parent, x, y, z, r, size, amber = false) {
  const g = group(parent, x, y, z), m = new Cut()
  g.scale.setScalar(size)
  g.rotation.y = r() * TAU
  const trunk = [[0, -0.3, 0], [-0.38, 1.38, 0], [0.12, 2.48, -0.22], [0.46, 4.05, 0], [0, 5.79, 0.18]]
  for (let i = 0; i < 4; i++) m.beam(trunk[i], trunk[i + 1], 0.54 - i * 0.1, bark, 8, 0.45 - i * 0.1)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, u = Math.sin(a), v = Math.cos(a)
    const reach = i < 7 ? 2.55 + r() : r() * 2, h = i < 7 ? 3.35 + r() * 1.36 : 5.12 + r() * 0.9
    const mid = [u * reach * 0.83, h - 1.02, v * reach * 0.72], end = [u * reach, h, v * reach]
    m.beam([0, 0.64, 0], [u * 1.6, -0.14, v * 1.6], 0.34, bark, 5, 0.035)
    m.beam(trunk[i < 7 ? 2 : 3], mid, 0.2, bark, 7, 0.103)
    m.beam(mid, end, 0.127, bark, 6, 0.068)
    const color = autumn[(amber ? 1 : 0) + (i < 7 ? 0 : 1) + (r() < 0.4 ? 1 : 0)]
    for (const k of [-1, 0, 1]) {
      const px = end[0] + v * k * 0.87, py = h + r() * 0.52, pz = end[2] - u * k * 0.8
      m.rings(px, py - 0.47, pz, [[0, 0.62], [0.47, 1.45, 1.23], [1.14, 0.84, 0.85], [1.37, 0.24]], 7,
        [shade(color, 0.42), color, shade(color, 1.34)], r())
      for (let j = 0; j < 10; j++) {
        const a = r() * TAU
        maple(m, px + 1.26 * Math.sin(a), py + r() * 0.68, pz + 1.1 * Math.cos(a), 0.29 + r() * 0.42,
          shade(color, choose(r, [0.64, 1.18, 1.54])), a * 2)
      }
    }
  }
  m.mesh(g)
}

// A folded fir silhouette, with the underside of each tier a deeper blue.
export function cedar(m, x, y, z, h) {
  m.tube(x, y, z, h * 0.046, h * 0.6, bark, 6, h * 0.022)
  for (let j = 0; j < 5; j++) {
    const w = h * (0.224 - j * 0.029)
    m.rings(x, y + h * (0.24 + j * 0.125), z, [[0, w * 0.58], [h * 0.042, w], [h * 0.27, 0.01]], 7,
      ['#11263c', ['#143246', '#12424b', '#205859', '#27615a', '#38796a'][j]], j)
  }
}
