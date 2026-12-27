import { MathUtils } from 'three'
import { fx } from '../audio.js'
import { tuning } from '../tuning.js'
import { dist, heading, statsOf } from './shared.js'

const { clamp } = MathUtils

// Fly toward a spot, then wind up a gust once the knight is close enough.
export function lineUpGust(f, d, dt, { p, move }, spot = p, inPlace = true) {
  const stats = statsOf(f)
  const reach = Math.hypot(spot.x - f.x, spot.s - f.s)
  if (d < f.range - 1 && (inPlace || reach < 0.65)) {
    f.chase = 0
    f.wind = stats.windup
    f.gust = heading(f, p, d)
    return
  }
  f.chase = inPlace ? 0 : (f.chase ?? 0) + dt
  const step = Math.min(1, (dt * stats.flightSpeed) / reach)
  move(f, f.x + (spot.x - f.x) * step, f.s + (spot.s - f.s) * step)
}

export const ram = {
  tick(f, dt) {
    if (!f.blast) return
    f.blast.age += dt
    if (f.blast.age >= 0.36) f.blast = null
  },
  // Fly to the far side of the knight from the nearest gap. Give up the
  // flank after a short chase so the knight can bait a gust onto solid ground.
  prepare(f, d, dt, arena) {
    const { p, zone } = arena
    const hole = zone.holes.reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b))
    const gap = dist(hole, p)
    if (gap < 6 && (f.chase ?? 0) < 1.4) {
      const limit = zone.width - 0.73
      const spot = {
        x: clamp(p.x + ((p.x - hole.x) * 2.6) / gap, -limit, limit),
        s: p.s + ((p.s - hole.s) * 2.6) / gap,
      }
      lineUpGust(f, d, dt, arena, spot, false)
    } else lineUpGust(f, d, dt, arena)
    return true
  },
  strike(f, d, { p, hero, world, damage, shove }) {
    const { x, s } = f.gust
    const stats = statsOf(f)
    const dx = p.x - f.x,
      ds = p.s - f.s
    const along = dx * x + ds * s
    const across = Math.abs(dx * s - ds * x)
    if (!hero.safe && along >= 0 && along <= f.range && across < tuning.hazards.chargeRadius) {
      shove({ x, s, time: stats.knockback, gust: true })
      if (stats.damage) damage(stats.damage)
    }
    fx('gust')
    for (let j = 1; j <= f.range; j++) world.spark(f.x + j * x, f.s + j * s, 0.85, 4)
    f.blast = { x: f.x, s: f.s, angle: Math.atan2(x, -s), age: 0 }
    f.gust = null
    f.cd = stats.cooldown
  },
}
