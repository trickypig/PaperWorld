import { fx } from '../audio.js'
import { dist, heading, inRange, statsOf } from './shared.js'

// Running under a crouching cat starts a fresh warning. Backing out of a
// lantern swing makes it miss, so never switch back to a leap mid-swing.
function checkReach(f, d) {
  const { sweep } = statsOf(f)
  if (!f.sweeping && d <= sweep.range) {
    f.sweeping = true
    f.wind = sweep.windup
  }
}

export const bellcat = {
  prepare(f, d) {
    if (!inRange(f, d)) return false
    f.wind = statsOf(f).windup
    checkReach(f, d)
    return true
  },
  warn: checkReach,
  strike(f, d, { p, world, move, damage, heavy }) {
    if (f.sweeping) {
      const { sweep, damage: hearts } = statsOf(f)
      f.sweeping = false
      f.swipeAge = 0
      f.cd = sweep.cooldown
      fx('clink')
      if (d <= sweep.range) damage(heavy(hearts))
      return
    }
    // Land to one side so the knight doesn't hide the cat from the road camera.
    // At the verge, switch paws and land on the open side instead.
    const side = f.x < p.x ? -1 : 1, along = p.s + (f.s < p.s ? -0.65 : 0.65)
    const landing = { x: f.x, s: f.s }
    move(landing, p.x + side * 1.25, along)
    if (Math.abs(landing.x - p.x) < 1) move(landing, p.x - side * 1.25, along)
    // Once the bell rings the landing spot is fixed, even if the knight dodges.
    const length = dist(f, landing), dir = heading(f, landing, length)
    const limit = statsOf(f).attackRange
    if (length > limit) move(landing, f.x + dir.x * limit, f.s + dir.s * limit)
    f.pounce = {
      ...landing, y: world.elevation(landing.x, landing.s),
      fromX: f.x, fromS: f.s, dir, t: 0,
    }
    fx('bell', 1046)
  },
  busy(f, dt, { p, world, move, damage }) {
    const leap = f.pounce
    // Stay put after landing so the knight can close the gap and counter.
    if (!leap) return f.cd > 0
    const stats = statsOf(f)
    leap.t = Math.min(1, leap.t + dt / stats.pass)
    move(f, leap.fromX + (leap.x - leap.fromX) * leap.t, leap.fromS + (leap.s - leap.fromS) * leap.t)
    if (leap.t === 1) {
      world.spark(f.x, f.s, 0.18, 10)
      if (dist(f, p) < f.range) damage(stats.damage)
      f.pounce = null
      f.cd = stats.cooldown
    }
    return true
  },
  outOfReach: f => !!f.pounce,
  struck(f, { stagger }) {
    if (f.wind > 0) {
      const stats = statsOf(f)
      f.cd = f.sweeping ? stats.sweep.cooldown : stats.cooldown
      f.wind = 0
      f.sweeping = false
    }
    stagger(f)
  },
}
