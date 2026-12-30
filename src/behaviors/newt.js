import { bearing, dist, heading, statsOf } from './shared.js'

const TAU = Math.PI * 2
// The random pause keeps several newts from blowing together.
const fresh = () => ({ darts: 0, left: 0, pause: 0.2 + Math.random() * 0.9 })

// Pick a dart to the side of the knight or away from them, near the newt's own patch. A cornered
// newt may slip past at a wide angle, but never runs at the knight.
function choose(f, p, move, { length, roam }) {
  const home = f.post ?? (f.home ??= { x: f.x, s: f.s })
  const to = heading(f, p, dist(f, p))
  let best, least = Infinity
  const turn = Math.random() * TAU
  for (let j = 0; j < 16; j++) {
    const a = turn + (j * TAU) / 16
    // Follow the dart to see where walls and supports would stop it.
    const end = { x: f.x, s: f.s, post: f.post }
    for (let i = 0; i < 4; i++) {
      const x = end.x + (Math.sin(a) * length) / 4
      move(end, Math.max(home.x - roam, Math.min(home.x + roam, x)), end.s + (Math.cos(a) * length) / 4)
    }
    const far = dist(end, f)
    if (far < length * 0.6) continue
    const way = heading(f, end, far)
    const toward = way.x * to.x + way.s * to.s
    if (toward > 0.5) continue
    const score = dist(end, home) + Math.random() * 1.6 + (toward > 0.01 ? 10 : 0)
    if (score < least) {
      least = score
      best = { ...way, left: far }
    }
  }
  return best
}

// Drip Newts scurry around, then stop to blow a bubble that drifts after the knight.
export const newt = {
  busy(f, dt, { p, move }) {
    if (f.wind > 0 || f.stun > 0) return false
    const { scurry, speed, attackRange } = statsOf(f)
    const d = dist(f, p)
    if (d > 13) return false
    const run = (f.scurry ??= fresh())
    if (run.left > 0) {
      const step = Math.min(run.left, dt * speed)
      const { x, s } = f
      move(f, x + run.x * step, s + run.s * step)
      f.walked += Math.hypot(f.x - x, f.s - s)
      run.left -= step
      if (run.left <= 0) run.pause = scurry.pause
      return true
    }
    run.pause -= dt
    if (run.pause > 0) return true
    // Only one bubble at a time.
    if (run.darts >= scurry.darts && f.cd <= 0 && d < attackRange && !(f.bubble?.life > 0)) return false
    const way = choose(f, p, move, scurry)
    run.darts++
    if (way) Object.assign(run, way)
    else run.pause = scurry.pause
    return true
  },
  prepare(f) {
    f.wind = statsOf(f).windup
    f.scurry = null
    return true
  },
  strike(f, d, { p, fire }) {
    const { bubble, damage, shotSize, cooldown } = statsOf(f)
    f.bubble = fire(f, bearing(f, p), 'bubble', shotSize, { ...bubble, damage })
    f.cd = cooldown
  },
  struck(f, { stagger }) {
    f.wind = 0
    f.scurry = null
    stagger(f)
  },
}
