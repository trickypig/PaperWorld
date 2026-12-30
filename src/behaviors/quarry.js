import { tuning } from '../tuning.js'
import { dist, inRange, statsOf } from './shared.js'

export const pebblePelt = {
  prepare(f, d) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    return true
  },
  strike(f, d, { p, world }) {
    // Commit at release. The knight can leave the shadow during the whole flight.
    f.lob = { x: p.x, s: p.s, y: world.elevation(p.x, p.s), age: 0 }
  },
  busy(f, dt, { p, hero, damage, world }) {
    const rock = f.lob
    if (!rock) return false
    rock.age += dt
    const stats = statsOf(f)
    if (rock.age >= stats.flight) {
      world.spark(rock.x, rock.s, 0.15, 9)
      if (!hero.safe && dist(rock, p) < f.range) damage(stats.damage)
      f.lob = null
      f.cd = stats.cooldown
    }
    return true
  },
}

export const rumbleRoll = {
  prepare(f, d, dt, { p, move }) {
    if (!inRange(f, d)) return false
    // Climb back above the knight before rolling down again.
    if (p.s > f.s + 0.5) {
      const offset = p.x < f.x ? 1.6 : -1.6
      const step = dt * statsOf(f).speed
      move(f, f.x + Math.sign(p.x + offset - f.x) * step, f.s + step)
      return true
    }
    const dx = p.x - f.x, ds = Math.min(-0.6, p.s - f.s)
    const norm = Math.hypot(dx, ds), x = dx / norm, s = ds / norm
    const probe = { x: f.x, s: f.s }
    let length = 0
    for (let i = 1; i <= 140; i++) {
      const tx = f.x + x * i / 10, ts = f.s + s * i / 10
      move(probe, tx, ts)
      if (probe.x !== tx || probe.s !== ts) break
      length = i / 10
    }
    if (length < 0.5) return false
    f.charge = { x, s, length, remaining: length }
    f.wind = statsOf(f).windup
    return true
  },
  busy(f, dt, { p, hero, damage, world }) {
    const c = f.charge
    if (!c) return false
    if (f.wind > 0) f.wind -= dt
    else if (c.rest) {
      c.rest -= dt
      if (c.rest <= 0) {
        f.charge = null
        f.cd = statsOf(f).cooldown
      }
    } else {
      const stats = statsOf(f)
      const step = Math.min(c.remaining, dt * stats.chargeSpeed)
      f.x += c.x * step
      f.s += c.s * step
      f.spin = (f.spin ?? 0) + step / 0.82
      c.remaining -= step
      if (!c.hit && dist(p, f) < tuning.hazards.chargeRadius) {
        c.hit = true
        if (!hero.safe) damage(stats.damage)
      }
      if (!c.remaining) {
        c.rest = c.length < 14 ? stats.rest : stats.rest / 2
        world.spark(f.x, f.s, 0.5, 12)
      }
    }
    return true
  },
}
