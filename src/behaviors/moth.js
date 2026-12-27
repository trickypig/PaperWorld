import { bearing, inRange, statsOf } from './shared.js'

export const moth = {
  prepare(f, d) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    return true
  },
  strike(f, d, { p, fire }) {
    const stats = statsOf(f)
    fire(f, bearing(f, p), 'bolt', stats.shotSize)
    f.cd = stats.cooldown
  },
}
