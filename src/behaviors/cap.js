import { bearing, inRange, statsOf } from './shared.js'

export const cap = {
  prepare(f, d, dt, { p }) {
    if (!inRange(f, d)) return false
    // Aim at the start of the windup so a sidestep can evade the whole fan.
    f.aim = bearing(f, p)
    f.wind = statsOf(f).windup
    return true
  },
  strike(f, d, { fire }) {
    const stats = statsOf(f)
    for (const offset of [-0.34, 0, 0.34]) fire(f, f.aim + offset, 'spore', stats.shotSize)
    f.cd = stats.cooldown
  },
}
