import { Cut, glow, gold } from '../../paper.js'
import { banks } from './banks.js'
import { wildlife } from './wildlife.js'

export function heartPiece(parent) {
  const m = new Cut()
  const outline = [[0, -0.4], [-0.4, 0.08], [-0.3, 0.34], [-0.13, 0.37],
    [0, 0.24], [0.13, 0.37], [0.3, 0.34], [0.4, 0.08]]
  for (const side of [-1, 1]) {
    outline.forEach(([x, y], i) => {
      const [u, v] = outline[(i + 1) % outline.length]
      m.triangle([x, y, 0], [u, v, 0], [0, 0, side * 0.19], i < 3 ? '#fc345a' : '#c21346')
      m.beam([x, y, 0], [u, v, 0], 0.031, gold)
    })
  }
  const gem = m.mesh(parent)
  glow(gem, 0, 0, 0, 2)
  return gem
}

export function moveHeart(gem, p, time) {
  const near = Math.hypot(p.x - gem.position.x, p.s + gem.position.z) < 2.45
  gem.position.y = near ? 0.85 + 0.14 * Math.sin(time * 3) : 0.13
  gem.scale.setScalar(near ? 1 : 0.34)
  gem.rotation.set(-0.52, Math.sin(time * 2) * 0.55, 0)
}

export function frogPond(parent, croak) {
  const foldTrees = banks(parent), animate = wildlife(parent)
  let time = 0, reveal = 0, nextCall = 1.4
  return (s, dt, x, reduce, { quiet }) => {
    if (!reduce) time += dt
    foldTrees(s, dt, x, reduce)
    if (quiet < 1) nextCall = 1.4
    if (quiet > nextCall) {
      croak(nextCall < 2 ? 310 : 226)
      nextCall += nextCall < 2 ? 0.84 : 4.9
    }
    // Let the last hatchling settle before the family tucks away again.
    reveal = Math.max(quiet, Math.min(6.2, reveal) - 3 * dt)
    animate(time, reveal)
  }
}
