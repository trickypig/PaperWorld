import { bearing, inRange, statsOf } from './shared.js'

// Spiders spit a web from a distance and bite up close.
export const spider = {
  tick(f, dt) {
    if (f.webCooldown) f.webCooldown = Math.max(0, f.webCooldown - dt)
  },
  prepare(f, d, dt, { hero }) {
    const { web, windup } = statsOf(f)
    if (!f.webCooldown && !hero.webbed && d > web.minRange && d < web.maxRange) {
      f.spitting = true
      f.wind = web.windup
      return true
    }
    if (!inRange(f, d)) return false
    f.wind = windup
    return true
  },
  strike(f, d, { p, fire, damage, heavy }) {
    const stats = statsOf(f)
    if (f.spitting) {
      fire(f, bearing(f, p), 'web', stats.web.shotSize)
      f.spitting = false
      f.webCooldown = stats.web.reload
      f.cd = stats.web.cooldown
      return
    }
    if (d < f.range) damage(heavy(stats.damage))
    f.cd = stats.cooldown
  },
}
