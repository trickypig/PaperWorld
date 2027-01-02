import { fx } from '../audio.js'
import { dist, heading, statsOf } from './shared.js'

// Half the width of the lane its beak comes down in.
export const lane = 0.6
// This far beyond where it notices anybody, it gives up and sneaks home.
const bored = 3

// When to raise its beak: once the knight is near enough, or in time for it to come down in front of one
// who is running this way. `closing` is how fast they are coming.
export const due = (gap, closing, { keepDistance, windup, range }) =>
  gap <= keepDistance || gap - closing * windup <= range / 2

// `beat` is the stretch of ground it can see, from south to north, or a function that says whether it sees the knight.
const inBeat = (f, p) => typeof f.beat === 'function' ? f.beat(p) : !f.beat || (p.s >= f.beat[0] && p.s <= f.beat[1])

// It believes nobody can see it, and it can only see what moves. It creeps up while the knight is
// walking about, and goes back to being a reed as soon as they hold still.
export const bittern = {
  patrol(f, dt, { p, hero, move, damage }) {
    const stats = statsOf(f), d = dist(f, p), lost = hero.still >= stats.forget
    f.awake = false
    if (f.rest > 0) {
      f.rest = Math.max(0, f.rest - dt)
      return true
    }
    if (f.wind > 0) {
      if (lost) {
        f.wind = 0
        f.cd = stats.cooldown
        return true
      }
      f.awake = true
      f.wind -= dt
      if (f.wind > 0) return true
      f.wind = 0
      f.rest = stats.rest
      f.swipeAge = 0
      fx('peck')
      const dx = p.x - f.x, ds = p.s - f.s, along = dx * f.aim.x + ds * f.aim.s
      if (along > -0.2 && along < stats.range && Math.abs(dx * f.aim.s - ds * f.aim.x) < lane) damage(stats.damage)
      return true
    }
    const creep = (x, s, room) => {
      const far = Math.hypot(x - f.x, s - f.s), step = Math.min(dt * stats.speed, far - room)
      if (step <= 0) return
      const was = { x: f.x, s: f.s }
      move(f, f.x + (x - f.x) * step / far, f.s + (s - f.s) * step / far)
      // Up against the edge of its bank, it feels its way back toward the middle.
      if (Math.hypot(f.x - was.x, f.s - was.s) < step * 0.3) move(f, f.x + Math.sign(f.home.x - f.x) * Math.min(step, Math.abs(f.home.x - f.x)), f.s)
      f.walked += Math.hypot(f.x - was.x, f.s - was.s)
    }
    if (lost || d > stats.notice || !inBeat(f, p)) {
      if (d > stats.notice + bored || !inBeat(f, p)) creep(f.home.x, f.home.s, 0)
      return !lost && d < stats.notice
    }
    f.awake = true
    const { x, s } = heading(f, p, d)
    f.angle = Math.atan2(x, -s)
    if (f.cd > 0) return true
    if (due(d, -(hero.vx * x + hero.vs * s), stats)) {
      f.aim = { x, s }
      f.wind = stats.windup
      fx('boom')
    } else creep(p.x, p.s, stats.keepDistance - 0.05)
    return true
  },
}
