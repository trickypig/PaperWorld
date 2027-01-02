import { zones, center, aboveHole, ground, pathOpen } from './story.js'
import { MathUtils } from 'three'
import { fx } from './audio.js'
import { constrainAtGate } from './gate.js'
import { exits, walkable } from './clearings/layout.js'
import { alongLane } from './turning.js'
import { footfalls } from './gait.js'
import { dodgeMove, dodgeTime } from './dodge.js'
import { tuning } from './tuning.js'
import { behaviors } from './behaviors/index.js'
import { dist, dropTime } from './behaviors/shared.js'

export { dist }

const { clamp } = MathUtils
const { hazards, knight, relics } = tuning

export function startBattle(p, world, onWin, onDown, onFind = () => {}) {
  const projectiles = []
  const hero = {
    angle: 1.015, attack: 0, dodge: 0, move: 'roll', side: 0, safe: 0, webbed: 0, frozen: 0,
    run: 0, pace: 0, combat: 0, fall: 0, still: 1, vx: 0, vs: 0,
    get trapped() { return this.webbed > 0 || this.frozen > 0 },
  }
  const z = zones[p.zone]
  const motion = z.clearing?.motion?.(hero)
  // Some clearings direct their own beasts, or answer to the sword.
  const routine = (z.clearing ?? z.passage)?.routine?.({ p, hero, world, found: onFind, pathOpen })
  const canStand = routine?.floor ?? ((x, s) => walkable(p.zone, x, s))
  // Directions follow the screen, even where the camera has turned.
  const steer = (x, s) => {
    const yaw = world.yaw ?? 0, sin = Math.sin(yaw), cos = Math.cos(yaw)
    return [x * cos + s * sin, s * cos - x * sin]
  }
  function jump() {
    if (!hero.cinematic && !hero.fall && !hero.trapped && !pose && !swing && motion.jump()) fx('jump')
  }
  const arrival = exits(p.zone, p.origin).find(o => o.path === p.entrance)?.arrival
  if (arrival) hero.angle = arrival.angle
  let settling = arrival && p.x === arrival.x && p.s === arrival.s
  // A routine whose floor can give way says where there's nothing underfoot.
  const unsupported = routine?.unsupported ?? ((x, s, margin) => z.clearing?.exposed
    ? !z.clearing.floor(x, s, margin) : aboveHole(z, x, s, margin))
  // Only the knight, or a charge, goes over an open edge. Everything else keeps back from it.
  const canTread = (x, s) => canStand(x, s) && !(z.clearing?.exposed && unsupported(x, s, 0.6))
  const footing = routine?.footing?.() ?? (unsupported(p.x, p.s) ? { x: 0, s: p.check } : { x: p.x, s: p.s })
  const gate = world.gate
  if (gate) constrainAtGate(gate, p, p.s)
  let swing = 0,
    roll = 0,
    pose = 0,
    facing = 0,
    cool = 0,
    push,
    rollX,
    rollS
  function move(o, x, s) {
    const previousS = o.s
    if (o.post) s = clamp(s, o.post.s - 1.5, o.post.s + 1.5)
    if (z.diorama) {
      // Slide along walls and bridge rails, including during a roll.
      const fits = o === p ? canStand : canTread
      // Where the walls curve, the clearing says how somebody slides along them.
      const spot = o === p && !fits(x, s) && (routine?.slide ?? z.clearing?.slide)?.(x, s, o)
      if (spot) Object.assign(o, spot)
      else {
        if (fits(x, o.s)) o.x = x
        if (fits(o.x, s)) o.s = Math.min(s, z.length + 0.8)
      }
    } else {
      const along = clamp(s, 0, z.length + 0.8),
        c = center(p.zone, along),
        limit = z.width - 0.73
      const spot = alongLane(p.zone, x, s, { x: clamp(x, c - limit, c + limit), s: along })
      o.x = spot.x
      o.s = spot.s
    }
    if (gate) constrainAtGate(gate, o, previousS)
    if (o === p) {
      for (const a of world.items) {
        if (!['well', 'bram', 'pip', 'miller', 'bell', 'chime', 'lamp'].includes(a.type)) continue
        const radius = a.type === 'well' ? (z.grandFountain ? 2.06 : 1.38) : 0.73,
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
    if (hero.cinematic || hero.carried || cool > 0 || hero.trapped || hero.fall || hero.height || push?.gust) return
    const len = Math.hypot(x, s), [dx, ds] = steer(x, s)
    rollX = len ? dx / len : Math.sin(hero.angle)
    rollS = len ? ds / len : -Math.cos(hero.angle)
    // Rolls lead with the head. Hops and sidesteps keep watching the road ahead.
    hero.move = len ? dodgeMove(x, s) : 'roll'
    hero.side = Math.sign(x)
    facing = hero.move === 'roll' ? Math.atan2(rollX, -rollS) : Math.PI - (world.yaw ?? 0)
    hero.safe = knight.dodgeSafe
    roll = knight.dodgeTravel
    pose = dodgeTime
    cool = knight.dodgeCooldown
    swing = 0
    push = null
    fx('roll')
  }
  // The Moon clasp softens heavy blows but never blocks one outright.
  const heavy = (amount) => p.flags['Moon clasp'] ? Math.max(1, amount - relics.claspBlock) : amount
  function damage(amount) {
    if (hero.safe > 0 || p.hp <= 0) return
    p.hp = Math.max(0, p.hp - amount)
    hero.safe = knight.hurtSafe
    world.spark(p.x, p.s, 1, 7)
    fx('hurt')
    world.hurt()
    if (!p.hp) onDown()
  }
  function stagger(f) {
    if (f.boss || tuning.enemies[f.type].steady) return
    f.stun = 0.19
    move(f, f.x + (f.x - p.x) * 0.24, f.s + (f.s - p.s) * 0.24)
  }
  function shove(force) {
    push = p.flags.foremanBoots ? { ...force, x: force.x * 0.65, s: force.s * 0.65 } : force
  }
  // Returns whether it is still standing.
  function wound(f, amount) {
    f.hp = Math.max(0, f.hp - amount)
    f.flash = 0.13
    world.spark(f.x, f.s, f.y ?? 1, f.hp ? 6 : 21)
    if (f.hp) return true
    behaviors[f.type].defeated?.(f)
    onWin(f)
    return false
  }
  function drop(f) {
    f.fall = dropTime
    f.charge = null
    f.wind = 0
  }
  function attack() {
    if (hero.cinematic || hero.carried || swing > 0 || roll > 0 || hero.trapped || hero.fall || hero.height || p.hp <= 0) return
    settling = false
    swing = knight.swingTime
    let nearest = 4,
      hit = false
    const feather = p.flags['Gale feather'] ? relics.galeReach : 0,
      reach = knight.reach + feather
    for (const f of world.enemies) {
      const behavior = behaviors[f.type]
      if (!f.hp || f.fall || behavior.outOfReach?.(f)) continue
      if (f.post && !z.clearing.defends(p.x, p.s)) continue
      const d = dist(f, p)
      if (d < nearest) {
        hero.angle = Math.atan2(f.x - p.x, p.s - f.s)
        nearest = d
      }
      if (d > (f.boss ? knight.bossReach + feather : reach)) continue
      hit = true
      if (!wound(f, p.damage)) continue
      if (behavior.struck) behavior.struck(f, arena)
      else stagger(f)
    }
    // Popping a bubble leaves the swing free to land on something else.
    let popped = false
    for (const a of [...projectiles]) {
      const d = dist(a, p)
      if (!a.turn || d > reach) continue
      if (d < nearest) {
        hero.angle = Math.atan2(a.x - p.x, p.s - a.s)
        nearest = d
      }
      burst(a)
      popped = true
    }
    if (!hit && routine?.struck?.()) return
    fx(hit ? 'hit' : popped ? 'pop' : 'strike')
  }
  function remove(a) {
    a.life = 0
    a.model.removeFromParent()
    projectiles.splice(projectiles.indexOf(a), 1)
  }
  function burst(a) {
    world.spark(a.x, a.s, 1, 9)
    remove(a)
  }
  // `extra` can change the speed, life and damage. With a `turn`, the shot follows the knight and
  // the sword can pop it.
  function fire(f, a, kind = 'bolt', size = 1, extra = {}) {
    const speed = extra.speed ?? (extra.hold ? hazards.webSpeed : hazards.shotSpeed)
    const offset = extra.hold ? 0.8 : extra.turn ? 0.7 : 0
    const model = world.shot(kind)
    model.scale.setScalar(size)
    const shot = {
      kind,
      size,
      model,
      x: f.x + Math.sin(a) * offset,
      s: f.s + Math.cos(a) * offset,
      vx: Math.sin(a) * speed,
      vs: Math.cos(a) * speed,
      life: hazards.shotLife,
      ...extra,
    }
    projectiles.push(shot)
    return shot
  }
  // Drift after the knight, wobbling. Returns false once the bubble should burst.
  function follow(a, dt) {
    const d = dist(a, p) || 1, ease = 1 - Math.exp(-dt * a.turn)
    a.vx += ((p.x - a.x) / d * a.speed - a.vx) * ease
    a.vs += ((p.s - a.s) / d * a.speed - a.vs) * ease
    a.x += a.vx * dt
    a.s += a.vs * dt
    a.age = (a.age ?? 0) + dt
    const grown = a.size * Math.min(1, 0.35 + a.age * 2), wobble = Math.sin(a.age * 5) * 0.06
    a.model.scale.set(grown * (1 + wobble), grown * (1 - wobble), grown)
    a.model.position.set(a.x, 1 + 0.1 * Math.sin(a.age * 2.6) + (world.elevation?.(a.x, a.s) ?? 0), -a.s)
    return a.life > 0 && !z.clearing?.cover?.(a.x, a.s)
  }
  function pursue(f, d, dt) {
    const { speed, keepDistance } = tuning.enemies[f.type]
    if (d <= keepDistance) return
    const k = (dt * speed) / d
    const oldX = f.x,
      oldS = f.s
    move(f, f.x + (p.x - f.x) * k, f.s + (p.s - f.s) * k)
    // Only pursuit advances the stride. Knockback uses move() too.
    f.walked += Math.hypot(f.x - oldX, f.s - oldS)
  }
  // What an enemy's behavior can see and do. See behaviors/index.js.
  const arena = { p, zone: z, hero, world, move, damage, heavy, fire, shove, stagger, wound, drop }
  function tick(dt, x, s, held) {
    if (hero.fall) {
      hero.fall = Math.max(0, hero.fall - dt)
      if (!hero.fall) {
        // What they fell from may have moved on since.
        Object.assign(p, routine?.rescue?.() ?? footing)
        damage(hazards.fallDamage)
        hero.safe = knight.fallSafe
        for (const f of world.enemies)
          if (f.home && f.hp && !f.fall) Object.assign(f, f.home, { charge: null, wind: 0, cd: 0.6 })
      }
      return
    }
    hero.webbed = Math.max(0, hero.webbed - dt)
    if (hero.frozen) {
      hero.frozen = hero.frozen <= dt + 1e-9 ? 0 : hero.frozen - dt
      if (!hero.frozen) {
        world.spark(p.x, p.s, 0.87, 14)
        fx('clink')
      }
    }
    routine?.advance?.(dt)
    ;[x, s] = steer(x, s)
    const speed = Math.min(1, Math.hypot(x, s))
    // Something has picked the knight up. A roll doesn't carry on afterwards.
    if (hero.carried) roll = 0
    const moving = !hero.cinematic && !hero.carried && !push && !hero.trapped && speed > 0.07
    const approach = 1 - Math.exp(-dt * 14)
    // A routine can slow the knight down, going by the height of the road.
    const rate = knight.speed * (swing > 0 ? knight.swingSpeed : 1) * (routine?.pace?.(ground(p.zone, p.s, p.origin)) ?? 1)
    hero.safe = Math.max(0, hero.safe - dt)
    cool = Math.max(0, cool - dt)
    swing = Math.max(0, swing - dt)
    if (held) attack()
    motion?.tick(dt, moving || pose || swing)
    const dr = Math.min(dt, roll), was = { x: p.x, s: p.s }
    roll -= dr
    // Hurry through the landing as soon as the knight walks or strikes.
    pose = Math.max(0, pose - dt * (!dr && (moving || swing > 0) ? 3 : 1))
    if (push) {
      const step = Math.min(dt, push.time)
      const delta = step * (push.time - step / 2) * 100
      move(p, p.x + push.x * delta, p.s + push.s * delta)
      push.time -= step
      if (!push.time) push = null
    } else if (dr) {
      hero.angle += Math.atan2(Math.sin(facing - hero.angle), Math.cos(facing - hero.angle)) * (1 - Math.exp(-dt * 40))
      move(p, p.x + rollX * dr * knight.dodgeSpeed, p.s + rollS * dr * knight.dodgeSpeed)
    } else if (moving) {
      const goal = Math.atan2(x, -s)
      if (swing <= 0.05)
        hero.angle += Math.atan2(Math.sin(goal - hero.angle), Math.cos(goal - hero.angle)) * approach
      move(p, p.x + x * dt * rate, p.s + s * dt * rate)
      const landed = footfalls(hero.pace)
      hero.pace += dt * speed * 13
      if (!hero.height && footfalls(hero.pace) > landed) fx('step')
    }
    // How fast the knight is going, and how long they have held still, for anything that only sees what moves.
    if (dt) Object.assign(hero, { vx: (p.x - was.x) / dt, vs: (p.s - was.s) / dt })
    hero.still = moving || dr || pose || push || swing > 0 || hero.height ? 0 : hero.still + dt
    hero.run += ((moving ? speed : 0) - hero.run) * approach
    hero.dodge = pose ? 1 - pose / dodgeTime : 0
    hero.attack = swing ? 1 - swing / knight.swingTime : 0
    if (z.holes || z.clearing?.exposed) {
      if (!hero.height && unsupported(p.x, p.s)) {
        push = null
        roll = pose = swing = hero.safe = hero.attack = hero.dodge = hero.run = 0
        hero.fall = hazards.plungeTime
        fx('fall')
        return
      }
      if (!hero.height && !unsupported(p.x, p.s, 1.25)) {
        footing.x = p.x
        footing.s = p.s
      }
    }
    // Give the player time to read the new scene before the woodland foxes pursue.
    if (settling && !moving && !dr) return
    settling = false
    let engaged = 0
    routine?.settle?.(dt, arena)
    for (const f of world.enemies) {
      if (!f.hp) continue
      f.cd -= dt
      f.flash -= dt
      f.stun -= dt
      if (f.swipeAge !== undefined) f.swipeAge += dt
      const behavior = behaviors[f.type]
      behavior.tick?.(f, dt)
      if (f.fall) {
        f.fall = Math.max(0, f.fall - dt)
        if (!f.fall) {
          f.hp = 0
          world.spark(f.x, f.s, -6, 14)
          onWin(f)
        }
        continue
      }
      if (f.post && !z.clearing.defends(p.x, p.s)) {
        f.wind = 0
        const d = dist(f, f.post)
        if (d > 0.05 && f.stun <= 0) {
          const step = Math.min(1, dt * tuning.enemies[f.type].speed / d)
          move(f, f.x + (f.post.x - f.x) * step, f.s + (f.post.s - f.s) * step)
          f.walked += step * d
        }
        continue
      }
      if (routine?.tick) {
        if (routine.tick(f, dt, arena)) engaged = 1
        continue
      }
      if (behavior.patrol) {
        if (behavior.patrol(f, dt, arena)) engaged = 1
        continue
      }
      const d = dist(f, p)
      // Let the knight look over the first gap in peace.
      if (z.holes && p.s < 2 && d > 10 && f.wind <= 0 && !f.charge) continue
      if (d < 10 || f.rockfall) engaged = 1
      if (behavior.busy?.(f, dt, arena)) continue
      if (d > 13 && f.wind <= 0) continue
      if (f.stun > 0) continue
      if (f.wind > 0) {
        behavior.warn?.(f, d)
        f.wind -= dt
        if (f.wind <= 0) behavior.strike(f, d, arena)
      } else if (f.cd > 0 || !behavior.prepare(f, d, dt, arena)) pursue(f, d, dt)
    }
    if (routine) hero.impact = routine.impact
    hero.combat += (engaged - hero.combat) * (1 - Math.exp(-dt * 3))
    for (let j = projectiles.length - 1; j >= 0; j--) {
      const a = projectiles[j]
      a.life -= dt
      if (a.turn) {
        if (!follow(a, dt)) burst(a)
        else if (dist(a, p) < 0.57 * a.size) {
          damage(a.damage)
          burst(a)
        }
        continue
      }
      a.x += a.vx * dt
      a.s += a.vs * dt
      a.model.position.set(a.x, 1 + (world.elevation?.(a.x, a.s) ?? 0), -a.s)
      a.model.rotation.z += dt * 6
      if (dist(a, p) < 0.57 * a.size) {
        if (a.hold) {
          if (!hero.safe && !hero.trapped) {
            if (a.kind === 'ice') {
              hero.frozen = a.hold
              fx('freeze')
            } else hero.webbed = a.hold
            swing = hero.attack = hero.run = 0
            world.spark(p.x, p.s, 0.6, 9)
          }
        } else damage(hazards.shotDamage)
        a.life = 0
      }
      if (a.life <= 0) remove(a)
    }
  }
  return { hero, tick, dodge, attack, jump: motion ? jump : undefined }
}
