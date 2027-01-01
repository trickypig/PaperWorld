import { Cut, TAU, glow, group } from '../../paper.js'

// A handful of bright flecks on each bank, moving independently of the
// downward drift of leaves. One shared mesh for all the little lights.
export function fireflies(parent, r, count, place) {
  const dot = new Cut()
  dot.rings(0, 0, 0, [[-0.05, 0], [0, 0.047], [0.05, 0]], 5, '#fffdb0')
  const first = group(parent)
  dot.mesh(first, 0, 0, 0, 'light')
  glow(first, 0, 0, 0, 0.84)
  const motes = Array.from({ length: count }, (_, i) => {
    const g = i ? first.clone() : first
    if (i) {
      g.children[0].userData.shared = true
      parent.add(g)
    }
    const [x, y, z] = place(i)
    return { g, x, y, z, phase: r() * TAU, speed: 0.53 + r() * 0.67 }
  })
  return (t, s) => {
    for (const { g, x, y, z, phase, speed } of motes) {
      g.visible = Math.abs(z + s) < 28
      if (!g.visible) continue
      const u = t * speed + phase
      g.position.set(x + 0.64 * Math.cos(u), y + 0.27 * Math.sin(1.7 * u), z + 0.56 * Math.sin(u))
      g.scale.setScalar(0.32 + 0.87 * (0.5 + 0.5 * Math.sin(u * 2.5)) ** 2)
    }
  }
}
