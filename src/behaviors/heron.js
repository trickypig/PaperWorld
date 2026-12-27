import { inRange, statsOf } from './shared.js'
import { stag } from './stag.js'

export const heron = {
  prepare(f, d) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    return true
  },
  // The beak stretches as far as the knight, up to its full reach.
  warn(f, d) {
    f.strikeReach = Math.min(d, f.range)
  },
  strike(f, d, arena) {
    f.swipeAge = 0
    stag.strike(f, d, arena)
  },
}
