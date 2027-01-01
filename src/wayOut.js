import { Cut, choose, group, lightPool, random } from './paper.js'

const maple = ['#f3a02c', '#e2612c', '#ffcb52', '#c93a2b']

// The hint that a path leads out of the scene: warm light on the ground and leaves blowing
// along it toward the next place. `o` faces outward along dx, ds.
export function wayOut(g, b, o, leafage = maple) {
  const { dx, ds, quiet } = o, r = random(311 + Math.round(o.x * 7 + o.s * 3))
  lightPool(g, dx ? 5.4 : 3.6, dx ? 3.6 : 5.4, quiet)
  const leaves = Array.from({ length: quiet ? 3 : 5 }, (_, j, n = quiet ? 3 : 5) => {
    const leaf = new Cut(), pivot = group(g)
    leaf.blade([0, -0.13, 0], [0, 0.15, 0], 0.085, choose(r, leafage))
    leaf.mesh(pivot, 0, 0, 0, undefined, false)
    return { pivot, start: j / n + r() * 0.1, across: (r() - 0.5) * 2, height: 0.25 + r() * 0.6, spin: r() * 6 }
  })
  o.drift = t => {
    for (const { pivot, start, across, height, spin } of leaves) {
      const u = (start + t * 0.13) % 1, along = u * 5.4 - 2.6
      const sway = across + 0.3 * Math.sin(u * 7 + spin)
      pivot.position.set(dx * along - ds * sway, height + 0.18 * Math.sin(u * 11 + spin), -(ds * along + dx * sway))
      pivot.rotation.set(u * 9 + spin, u * 6, spin + u * 4)
      // Grow and shrink at the ends of the journey, so that no leaf pops into view.
      pivot.scale.setScalar(Math.min(1, u * 6, (1 - u) * 6))
    }
  }
  o.drift(0)
}
