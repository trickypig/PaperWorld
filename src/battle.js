import { zones, center, power } from './story.js'
import { clamp, TAU } from './paper.js'
import { fx } from './audio.js'
import { constrainAtGate } from './gate.js'
import { footfalls } from './gait.js'

export const dist = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)
export function startBattle(p, world, onWin, onDown) {
  const projectiles = []
  const hero = { angle: 1.015, attack: 0, dodge: 0, safe: 0, run: 0, pace: 0, combat: 0 }
  const z = zones[p.zone]
  const gate = world.gate
  if (gate) constrainAtGate(gate, p, p.s)
  let swing = 0,
    roll = 0,
    cool = 0,
    rollX,
    rollS
  function move(o, x, s) {
    const previousS = o.s
    o.s = clamp(s, 0, z.length + 0.8)
    const c = center(p.zone, o.s),
      limit = z.width - 0.73
    o.x = clamp(x, c - limit, c + limit)
    if (gate) constrainAtGate(gate, o, previousS)
    if (o === p) {
      for (const a of world.items) {
        if (!['well', 'bram', 'pip', 'bell', 'chime', 'lamp'].includes(a.type)) continue
        const radius = a.type === 'well' ? (p.zone ? 1.38 : 2.06) : 0.73,
          d = dist(a, p)
        if (d < radius) {
          const ang = Math.atan2(p.x - a.x, p.s - a.s)
          p.x = a.x + Math.sin(ang) * radius
          p.s = a.s + Math.cos(ang) * radius
        }
      }
    }
  }
  function dodge(x, s) {
    if (cool > 0) return
    const len = Math.hypot(x, s)
    rollX = len ? x / len : Math.sin(hero.angle)
    rollS = len ? s / len : -Math.cos(hero.angle)
    hero.safe = 0.45
    roll = 0.248
    cool = 0.788
    swing = 0
    fx('roll')
  }
  function damage(amount) {
    if (hero.safe > 0 || p.hp <= 0) return
    p.hp = Math.max(0, p.hp - amount)
    hero.safe = 1.06
    world.spark(p.x, p.s, 1, 7)
    fx('hurt')
    const hurt = document.querySelector('#hurt')
    hurt.style.opacity = 1
    setTimeout(() => (hurt.style.opacity = 0), 220)
    if (!p.hp) onDown()
  }
  function attack() {
    if (swing > 0 || roll > 0 || p.hp <= 0) return
    swing = 0.368
    let nearest = 4,
      hit = false
    for (const f of world.enemies) {
      if (!f.hp) continue
      const d = dist(f, p)
      if (d < nearest) {
        hero.angle = Math.atan2(f.x - p.x, p.s - f.s)
        nearest = d
      }
      if (d > (f.boss ? 3.12 : 2.45) + (p.flags['Gale feather'] ? 1.15 : 0)) continue
      hit = true
      f.hp = Math.max(0, f.hp - power(p))
      f.flash = 0.13
      world.spark(f.x, f.s, 1, f.hp ? 6 : 21)
      if (!f.hp) {
        onWin(f)
        continue
      }
      if (!f.boss && f.type !== 'stone') {
        f.stun = 0.19
        move(f, f.x + (f.x - p.x) * 0.24, f.s + (f.s - p.s) * 0.24)
      }
    }
    fx(hit ? 'hit' : 'strike')
  }
  function fire(f, a) {
    projectiles.push({
      model: world.shot(),
      x: f.x,
      s: f.s,
      vx: Math.sin(a) * 5.05,
      vs: Math.cos(a) * 5.05,
      life: 2.76,
    })
  }
  function tick(dt, x, s, held) {
    const speed = Math.min(1, Math.hypot(x, s))
    const moving = speed > 0.07
    const approach = 1 - Math.exp(-dt * 14)
    const rate = 6.1 * (swing > 0 ? 0.64 : 1)
    hero.safe = Math.max(0, hero.safe - dt)
    cool = Math.max(0, cool - dt)
    swing = Math.max(0, swing - dt)
    if (held) attack()
    const dr = Math.min(dt, roll)
    roll -= dr
    if (dr) {
      move(p, p.x + rollX * dr * 14, p.s + rollS * dr * 14)
    } else if (moving) {
      const goal = Math.atan2(x, -s)
      if (swing <= 0.05)
        hero.angle += Math.atan2(Math.sin(goal - hero.angle), Math.cos(goal - hero.angle)) * approach
      move(p, p.x + x * dt * rate, p.s + s * dt * rate)
      const landed = footfalls(hero.pace)
      hero.pace += dt * speed * 13
      if (footfalls(hero.pace) > landed) fx('step')
    }
    hero.run += ((moving ? speed : 0) - hero.run) * approach
    hero.dodge = roll / 0.248
    hero.attack = swing ? 1 - swing / 0.368 : 0
    let engaged = 0
    for (const f of world.enemies) {
      if (!f.hp) continue
      f.cd -= dt
      f.flash -= dt
      f.stun -= dt
      if (f.swipeAge !== undefined) f.swipeAge += dt
      const d = dist(f, p)
      if (d > 13 && f.wind <= 0) continue
      if (d < 10) engaged = 1
      const moth = f.type === 'moth',
        heron = f.type === 'heron'
      if (f.stun > 0) continue
      if (f.wind > 0) {
        f.wind -= dt
        if (f.wind <= 0) {
          if (f.walk) f.swipeAge = 0
          const a = Math.atan2(p.x - f.x, p.s - f.s)
          if (moth) fire(f, a)
          else if (d < f.range) damage(f.boss && !p.flags['Moon clasp'] ? 2 : 1)
          if (f.boss) {
            const n = heron ? (f.hp < f.max * 0.5 ? 12 : 8) : 5
            for (let j = 0; j < n; j++) fire(f, a + (TAU * (j + 0.5)) / n)
          }
          f.cd = f.boss ? 0.86 : moth ? 1.47 : 1.05
        }
      } else if (f.cd <= 0 && d < (moth ? 8 : f.range - 0.19)) {
        f.wind = moth ? 0.5 : f.boss ? 0.91 : 0.631
        // Lead with the camera-facing paw, then alternate on successive attacks.
        if (f.walk) f.swipeSide = f.swipeSide ? -f.swipeSide : p.x > f.x ? -1 : 1
      } else if (d > (moth ? 4.8 : f.boss ? 1.96 : 1.13)) {
        const k = (dt * (f.type === 'fox' ? 3.15 : f.boss ? 2.8 : 2.21)) / d
        const oldX = f.x,
          oldS = f.s
        move(f, f.x + (p.x - f.x) * k, f.s + (p.s - f.s) * k)
        // Only pursuit advances the stride. Knockback uses move() too.
        f.walked += Math.hypot(f.x - oldX, f.s - oldS)
      }
    }
    hero.combat += (engaged - hero.combat) * (1 - Math.exp(-dt * 3))
    for (let j = projectiles.length - 1; j >= 0; j--) {
      const a = projectiles[j]
      a.life -= dt
      a.x += a.vx * dt
      a.s += a.vs * dt
      a.model.position.set(a.x, 1, -a.s)
      a.model.rotation.z += dt * 6
      if (dist(a, p) < 0.57) {
        damage(1)
        a.life = 0
      }
      if (a.life <= 0) {
        a.model.removeFromParent()
        projectiles.splice(j, 1)
      }
    }
  }
  return { hero, tick, dodge, attack }
}
