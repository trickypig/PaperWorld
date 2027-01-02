import { tuning } from '../../tuning.js'

const stats = tuning.enemies.snowGolem

// A throw is aimed when the hands go up. Neither shot tracks the knight
// once released. The wave stops at the lip of the solid shelf.
function advance(f, dt, { p, shove, sound }) {
  const shot = f.shot, t = shot.age + dt
  const { start, target, duration, ball } = shot
  const u = Math.min(1, t / duration)
  const x = start + (target - start) * u
  const y = f.y + (ball ? 0.52 + 2.65 * (1 - u) + 9 * u * (1 - u) : 0.28)
  const hit = Math.abs(p.x - x) < (ball ? 0.77 : 0.62) &&
    p.y - y < (ball ? 0.46 : 0.36) && y - p.y < 1.96
  if (hit) shove(f.facing, ball ? 1.9 : 1.45, stats.damage)
  f.shot = hit || u === 1 ? null : { ...shot, age: t, x, y }
  if (!f.shot && ball) sound('thud', 0.85)
}

function strike(f, { p, within, shove, sound }) {
  const { move, facing } = f
  f.cd = move === 'smash' ? stats.rest : stats.cooldown
  sound(move === 'throw' ? 'gust' : 'crash')
  if (move === 'smash') {
    const ahead = (p.x - f.x) * facing
    if (within(f) && ahead > 0 && ahead <= stats.range && p.y < f.y + 2.9)
      shove(facing, stats.knockback, stats.damage + 1)
    return
  }
  const ball = move === 'throw', start = f.x + facing * 1.05
  const target = ball ? f.aim : f.ledge.x + facing * f.ledge.width / 2
  const duration = ball ? stats.flight : Math.abs(target - start) / stats.speed
  f.shot = { start, target, ball, duration, age: 0, x: start, y: f.y + (ball ? 3.17 : 0.28) }
}

// A high guard turns a sword. Baiting both fists down buys a much
// longer opening than a throw.
export const snowGolem = {
  width: 1.03, height: 3.25,
  reset(f) {
    Object.assign(f, { rise: 0, move: null, shot: null, z: 0 })
  },
  tick(f, dt, arena) {
    const { p, within, sound } = arena
    const dx = p.x - f.x, gap = Math.abs(dx)
    // An adjoining strip of thin ice is close enough to draw a throw.
    // Ground attacks stop at the edge of the solid shelf.
    const onIce = p.floor?.rot && p.floor.y === f.y &&
      Math.abs(p.floor.x - f.ledge.x) <= (p.floor.width + f.ledge.width) / 2
    const near = (within(f) || onIce) && gap <= stats.notice
    if (!f.rise) {
      if (!near) return
      sound('rumble')
      f.facing = Math.sign(dx) || f.facing
    }
    if (f.rise !== 1) {
      f.rise = Math.min(1, (f.rise || 0) + dt / stats.wake)
      // Stand on the back half of the shelf so the knight stays visible
      // when ducking under its arms.
      f.z = -0.62 * f.rise
      if (f.rise === 1) sound('thud', 0.85)
      return
    }
    if (f.wind) {
      f.wind = Math.max(0, f.wind - dt)
      if (!f.wind) strike(f, arena)
      return
    }
    if (f.shot) advance(f, dt, arena)
    f.cd = Math.max(0, f.cd - dt)
    if (f.cd || f.shot) return
    f.move = null
    if (!near) return
    f.facing = Math.sign(dx) || f.facing
    f.move = gap <= stats.range ? 'smash' : (onIce || gap > stats.throwFrom) ? 'throw' : 'slam'
    f.aim = p.x
    f.wind = stats.windup
    sound(f.move === 'throw' ? 'clack' : 'rumble')
  },
  bare: f => f.rise === 1 && !f.wind,
}
