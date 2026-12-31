import { fx } from '../../audio.js'
import { difficulties, difficultyOf } from '../../difficulty.js'
import { tuning } from '../../tuning.js'
import { bell, chute, clamp, floor, foot, guard, lane, near, pit, post, seat } from './layout.js'

export const sweep = 4.6, chargeWidth = 1.85

// Lock the line before the run so a sidestep to either side works.
// Never aim into Bell Hill or wedge in the narrow doorway itself.
function target(p) {
  const dx = p.x - guard.x, ds = Math.min(-0.6, p.s - guard.s)
  const angle = Math.max(-0.3, Math.min(1.55, Math.atan2(dx, -ds)))
  const x = Math.sin(angle), s = -Math.cos(angle)
  const length = Math.min((1.45 - guard.s) / s, x > 0 ? (9.4 - guard.x) / x : Infinity)
  return { x: guard.x + x * length, s: guard.s + s * length, length }
}

// The Foreman as the knight first sees him, at work or after his last shift.
export const opening = done => ({
  ...(done ? seat : post), phase: done ? 'rest' : 'idle', time: 0, age: 0, u: 0,
  cleared: done ? 3 : 0, angle: 0, walked: 0, dust: 0, ring: 0, clang: 0, reply: 0,
})

export function shift({ p, hero, world, found }) {
  const { warning, chargeSpeed, stuck, damage: hearts } = difficulties[difficultyOf(p.difficulty)].foreman
  const duration = {
    idle: Infinity, wake: 2.25, lift: warning, wave: 2.3, follow: 1.5, wind: warning, sweep: 0.8,
    return: 1.25, pull: warning, roll: 2.35, break: 1.5, guard: 1.15, aim: 1, brace: warning,
    stuck, recoil: 1.1, home: 1.55, ending: 9.6, rest: Infinity,
  }
  const done = p.flags.foremanResting
  const miner = { ...seat, type: 'foreman', prompt: 'Talk to the Foreman' }
  if (done) hero.speaker = miner
  const f = hero.shift = opening(done)
  let start, hit, delay = 0
  const face = o => { f.angle = Math.atan2(o.x - f.x, f.s - o.s) }
  function enter(phase) {
    start = { x: f.x, s: f.s }
    f.phase = phase
    f.age = f.u = 0
    hit = false
    hero.cinematic = phase === 'ending'
    if (phase === 'wake' || phase === 'pull' || phase === 'brace') fx('whistle')
    if (phase === 'lift' || phase === 'roll') fx('rumble')
    if (phase === 'sweep' || phase === 'charge') fx('gust')
    if (phase === 'wave' || phase === 'break' || phase === 'stuck') {
      fx('crash')
      fx('tremor')
      f.dust = 1
    }
    if (phase === 'break') {
      f.cleared++
      f.ball = null
      f.ring = 0.95
      fx('chink', 512)
      world.spark(bell.x, bell.s, 1.4, 12)
    }
  }

  function walk(to, u) {
    const x = start.x + (to.x - start.x) * u, s = start.s + (to.s - start.s) * u
    f.walked += Math.hypot(x - f.x, s - f.s)
    f.x = x
    f.s = s
  }

  function struck() {
    if (near(p, bell) <= tuning.knight.reach) {
      if (delay) return true
      hero.angle = Math.atan2(bell.x - p.x, p.s - bell.s)
      delay = 1.6
      f.ring = 4
      for (const note of [256, 512, 771]) fx('toll', note)
      world.spark(bell.x, bell.s, 1.4, 36)
      if (p.flags.foremanResting) {
        if (f.phase === 'rest') f.reply = 2.5
        return true
      }
      p.flags.foremanResting = true
      f.ball = null
      f.dust = 0
      enter('ending')
      const { gold } = tuning.rewards.chest
      p.coins += gold
      found(gold, 'Shift’s end  ·  ' + gold + ' gold')
      return true
    }
    if (near(p, f) > tuning.knight.bossReach || p.flags.foremanResting) return false
    if (f.phase === 'idle') enter('wake')
    hero.angle = Math.atan2(f.x - p.x, p.s - f.s)
    f.clang = 0.9
    world.spark((f.x + p.x) / 2, (f.s + p.s) / 2, 1.4)
    fx('clink')
    return true
  }

  function canStand(x, s) {
    if (!floor(x, s)) return false
    if (s > foot && x > 0) return !!p.flags.foremanResting
    // Only crossing onto the stairs is timed. Once past the rail, the
    // knight can finish the climb even after the Foreman pulls free.
    if (s > foot && p.s <= foot && !p.flags.foremanResting && f.phase !== 'stuck') return false
    if (f.cleared < 3 && Math.abs(x - bell.x) < 2 && s > lane - 0.45) return false
    // Moving feet can overtake the knight. Always let them walk back out.
    const d = Math.hypot(x - f.x, s - f.s)
    return f.phase === 'charge' || d >= 1.55 || d >= near(p, f)
  }

  function advance(dt, { damage, shove }) {
    const phase = f.phase
    f.time += dt
    f.age += dt
    f.u = clamp(f.age / (phase === 'charge' ? f.goal.length / chargeSpeed : duration[phase]))
    const u = f.u, ease = u * u * (3 - 2 * u)
    for (const k of ['ring', 'dust', 'clang', 'reply']) f[k] = Math.max(0, f[k] - dt)
    delay = Math.max(0, delay - dt)

    function knock(source, force, hurts = true) {
      if (hit || hero.safe || !p.hp) return
      hit = true
      if (hurts) damage(hearts)
      else {
        hero.safe = 0.7
        fx('hit')
      }
      const d = near(p, source) || 1
      shove({ x: (p.x - source.x) / d, s: (p.s - source.s) / d, time: force })
    }

    switch (phase) {
      case 'idle':
        if (p.s > 3.5) enter('wake')
        break
      case 'wake':
        face(p)
        if (u === 1) enter('lift')
        break
      case 'lift':
        face(p)
        if (u === 1) {
          f.radius = 0
          enter('wave')
        }
        break
      case 'wave':
        f.radius = u * 16
        if (hero.height < 0.4 && Math.abs(near(p, f) - f.radius) < 0.52) knock(f, 0.19)
        if (u === 1) enter(f.cleared === 2 ? 'follow' : 'pull')
        break
      case 'follow': {
        face(p)
        const step = Math.min(dt * 4.3, Math.max(0, near(p, f) - 2.2))
        f.x += Math.sin(f.angle) * step
        f.s = Math.min(8.6, f.s - Math.cos(f.angle) * step)
        f.walked += step
        if (u === 1) enter('wind')
        break
      }
      case 'wind':
        face(p)
        if (u === 1) enter('sweep')
        break
      case 'sweep':
        if (u < 0.5 && near(p, f) < sweep && hero.height < 0.55) knock(f, 0.31, false)
        if (u === 1) enter('return')
        break
      case 'return':
        walk(post, ease)
        if (u === 1) enter('pull')
        break
      case 'pull':
        walk({ x: 0, s: 5.35 }, clamp(u * 2))
        f.angle = 0
        if (u === 1) enter('roll')
        break
      case 'roll': {
        const x = chute - (chute - bell.x) * u ** 1.45
        f.ball = { x, s: lane }
        if (near(p, f.ball) < 1.64) knock(f.ball, 0.23)
        if (u === 1) enter('break')
        break
      }
      case 'break':
        walk(post, ease)
        if (u === 1) enter(['', 'follow', 'lift', 'guard'][f.cleared])
        break
      case 'guard':
      case 'home':
        walk(guard, ease)
        face(p)
        if (u === 1 && p.s <= foot) enter('aim')
        break
      case 'aim':
        f.goal = target(p)
        face(f.goal)
        if (u === 1) enter('brace')
        break
      case 'brace':
        if (u === 1) enter('charge')
        break
      case 'charge':
        walk(f.goal, u)
        if (near(p, f) <= chargeWidth) knock(f, 0.25)
        if (hit) enter('recoil')
        else if (u === 1) enter('stuck')
        break
      case 'recoil':
        if (u === 1) enter('home')
        break
      case 'stuck':
        if (u === 1) enter('home')
        break
      case 'ending':
        walk(seat, clamp((f.age - 0.55) / 1.55))
        f.angle = 0
        for (const t of [3.05, 3.42]) if (f.age >= t && f.age - dt < t) fx('click')
        if (f.age >= 5.7 && f.age - dt < 5.7) {
          fx('tremor')
          f.dust = 1
        }
        if (u === 1) {
          hero.speaker = miner
          enter('rest')
        }
        break
    }
  }
  return {
    floor: canStand, struck,
    settle(dt, arena) {
      advance(dt, arena)
      hero.hint = hint(f, p)
      hero.caption = f.phase === 'ending' || f.phase === 'wake'
    },
  }
}

