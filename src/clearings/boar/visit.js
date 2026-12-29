import { dist } from '../../behaviors/shared.js'
import { dodgeMove, dodgeTime } from '../../dodge.js'
import { tuning } from '../../tuning.js'
import { canStand, patrol, spawn } from './layout.js'
import { boarPatrol, treasure } from './routine.js'

const { knight } = tuning

// Keep the preview independent of the campaign, including the purse and retries.
export function visit(sound = () => {}) {
  const p = { ...spawn, angle: Math.PI, pace: 0, hp: knight.hearts, gold: 0 }
  const f = { type: 'boar', x: patrol.west, s: patrol.s, walked: 0, wind: 0, angle: Math.PI / 2 }
  const hero = { safe: 0, dodge: 0 }
  let roll, cooldown = 0, push
  const routine = boarPatrol({ claimed: () => !!p.gold, onBreak: () => { p.gold = treasure }, sound })

  function dodge(x, s) {
    if (cooldown || push) return
    // A single tap during a warning sidesteps the lane, including on touch screens.
    if (!x && !s) {
      x = f.charge ? f.charge.s : Math.sin(p.angle)
      s = f.charge ? -f.charge.x : -Math.cos(p.angle)
      if (!canStand(p.x + 3 * x, p.s + 3 * s)) {
        x *= -1
        s *= -1
      }
    }
    const length = Math.hypot(x, s)
    roll = { x: x / length, s: s / length, age: 0 }
    hero.move = dodgeMove(x, s)
    hero.side = Math.sign(x)
    hero.safe = knight.dodgeSafe
    cooldown = knight.dodgeCooldown
    sound('roll')
  }

  function advance(dt, dx, ds) {
    cooldown = Math.max(0, cooldown - dt)
    hero.safe = Math.max(0, hero.safe - dt)
    const start = { x: p.x, s: p.s }
    let distance = knight.speed * dt / Math.max(1, Math.hypot(dx, ds))
    if (push) {
      dx = push.x
      ds = push.s
      distance = 10 * Math.min(dt, push.time)
      push.time -= dt
      if (push.time <= 0) push = null
    } else if (roll) {
      dx = roll.x
      ds = roll.s
      distance = knight.dodgeSpeed * Math.min(dt, Math.max(0, knight.dodgeTravel - roll.age))
      roll.age += dt
      hero.dodge = roll.age / dodgeTime
      if (roll.age >= dodgeTime) {
        hero.dodge = 0
        roll = null
      }
    }
    if (dx || ds) p.angle = hero.dodge && hero.move !== 'roll' ? Math.PI : Math.atan2(dx, -ds)
    if (canStand(p.x + dx * distance, p.s)) p.x += dx * distance
    if (canStand(p.x, p.s + ds * distance)) p.s += ds * distance
    const step = dist(start, p)
    p.pace += step * 2.4
    return step > 0
  }

  const battle = {
    p, hero,
    damage(amount) {
      p.hp -= amount
      hero.safe = knight.hurtSafe
      sound('hurt')
    },
    shove(force) { push = force },
  }

  function tick(dt, dx = 0, ds = 0) {
    routine.settle(dt)
    const moving = advance(dt, dx, ds)
    routine.tick(f, dt, battle)
    if (p.hp <= 0) {
      Object.assign(p, spawn, { hp: knight.hearts, angle: Math.PI })
      push = null
    }
    return moving
  }
  return { p, f, hero, tick, dodge, get impact() { return routine.impact } }
}
