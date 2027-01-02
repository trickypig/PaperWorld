import { fx } from '../audio.js'
import { dist, heading, statsOf } from './shared.js'

// A nest of them, which fights as one. They don't mind anybody who goes slowly. Running, rolling or swinging a
// sword under the nest wakes them by degrees, and when `alarm` reaches 1 they all come out at once. They go home
// as soon as the knight quietens down, or gets far enough away. Smoke from a lit rush keeps them in for good.
export const loudness = ({ hero }, { quiet }) => {
  const speed = Math.hypot(hero.vx, hero.vs)
  // A roll is the loudest, even up to the knees.
  return speed > quiet * 2.2 ? 3 : hero.attack > 0 ? 2 : speed > quiet ? 1 : 0
}

const fly = (f, x, s, step) => {
  const far = Math.hypot(x - f.x, s - f.s)
  if (far < 1e-6) return 0
  const k = Math.min(1, step / far)
  f.x += (x - f.x) * k
  f.s += (s - f.s) * k
  return far * (1 - k)
}

export const wasps = {
  // Nobody can reach the nest.
  outOfReach: f => !f.out,
  patrol(f, dt, arena) {
    const { p, hero, damage } = arena, stats = statsOf(f), noise = loudness(arena, stats)
    const far = Math.hypot(p.x - f.home.x, p.s - f.home.s)
    f.dozy = !!f.rush && !!p.flags[f.rush]
    f.alarm ??= 0
    if (!f.awake) {
      const left = fly(f, f.home.x, f.home.s, dt * stats.speed)
      f.out = left > 0.8
      if (f.dozy || f.out) f.alarm = Math.max(0, f.alarm - dt * 2)
      else if (noise && far < stats.notice) f.alarm = Math.min(1, f.alarm + noise * dt / stats.wake)
      else f.alarm = Math.max(0, f.alarm - dt / stats.settle)
      if (f.alarm < 1) return f.alarm > 0.5
      Object.assign(f, { awake: true, out: true, cd: stats.cooldown * 0.5, calm: 0, wind: 0, dart: null })
      fx('snort')
      return true
    }
    f.calm = noise ? 0 : f.calm + dt
    if (f.dozy || f.calm >= stats.forget || far > stats.leash) {
      Object.assign(f, { awake: false, alarm: 0, wind: 0, dart: null })
      return false
    }
    if (f.dart) {
      const step = Math.min(dt * stats.chargeSpeed, f.dart.left)
      f.x += f.aim.x * step
      f.s += f.aim.s * step
      f.dart.left -= step
      if (!f.dart.stung && dist(f, p) < stats.range) {
        f.dart.stung = true
        damage(stats.damage)
      }
      if (f.dart.left <= 0) {
        f.dart = null
        f.cd = stats.cooldown
      }
      return true
    }
    if (f.stun > 0) return true
    if (f.wind > 0) {
      f.wind -= dt
      if (f.wind > 0) return true
      f.wind = 0
      f.dart = { left: stats.reach, stung: false }
      fx('whistle')
      return true
    }
    const d = dist(f, p)
    // They only make a run at somebody who is still making a noise.
    if (f.cd <= 0 && noise && d < stats.attackRange && d > 0.01) {
      f.aim = heading(f, p, d)
      f.wind = stats.windup
    } else if (d > stats.keepDistance) fly(f, p.x, p.s, Math.min(dt * stats.speed, d - stats.keepDistance))
    return true
  },
  defeated(f) { Object.assign(f, { awake: false, wind: 0, dart: null }) },
}
