import { due } from '../../behaviors/bittern.js'
import { tuning } from '../../tuning.js'

// Boots higher than this above its ledge pass over its beak.
const clearance = 1.1
// This far beyond where it notices anybody, it gives up and sneaks home.
const bored = 3

// It creeps up on whatever moves and jabs. Hold still and it forgets what it was doing.
export const bittern = {
  width: 0.45,
  height: 1.5,

  tick(f, dt, { p, half, within, walk, jab, sound }) {
    const stats = tuning.enemies.bittern
    const dx = p.x - f.x, gap = Math.abs(dx), lost = p.still >= stats.forget
    f.cd = Math.max(0, f.cd - dt)
    f.awake = false
    if (f.rest > 0) {
      f.rest = Math.max(0, f.rest - dt)
      return
    }
    if (f.wind > 0) {
      f.wind = lost ? 0 : f.wind - dt
      f.awake = !lost
      if (f.wind > 0) return
      f.wind = 0
      f.charge = null
      if (lost) {
        f.cd = stats.cooldown
        return
      }
      f.rest = stats.rest
      f.swipeAge = 0
      sound('peck')
      if (dx * f.facing > 0 && gap < stats.range && p.y - f.y < clearance && p.y > f.y - 0.5) jab(stats.damage)
      return
    }
    if (lost || !within(f) || gap > stats.notice) {
      if (!within(f) || gap > stats.notice + bored) walk(f, f.home.x, dt * stats.speed)
      return
    }
    f.awake = true
    f.facing = Math.sign(dx) || f.facing
    if (f.cd) return
    if (due(gap, -p.vx * f.facing, stats)) {
      f.wind = stats.windup
      // The warning on the boards reaches as far as its beak does.
      f.charge = { way: f.facing, end: f.x + f.facing * (stats.range - half(f)), open: false }
      sound('boom')
    } else walk(f, p.x - f.facing * (stats.keepDistance - 0.05), dt * stats.speed)
  },

  bare: () => true,
}
