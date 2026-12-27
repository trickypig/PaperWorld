import { lineUpGust, ram } from './ram.js'
import { bearing, enraged, statsOf } from './shared.js'

// The Roc alternates the ram's gust with a fan of feathers.
export const roc = {
  tick: ram.tick,
  prepare(f, d, dt, arena) {
    const { volley } = statsOf(f)
    if (f.volley && d < volley.attackRange) {
      f.aim = bearing(f, arena.p)
      f.wind = volley.windup
    } else lineUpGust(f, d, dt, arena)
    return true
  },
  strike(f, d, arena) {
    if (f.gust) {
      ram.strike(f, d, arena)
      f.volley = true
      return
    }
    const { volley } = statsOf(f)
    const spread = enraged(f) ? volley.enragedFeathers : volley.feathers
    for (let j = -spread; j <= spread; j++) arena.fire(f, f.aim + j * 0.33, 'feather')
    f.volley = false
    f.cd = volley.cooldown
  },
}
