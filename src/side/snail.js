import { Cut, TAU, cream, glow, group, ink } from '../paper.js'

// A light in a shell, going somewhere at its own pace. It follows the corners of `route` and then sets out
// again. Returns (t, reduce) => {}.
export function lanternSnail(parent, route) {
  const g = group(parent), m = new Cut(), lamp = new Cut()
  g.name = 'snail'
  m.rings(0.02, 0.08, 0, [[-0.08, 0.34, 0.12], [0.02, 0.32, 0.13], [0.08, 0.18, 0.08]], 8, ['#a9b27a', '#c3c98e'])
  for (const s of [-1, 1]) {
    m.beam([0.28, 0.12, s * 0.04], [0.4, 0.32, s * 0.09], 0.018, '#c3c98e', 4)
    m.beam([0.4, 0.32, s * 0.09], [0.42, 0.34, s * 0.1], 0.034, ink, 6)
  }
  // The shell is a paper lantern wound into a curl.
  for (let j = 0; j < 15; j++) {
    const at = i => { const a = i * TAU / 8, r = 0.27 * (1 - i / 19); return [-0.08 + r * Math.cos(a), 0.34 + r * Math.sin(a), 0] }
    lamp.beam(at(j), at(j + 1), 0.13 * (1 - j / 22), j % 3 ? '#ffd27a' : cream, 7)
  }
  m.mesh(g)
  lamp.mesh(g, 0, 0, 0, 'light', false)
  glow(g, -0.08, 0.36, 0.1, 1.9)
  const legs = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1])), total = legs.reduce((a, b) => a + b)
  return (t, reduce) => {
    let d = reduce ? total * 0.5 : t * 0.32 % total, i = 0
    while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]
    const [a, b] = [route[i], route[i + 1]], u = Math.min(1, d / legs[i])
    g.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.72)
    g.rotation.y = b[0] < a[0] ? Math.PI : 0
    g.scale.x = reduce ? 1 : 1 + 0.07 * Math.sin(t * 2.6)
  }
}
