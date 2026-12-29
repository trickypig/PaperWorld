import { canStand, heart, pondMotion } from './layout.js'

// Preview state only. Walking and jumping use the same safe corridor across the water.
export function visit(claimed = false) {
  const p = { x: -3.95, s: 9, angle: 1.15, height: 0, quiet: 0, pace: 0, claimed }
  const { jump, tick } = pondMotion(p)
  function move(dt, dx, ds) {
    tick(dt, dx || ds)
    const distance = 5.4 * dt / Math.max(1, Math.hypot(dx, ds))
    const x = p.x + dx * distance, s = p.s + ds * distance
    if (dx || ds) p.angle = Math.atan2(dx, -ds)
    const startX = p.x, startS = p.s
    if (canStand(x, p.s)) p.x = x
    if (canStand(p.x, s)) p.s = s
    const step = Math.hypot(p.x - startX, p.s - startS)
    p.pace += step * 2.4
    if (!p.height && Math.hypot(p.x - heart.x, p.s - heart.s) < 0.89) p.claimed = true
    return step > 0
  }
  return { p, jump, move }
}
