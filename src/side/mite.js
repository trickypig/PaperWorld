import { Cut, glow, gold, group, ink } from '../paper.js'
import { star, starlight } from '../clearings/oldQuarry/stone.js'

// A speck of gold with six quick legs, and somewhere it would like you to see. It runs along the
// corners of `route`, then waits before the next one sets out. Returns (t, reduce) => {}.
export function starMite(parent, route) {
  const g = group(parent), m = new Cut()
  g.name = 'mite'
  star(m, 0, 0.12, 0, 0.15, starlight, { up: true })
  star(m, 0, 0.12, 0.04, 0.08, gold, { up: true })
  for (const side of [-1, 1]) for (const k of [0, 1]) m.beam([side * 0.06, 0.08, 0], [side * (0.13 + k * 0.05), 0, 0.03], 0.014, ink, 3)
  m.mesh(g, 0, 0, 0, 'light', false)
  glow(g, 0, 0.12, 0, 0.75)

  const legs = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1])), distance = legs.reduce((a, b) => a + b)
  function along(d) {
    let i = 0
    while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]
    const u = Math.min(1, d / legs[i])
    return route[i].map((v, k) => v + (route[i + 1][k] - v) * u)
  }
  return (t, reduce) => {
    // Three seconds of scurrying out of every seven.
    const mark = reduce ? distance - legs.at(-1) - 0.4 : (t % 7) / 3 * distance
    g.visible = mark < distance
    if (g.visible) g.position.set(...along(mark), 0.95)
  }
}
