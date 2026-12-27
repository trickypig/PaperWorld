import { fx } from '../audio.js'
import { dist, inRange, statsOf } from './shared.js'

// Lightning lands where the knight stood when the warning began.
export const jelly = {
  tick(f, dt) {
    if (f.lightning) f.lightning = Math.max(0, f.lightning - dt)
  },
  prepare(f, d, dt, { p }) {
    if (!inRange(f, d)) return false
    f.strike = { x: p.x, s: p.s }
    f.wind = statsOf(f).windup
    return true
  },
  strike(f, d, { p, world, damage, heavy }) {
    const stats = statsOf(f)
    if (dist(p, f.strike) < f.range) damage(heavy(stats.damage))
    world.spark(f.strike.x, f.strike.s, 0.3, 14)
    fx('crash')
    f.lightning = 0.22
    f.strike = null
    f.cd = stats.cooldown
  },
  // A sword hit can't interrupt a strike that is already on its way.
  struck(f, { stagger }) {
    if (!f.strike) stagger(f)
  },
}
