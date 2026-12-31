import { tuning } from '../../tuning.js'

const width = 0.85
// Boots higher than this above its ledge pass over its claws.
const clearance = 0.55

// It walks up to the knight behind its slates and shoves. The slates turn a sword and its back
// doesn't, but it is slow to turn around.
export const slateCrab = {
  width,
  height: 1.1,

  tick(f, dt, { p, within, shove, sound }) {
    const stats = tuning.enemies.slateCrab
    const dx = p.x - f.x, gap = Math.abs(dx)
    f.cd = Math.max(0, f.cd - dt)
    f.awake = within(f) && gap < stats.notice
    if (f.turn) {
      f.turn = Math.max(0, f.turn - dt)
      if (!f.turn) f.facing *= -1
      return
    }
    if (f.wind > 0) {
      f.wind -= dt
      if (f.wind > 0) return
      f.wind = 0
      f.cd = stats.cooldown
      f.swipeAge = 0
      if (within(f) && dx * f.facing > 0 && gap < stats.range && p.y - f.y < clearance) shove(f.facing, stats.knockback, stats.damage)
      return
    }
    if (f.cd) return
    // Back home, it looks the way it did at first.
    const back = f.home.x - f.x, way = f.awake ? Math.sign(dx) : Math.sign(back) || f.home.facing
    if (way && way !== f.facing) {
      f.turn = stats.turnTime
      return
    }
    if (f.awake && gap <= stats.keepDistance) {
      f.wind = stats.windup
      sound('clack')
      return
    }
    // Up to the lip and no further.
    const room = f.ledge.width / 2 - width
    const goal = f.awake ? p.x - way * stats.keepDistance : f.home.x
    const x = Math.max(f.ledge.x - room, Math.min(f.ledge.x + room, goal))
    const pace = Math.min(Math.abs(x - f.x), dt * stats.speed)
    f.x = pace < dt * stats.speed ? x : f.x + Math.sign(x - f.x) * pace
    f.walked += pace
  },

  bare: (f, way) => way !== f.facing,
}
