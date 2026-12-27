import { bearing, inRange, statsOf } from './shared.js'

export const crab = {
  prepare(f, d) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    return true
  },
  strike(f, d, { p, world, fire, damage, heavy }) {
    const stats = statsOf(f)
    const a = bearing(f, p)
    f.swipeAge = 0
    world.spark(f.x, f.s, 0.18, 12)
    if (d < f.range) damage(heavy(stats.damage))
    for (let j = 0; j < stats.shots; j++) fire(f, a + (2 * Math.PI * (j + 0.5)) / stats.shots, 'shard')
    f.cd = stats.cooldown
  },
}
