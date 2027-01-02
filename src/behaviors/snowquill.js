import { fx } from '../audio.js'
import { bearing, heading, inRange, statsOf } from './shared.js'

// Lock the crossing point as the wings open. A sidestep during the
// warning avoids both quills. They continue past one another on a miss.
export const snowquill = {
  prepare(f, d, dt, { p, world }) {
    if (!inRange(f, d)) return false
    f.sight = { x: p.x, s: p.s, y: world.elevation?.(p.x, p.s) ?? 0 }
    f.direction = heading(f, p, d)
    f.wind = statsOf(f).windup
    fx('hoot')
    return true
  },
  strike(f, d, { fire }) {
    const { wing, shotSize, cooldown } = statsOf(f)
    for (const side of [-1, 1]) {
      const tip = { x: f.x - side * wing * f.direction.s, s: f.s + side * wing * f.direction.x }
      fire(tip, bearing(tip, f.sight), 'quill', shotSize)
    }
    fx('gust')
    f.direction = f.sight = null
    f.cd = cooldown
  },
  struck(f, { stagger }) {
    if (f.wind > 0) {
      f.direction = f.sight = null
      f.wind = 0
      f.cd = statsOf(f).cooldown
    }
    stagger(f)
  },
}
