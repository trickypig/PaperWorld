import { center, roostHeight } from '../story.js'
import { tuning } from '../tuning.js'
import { dist, statsOf } from './shared.js'

const swordHeight = 2.15

// Bats cross the road between two perches and never pursue the knight.
export const bat = {
  patrol(f, dt, arena) {
    swoop(f, dt, arena)
    return Math.abs(arena.p.s - f.s) < 7
  },
  outOfReach: (f) => f.y > swordHeight,
  // A parry disarms this pass without knocking the bat off its flight path.
  struck(f) {
    f.spent = true
  },
}

function swoop(f, dt, { p, damage }) {
  const stats = statsOf(f)
  if (!f.flight && f.wind <= 0) {
    if (f.cd > 0 || Math.abs(p.s - f.s) > stats.attackRange) return
    f.wind = stats.windup
    f.spent = false
  }
  if (f.wind > 0) {
    f.wind = Math.max(0, f.wind - dt)
    if (f.wind) return
  }
  // A running knight reaches this crossing just as the first dive bottoms out.
  f.flight = Math.min(1, f.flight + dt / stats.pass)
  const across = Math.cos(Math.PI * f.flight)
  f.x = center(p.zone, f.s) + f.side * f.span * across
  f.y = 0.95 + (roostHeight - 0.95) * across ** 6
  if (!f.spent && f.y <= swordHeight && dist(f, p) < tuning.hazards.chargeRadius) {
    f.spent = true
    damage(stats.damage)
  }
  if (f.flight === 1) {
    f.side *= -1
    f.flight = 0
    f.cd = stats.cooldown
  }
}
