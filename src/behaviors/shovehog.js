import { fx } from '../audio.js'
import { tuning } from '../tuning.js'
import { dist, heading, statsOf } from './shared.js'

// It pushes whatever is on the track, as it did when there were tubs to push. The shove is harmless.
// The drop behind the knight isn't, and nor is the one behind the hog.
const reach = 14
// Jump higher than this and it passes underneath, as with the Foreman's sweep.
const clearance = 0.55
// How long the knight is left alone after a shove.
const grace = 0.7
// Where it pulls up, short of a railing or an open lip.
const bumper = 0.6, foothold = 0.65

const solid = (zone, x, s) => zone.clearing.brink(x, s) === null
// Whether a straight line from the hog to a spot stays on the path.
function open(f, to, zone) {
  const d = dist(f, to), n = Math.ceil(d / 0.25)
  for (let i = 1; i <= n; i++) if (!solid(zone, f.x + (to.x - f.x) * i / n, f.s + (to.s - f.s) * i / n)) return false
  return true
}

// The line of a charge, on past the knight to whatever ends it.
function line(f, { x, s }, zone) {
  for (let i = 1; i <= reach * 10; i++) {
    const end = zone.clearing.brink(f.x + x * i / 10, f.s + s * i / 10)
    if (end) return { x, s, end, length: Math.max(0, i / 10 - (end === 'rail' ? bumper : 0)) }
  }
  return { x, s, end: 'spent', length: reach }
}

const inLane = ({ x, s, lane }, p) => {
  const dx = p.x - x, ds = p.s - s
  return dx * lane.x + ds * lane.s > 0 && Math.abs(dx * lane.s - ds * lane.x) < 1.2
}

// Back to its post between charges.
function trot(f, dt, zone) {
  const d = dist(f, f.home), step = Math.min(d, dt * statsOf(f).speed)
  f.trot = null
  if (d < 0.01) return
  const x = f.x + (f.home.x - f.x) * step / d, s = f.s + (f.home.s - f.s) * step / d
  if (!solid(zone, x, s)) return
  f.trot = { x: (f.home.x - f.x) / d, s: (f.home.s - f.s) / d }
  f.x = x
  f.s = s
  f.walked += step
}

export const shovehog = {
  prepare(f, d, dt, { p, zone, world }) {
    f.awake = d < f.range && (!f.beat || (p.s >= f.beat[0] && p.s <= f.beat[1]))
    if (!f.awake || !open(f, p, zone) || (f.lane && !inLane(f, p))) {
      trot(f, dt, zone)
      return true
    }
    f.trot = null
    // One at a time. The next waits until this one has finished.
    if (world.enemies.some(o => o !== f && o.hp && o.charge && !o.charge.rest)) return true
    const charge = line(f, f.lane ?? heading(f, p, d), zone)
    if (charge.length < 0.5) return true
    f.charge = { ...charge, remaining: charge.length, rest: 0, hit: false }
    f.wind = statsOf(f).windup
    fx('snort')
    return true
  },

  // The charge counts down its own warning, then runs and rests.
  busy(f, dt, { p, hero, world, damage, shove, drop }) {
    const c = f.charge
    if (!c) return false
    const stats = statsOf(f)
    if (f.wind > 0) {
      f.wind -= dt
      return true
    }
    if (c.rest) {
      c.rest = Math.max(0, c.rest - dt)
      if (!c.rest) f.charge = null
      return true
    }
    const step = Math.min(c.remaining, dt * stats.chargeSpeed)
    const dx = p.x - f.x, ds = p.s - f.s
    const along = dx * c.x + ds * c.s, across = Math.abs(dx * c.s - ds * c.x)
    f.x += c.x * step
    f.s += c.s * step
    f.walked += step
    c.remaining -= step
    const met = across < tuning.hazards.chargeRadius && along >= -0.3 && along <= step + 1.2
    if (!c.hit && met && !hero.safe && (hero.height ?? 0) < clearance && p.hp > 0) {
      c.hit = true
      if (stats.damage) damage(stats.damage)
      shove({ x: c.x, s: c.s, time: stats.knockback })
      hero.safe = Math.max(hero.safe, grace)
      fx('hit')
      // Skid to a stop behind the knight, never over the lip after them.
      c.remaining = Math.max(0, Math.min(0.84, c.remaining - (c.end === 'open' ? foothold : 0)))
    }
    if (c.remaining) return true
    if (c.hit) c.rest = stats.rest / 2
    else if (c.end === 'open') {
      drop(f)
      fx('grunt')
    } else {
      c.dizzy = c.end === 'rail'
      c.rest = c.dizzy ? stats.rest : stats.rest / 2
      world.spark(f.x, f.s, 0.6, 12)
      if (c.dizzy) fx('crash')
    }
    return true
  },
}
