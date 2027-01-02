import { tuning } from '../tuning.js'
import { heading, inRange, statsOf } from './shared.js'

export const boar = {
  prepare(f, d, dt, { p, move }) {
    if (!inRange(f, d)) return false
    const { x, s } = heading(f, p, d)
    // Stop the warning and the rush at the same road edge or gate, even on a bend.
    const probe = { x: f.x, s: f.s }
    const steps = Math.ceil((d + 1.8) / 0.1)
    let length = 0
    for (let i = 1; i <= steps; i++) {
      const tx = f.x + x * i * 0.1,
        ts = f.s + s * i * 0.1
      move(probe, tx, ts)
      if (probe.x !== tx || probe.s !== ts) break
      length = i * 0.1
    }
    f.wind = statsOf(f).windup
    f.charge = { x, s, length, remaining: length, rest: 0, hit: false }
    return true
  },
  // The charge counts down its own warning, then rushes and rests.
  busy(f, dt, { p, hero, world, damage, shove }) {
    const c = f.charge
    if (!c) return false
    const stats = statsOf(f)
    if (f.wind > 0) {
      f.wind -= dt
      return true
    }
    if (c.rest > 0) {
      c.rest -= dt
      if (c.rest <= 0) f.charge = null
      return true
    }
    // Brake over the last stretch and keep the tusks on the original heading.
    const speed = Math.min(stats.chargeSpeed, 2 + 9 * c.remaining)
    const step = Math.min(c.remaining, dt * speed)
    const dx = p.x - f.x,
      ds = p.s - f.s
    const along = dx * c.x + ds * c.s
    const across = Math.abs(dx * c.s - ds * c.x)
    f.x += c.x * step
    f.s += c.s * step
    f.walked += step
    c.remaining -= step
    if (!c.hit && across < tuning.hazards.chargeRadius && along >= -0.3 && along <= step + 1.2) {
      c.hit = true
      if (!hero.safe && p.hp > 0) {
        damage(stats.damage)
        hero.webbed = hero.frozen = 0
        // Skid short of the knocked-back knight instead of coming to rest on top of them.
        c.remaining = Math.min(c.remaining, 0.84)
        if (stats.knockback) shove({ x: c.x, s: c.s, time: stats.knockback })
      }
    }
    if (!c.remaining) {
      c.rest = stats.rest
      world.spark(f.x, f.s, 0.18, 8)
    }
    return true
  },
}
