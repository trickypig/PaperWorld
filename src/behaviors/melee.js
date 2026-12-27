import { inRange, statsOf } from './shared.js'

// Foxes and stone guards close in and swipe. Other enemies build on these hooks.
export const melee = {
  prepare(f, d, dt, { p }) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    // Lead with the camera-facing paw, then alternate on successive attacks.
    if (f.walk) f.swipeSide = f.swipeSide ? -f.swipeSide : p.x > f.x ? -1 : 1
    return true
  },
  strike(f, d, { damage, heavy }) {
    const stats = statsOf(f)
    if (f.swipeSide) f.swipeAge = 0
    if (d < f.range) damage(heavy(stats.damage))
    f.cd = stats.cooldown
  },
}
