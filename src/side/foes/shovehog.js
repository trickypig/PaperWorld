import { tuning } from '../../tuning.js'

const width = 1
// Boots higher than this above its ledge pass over its snout.
const clearance = 0.55
// How near its snout comes before it meets the knight.
const nose = 0.35
// Where it pulls up, short of an open lip, and the run it wants before a wall.
const foothold = 0.65, runUp = 3

// Stars for a moment, and then it goes for the knight again.
function daze(f, { sound }) {
  f.wind = 0
  f.charge = { ...f.charge ?? { way: f.facing }, rest: tuning.enemies.shovehog.rest, dizzy: true }
  sound('crash')
}

// It shoves whatever is ahead of it until something stops it, and an open edge doesn't.
function rush(f, dt, arena) {
  const { p, sound, limit, shove, drop, wound, pile } = arena, stats = tuning.enemies.shovehog, { way } = f.charge
  const step = dt * stats.chargeSpeed
  f.x += way * step
  f.walked += step
  // Everyone on its snout, and another hog if one is in the way.
  const { load, head, hog } = pile(f, way), all = [f, ...load], end = limit(head, way)
  const past = (head.x - end.x) * way, sure = !end.open || past <= -foothold
  if (sure && p.y - f.y < clearance && p.y > f.y - 0.3 && !p.fall &&
    all.some(o => (p.x - o.x) * way > 0 && (p.x - o.x) * way < arena.girth(o) + nose) && shove(way, stats.shove, stats.damage)) {
    f.charge = { ...f.charge, rest: stats.rest }
    return
  }
  const over = hog ? arena.girth(head) + width - (hog.x - head.x) * way : end.open ? 0 : past
  if (hog || !end.open && past >= 0) {
    for (const o of all) {
      o.x -= way * over
      wound(o, stats.crash)
    }
    if (f.hp) daze(f, arena)
    if (hog) {
      wound(hog, stats.crash)
      if (hog.hp) daze(hog, arena)
    }
    return
  }
  if (!end.open || past < 0) return
  drop(head, way)
  if (head === f) sound('grunt')
}

// It charges along its ledge at anyone it can see there. A shove costs no hearts of its own.
export const shovehog = {
  width,
  height: 1.15,

  tick(f, dt, arena) {
    const { p, within, limit, walk, sound } = arena, stats = tuning.enemies.shovehog
    const dx = p.x - f.x
    f.cd = Math.max(0, f.cd - dt)
    f.trot = false
    f.awake = within(f) && Math.abs(dx) < stats.range
    if (f.turn) {
      f.turn = Math.max(0, f.turn - dt)
      if (!f.turn) f.facing *= -1
      return
    }
    const { charge } = f
    if (charge?.rest) {
      charge.rest = Math.max(0, charge.rest - dt)
      if (!charge.rest) f.charge = null
      return
    }
    if (charge) {
      if (f.wind > 0) f.wind = Math.max(0, f.wind - dt)
      if (!f.wind) rush(f, dt, arena)
      return
    }
    if (f.cd) return
    // Back home, it looks the way it did at first.
    const back = f.home.x - f.x, way = f.awake ? Math.sign(dx) : Math.sign(back) || f.home.facing
    if (way && way !== f.facing) {
      f.turn = stats.turnTime
      return
    }
    if (!f.awake) {
      f.trot = !!back && walk(f, f.home.x, dt * stats.speed)
      return
    }
    const end = limit(f, f.facing), short = runUp - (end.x - f.x) * f.facing
    // With its nose to a wall, it backs off to get a run at it.
    if (!end.open && short > 0.01 && walk(f, f.x - f.facing * short, dt * stats.speed)) {
      f.trot = true
      return
    }
    f.charge = { way: f.facing, rest: 0, dizzy: false, end: end.x, open: end.open }
    f.wind = stats.windup
    sound('snort')
  },

  rushes: f => !!f.charge && !f.wind && !f.charge.rest,
  bare: () => true,
}