function hint(f, p) {
  if (f.phase === 'ending') return f.age < 2.8 ? '“Oh.”' : f.age < 5.7 ? '“Is it that late already?”' : '“That’s enough for today.”'
  if (f.reply) return '“I heard you the first time.”'
  if (near(p, bell) <= tuning.knight.reach) return 'Swing your sword to ring the work bell'
  if (f.phase === 'rest') return near(p, pit) < 3 ? 'Take the lift down to Quarry Rim' : 'The shift is over · North to the lift, south to Boulder Run'
  if (p.s > foot) return 'Climb to the work bell'
  if (f.phase === 'stuck') return f.u > 0.7 ? 'Hurry! He’s pulling free!' : 'He’s stuck! Climb the stairs on the left'
  if (f.phase === 'aim' || f.phase === 'brace' || f.phase === 'charge') return 'Dodge sideways when he lowers his helmet'
  if (f.phase === 'recoil' || f.phase === 'home') return 'Make him miss and hit the wall'
  if (f.phase === 'lift' || f.phase === 'wave') return 'Jump over the shockwave'
  if (f.phase === 'pull' || f.phase === 'roll') return 'Clear the striped lane!'
  if (f.phase === 'wind' || f.phase === 'sweep') return 'Jump or dodge the sweep'
  if (f.phase === 'break') return ['', 'A crack in the rockfall…', 'Those are steps!', 'The stairs are clear!'][f.cleared]
  if (f.clang) return 'Solid stone! There’s a bell on the hill…'
  if (f.phase === 'wake') return '“Stand clear! Shift’s not over!”'
}
