import { zones, center, power, roostHeight, aboveHole } from './story.js'
import { MathUtils } from 'three'
import { fx } from './audio.js'
import { constrainAtGate } from './gate.js'
import { footfalls } from './gait.js'
import { dodgeMove, dodgeTime } from './dodge.js'
import { tuning } from './tuning.js'

const { clamp } = MathUtils
const { hazards, knight, relics } = tuning
const batReach = 2.15
const enraged = (f) => f.hp < f.max * hazards.enrageAt
export const dist = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)

// Amethyst Deep is straight. Reserve a landing spot one lateral dodge away,
// then scatter the other strikes over a staggered grid around the knight.
function markRockfall(p, king, zone) {
  const limit = zone.width - 0.73
  const { radius, rocks, enragedRocks } = tuning.enemies.king.rockfall
  const step = knight.dodgeSpeed * knight.dodgeTravel
  const safeSide = Math.abs(p.x) + step > limit ? -Math.sign(p.x) : Math.random() < 0.5 ? -1 : 1
  const safe = { x: p.x + safeSide * step, s: p.s }
  const sites = [{ x: p.x, s: p.s }]
  const candidates = []
  for (let row = -1; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      if (!row && !col) continue
      const x = p.x + (col + Math.abs(row % 2) / 2) * 3.4
      const s = p.s + row * 2.95
      if (Math.abs(x) > limit || s < 0 || s > zone.length - 1.55) continue
      const site = { x, s }
      if (dist(site, safe) < radius + 0.85 || dist(site, king) < 1.65) continue
      candidates.push(site)
    }
  }
  const count = enraged(king) ? enragedRocks : rocks
  while (candidates.length && sites.length < count) {
    const index = Math.floor(Math.random() * candidates.length)
    sites.push(candidates.splice(index, 1)[0])
  }
  return { sites, age: 0 }
}

export function startBattle(p, world, onWin, onDown) {
  const projectiles = []
  const hero = { angle: 1.015, attack: 0, dodge: 0, move: 'roll', side: 0, safe: 0, webbed: 0, run: 0, pace: 0, combat: 0, fall: 0 }
  const z = zones[p.zone]
  const footing = aboveHole(z, p.x, p.s) ? { x: 0, s: p.check } : { x: p.x, s: p.s }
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
    if (cool > 0 || hero.webbed > 0 || hero.fall || push?.gust) return
    const len = Math.hypot(x, s)
    rollX = len ? x / len : Math.sin(hero.angle)
    rollS = len ? s / len : -Math.cos(hero.angle)
    // Rolls lead with the head. Hops and sidesteps keep watching the road ahead.
    hero.move = len ? dodgeMove(x, s) : 'roll'
    hero.side = Math.sign(x)
    facing = hero.move === 'roll' ? Math.atan2(rollX, -rollS) : Math.PI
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
  function attack() {
    if (swing > 0 || roll > 0 || hero.webbed > 0 || hero.fall || p.hp <= 0) return
    swing = knight.swingTime
    let nearest = 4,
      hit = false
    for (const f of world.enemies) {
      if (!f.hp || (f.type === 'bat' && f.y > batReach)) continue
      const d = dist(f, p)
      if (d < nearest) {
        hero.angle = Math.atan2(f.x - p.x, p.s - f.s)
        nearest = d
      }
      if (d > (f.boss ? knight.bossReach : knight.reach) + (p.flags['Gale feather'] ? relics.galeReach : 0)) continue
      hit = true
      f.hp = Math.max(0, f.hp - power(p))
      f.flash = 0.13
      world.spark(f.x, f.s, f.y ?? 1, f.hp ? 6 : 21)
      if (!f.hp) {
        if (f.rockfall) f.rockfall = null
        onWin(f)
        continue
      }
      if (f.type === 'bat') {
        // A parry disarms this pass without knocking the bat off its flight path.
        f.spent = true
      } else if (!f.boss && !tuning.enemies[f.type].steady && !f.strike) {
        f.stun = 0.19
        move(f, f.x + (f.x - p.x) * 0.24, f.s + (f.s - p.s) * 0.24)
      }
    }
    fx(hit ? 'hit' : 'strike')
  }
  function swoop(f, dt) {
    const stats = tuning.enemies.bat
    if (!f.flight && f.wind <= 0) {
      if (f.cd > 0 || Math.abs(p.s - f.s) > stats.attackRange) return
      f.wind = stats.windup
      f.spent = false
    }
    if (f.wind > 0) {
      f.wind = Math.max(0, f.wind - dt)
      if (f.wind) return
    }
    // A running knight reaches this crossing just as the first dive bottoms out.
    f.flight = Math.min(1, f.flight + dt / stats.pass)
    const across = Math.cos(Math.PI * f.flight)
    f.x = center(p.zone, f.s) + f.side * f.span * across
    f.y = 0.95 + (roostHeight - 0.95) * across ** 6
    if (!f.spent && f.y <= batReach && dist(f, p) < hazards.chargeRadius) {
      f.spent = true
      damage(stats.damage)
    }
    if (f.flight === 1) {
      f.side *= -1
      f.flight = 0
      f.cd = stats.cooldown
    }
  }
  function aimCharge(f, d) {
    const x = d ? (p.x - f.x) / d : 0
    const s = d ? (p.s - f.s) / d : -1
    // Stop the warning and the rush at the same road edge or gate, even on a bend.
    const probe = { x: f.x, s: f.s }
    const steps = Math.ceil((d + 1.8) / 0.1)
    let length = 0
    for (let i = 1; i <= steps; i++) {
      const tx = f.x + x * i * 0.1,
        ts = f.s + s * i * 0.1
      move(probe, tx, ts)
      if (probe.x !== tx || probe.s !== ts) break
      length = i * 0.1
    }
    f.wind = tuning.enemies[f.type].windup
    f.charge = { x, s, length, remaining: length, rest: 0, hit: false }
  }
  function charge(f, dt) {
    const c = f.charge
    const stats = tuning.enemies[f.type]
    if (f.wind > 0) {
      f.wind -= dt
      return
    }
    if (c.rest > 0) {
      c.rest -= dt
      if (c.rest <= 0) f.charge = null
      return
    }
    // Brake over the last stretch and keep the tusks on the original heading.
    const speed = Math.min(stats.chargeSpeed, 2 + 9 * c.remaining)
    const step = Math.min(c.remaining, dt * speed)
    const dx = p.x - f.x,
      ds = p.s - f.s
    const along = dx * c.x + ds * c.s
    const across = Math.abs(dx * c.s - ds * c.x)
    f.x += c.x * step
    f.s += c.s * step
    f.walked += step
    c.remaining -= step
    if (!c.hit && across < hazards.chargeRadius && along >= -0.3 && along <= step + 1.2) {
      c.hit = true
      if (!hero.safe && p.hp > 0) {
        damage(stats.damage)
        hero.webbed = 0
        // Skid short of the knocked-back knight instead of coming to rest on top of them.
        c.remaining = Math.min(c.remaining, 0.84)
        if (stats.knockback) push = { x: c.x, s: c.s, time: stats.knockback }
      }
    }
    if (!c.remaining) {
      c.rest = stats.rest
      world.spark(f.x, f.s, 0.18, 8)
    }
  }
  function fire(f, a, kind = 'bolt', size = 1) {
    const speed = kind === 'web' ? hazards.webSpeed : hazards.shotSpeed
    const offset = kind === 'web' ? 0.8 : 0
    const model = world.shot(kind)
    model.scale.setScalar(size)
    projectiles.push({
      kind,
      size,
      model,
      x: f.x + Math.sin(a) * offset,
      s: f.s + Math.cos(a) * offset,
      vx: Math.sin(a) * speed,
      vs: Math.cos(a) * speed,
      life: hazards.shotLife,
    })
  }
  // Fly to the far side of the knight from the nearest gap. Give up the
  // flank after a short chase so the knight can bait a gust onto solid ground.
  function lineUpGust(f, d, dt) {
    const stats = tuning.enemies[f.type]
    const hole = z.holes.reduce((a, b) => dist(a, p) < dist(b, p) ? a : b)
    const gap = dist(hole, p)
    const flank = gap < 6 && f.type === 'ram' && (f.chase ?? 0) < 1.4
    const x = flank ? clamp(p.x + (p.x - hole.x) * 2.6 / gap, -z.width + 0.73, z.width - 0.73) : p.x
    const s = flank ? p.s + (p.s - hole.s) * 2.6 / gap : p.s
    const reach = Math.hypot(x - f.x, s - f.s)
    if (d < f.range - 1 && (!flank || reach < 0.65)) {
      f.chase = 0
      f.wind = stats.windup
      f.gust = { x: d ? (p.x - f.x) / d : 0, s: d ? (p.s - f.s) / d : -1 }
      return
    }
    f.chase = flank ? (f.chase ?? 0) + dt : 0
    const step = Math.min(1, dt * stats.flightSpeed / reach)
    move(f, f.x + (x - f.x) * step, f.s + (s - f.s) * step)
  }
  function blow(f) {
    const { x, s } = f.gust
    const stats = tuning.enemies[f.type]
    const dx = p.x - f.x, ds = p.s - f.s
    const along = dx * x + ds * s
    if (!hero.safe && along >= 0 && along <= f.range && Math.abs(dx * s - ds * x) < hazards.chargeRadius) {
      push = { x, s, time: stats.knockback, gust: true }
      if (stats.damage) damage(stats.damage)
    }
    fx('gust')
    for (let j = 1; j <= f.range; j++) world.spark(f.x + j * x, f.s + j * s, 0.85, 4)
    f.blast = { x: f.x, s: f.s, angle: Math.atan2(x, -s), age: 0 }
    f.gust = null
    f.volley = f.boss
    f.cd = stats.cooldown
  }
  function tick(dt, x, s, held) {
    if (hero.fall) {
      hero.fall = Math.max(0, hero.fall - dt)
      if (!hero.fall) {
        Object.assign(p, footing)
        damage(hazards.fallDamage)
        hero.safe = knight.fallSafe
      }
      return
    }
    hero.webbed = Math.max(0, hero.webbed - dt)
    const speed = Math.min(1, Math.hypot(x, s))
    const moving = !push && !hero.webbed && speed > 0.07
    const approach = 1 - Math.exp(-dt * 14)
    const rate = knight.speed * (swing > 0 ? knight.swingSpeed : 1)
    hero.safe = Math.max(0, hero.safe - dt)
    cool = Math.max(0, cool - dt)
    swing = Math.max(0, swing - dt)
    if (held) attack()
    const dr = Math.min(dt, roll)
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
      if (footfalls(hero.pace) > landed) fx('step')
    }
    hero.run += ((moving ? speed : 0) - hero.run) * approach
    hero.dodge = pose ? 1 - pose / dodgeTime : 0
    hero.attack = swing ? 1 - swing / knight.swingTime : 0
    if (z.holes) {
      if (aboveHole(z, p.x, p.s)) {
        push = null
        roll = pose = swing = hero.safe = hero.attack = hero.dodge = hero.run = 0
        hero.fall = hazards.plungeTime
        fx('fall')
        return
      }
      if (!aboveHole(z, p.x, p.s, 1.25)) {
        footing.x = p.x
        footing.s = p.s
      }
    }
    let engaged = 0
    for (const f of world.enemies) {
      if (!f.hp) continue
      f.cd -= dt
      f.flash -= dt
      f.stun -= dt
      if (f.webCooldown) f.webCooldown = Math.max(0, f.webCooldown - dt)
      if (f.swipeAge !== undefined) f.swipeAge += dt
      if (f.type === 'bat') {
        swoop(f, dt)
        if (Math.abs(p.s - f.s) < 7) engaged = 1
        continue
      }
      const stats = tuning.enemies[f.type]
      const d = dist(f, p)
      if (f.blast) {
        f.blast.age += dt
        if (f.blast.age >= 0.36) f.blast = null
      }
      if (f.lightning) f.lightning = Math.max(0, f.lightning - dt)
      if (z.cloud && p.s < 2 && d > 10 && f.wind <= 0 && !f.charge) continue
      if (d < 10 || f.rockfall) engaged = 1
      if (f.rockfall) {
        const fall = f.rockfall
        const { fallTime, radius } = stats.rockfall
        const falling = fall.age < fallTime
        fall.age += dt
        if (falling && fall.age >= fallTime) {
          fx('crash')
          for (const site of fall.sites) world.spark(site.x, site.s, 0.24, 8)
          if (fall.sites.some(site => dist(p, site) < radius)) damage(heavy(stats.damage))
        }
        if (fall.age >= fallTime + 0.45) f.rockfall = null
        continue
      }
      if (f.charge) {
        charge(f, dt)
        continue
      }
      if (d > 13 && f.wind <= 0) continue
      const moth = f.type === 'moth',
        cap = f.type === 'cap',
        crab = f.type === 'crab' || f.type === 'king',
        spider = f.type === 'spider',
        heron = f.type === 'heron'
      if (f.stun > 0) continue
      if (f.wind > 0) {
        if (heron) f.strikeReach = Math.min(d, f.range)
        f.wind -= dt
        if (f.wind <= 0) {
          if (heron || f.swipeSide) f.swipeAge = 0
          const a = Math.atan2(p.x - f.x, p.s - f.s)
          if (f.gust) {
            blow(f)
            continue
          }
          if (f.strike) {
            if (dist(p, f.strike) < f.range) damage(heavy(stats.damage))
            world.spark(f.strike.x, f.strike.s, 0.3, 14)
            fx('crash')
            f.lightning = 0.22
            f.strike = null
            f.cd = stats.cooldown
            continue
          }
          if (f.volley) {
            const spread = enraged(f) ? stats.volley.enragedFeathers : stats.volley.feathers
            for (let j = -spread; j <= spread; j++) fire(f, f.aim + j * 0.33, 'feather')
            f.volley = false
            f.cd = stats.volley.cooldown
            continue
          }
          if (f.spitting) {
            fire(f, a, 'web', stats.web.shotSize)
            f.spitting = false
            f.webCooldown = stats.web.reload
            f.cd = stats.web.cooldown
            continue
          }
          if (cap) {
            // Aim at the start of the windup so a sidestep can evade the whole fan.
            for (const offset of [-0.34, 0, 0.34]) fire(f, f.aim + offset, 'spore', stats.shotSize)
            f.cd = stats.cooldown
            continue
          }
          if (crab) {
            f.swipeAge = 0
            world.spark(f.x, f.s, 0.18, 12)
            if (f.type === 'king') {
              f.rockfall = markRockfall(p, f, z)
              f.cd = stats.rockfall.fallTime + stats.rockfall.cooldown
              fx('rumble')
            } else {
              if (d < f.range) damage(heavy(stats.damage))
              for (let j = 0; j < stats.shots; j++) fire(f, a + (2 * Math.PI * (j + 0.5)) / stats.shots, 'shard')
              f.cd = stats.cooldown
            }
            continue
          }
          if (moth) fire(f, a, 'bolt', stats.shotSize)
          else if (d < f.range) damage(heavy(stats.damage))
          if (f.boss) {
            const n = enraged(f) ? stats.enragedShots : stats.shots
            for (let j = 0; j < n; j++) fire(f, a + (2 * Math.PI * (j + 0.5)) / n)
          }
          f.cd = stats.cooldown
        }
      } else if (f.type === 'jelly' && f.cd <= 0 && d < stats.attackRange) {
        f.strike = { x: p.x, s: p.s }
        f.wind = stats.windup
      } else if (f.volley && f.cd <= 0 && d < stats.volley.attackRange) {
        f.aim = Math.atan2(p.x - f.x, p.s - f.s)
        f.wind = stats.volley.windup
      } else if ((f.type === 'ram' || f.type === 'roc') && f.cd <= 0) {
        lineUpGust(f, d, dt)
      } else if (cap && f.cd <= 0 && d < stats.attackRange) {
        f.aim = Math.atan2(p.x - f.x, p.s - f.s)
        f.wind = stats.windup
      } else if (crab && f.cd <= 0 && d < f.range - 0.19) {
        f.wind = stats.windup
      } else if ((f.type === 'boar' || f.type === 'swift') && f.cd <= 0 && d < stats.attackRange) {
        aimCharge(f, d)
      } else if (spider && f.cd <= 0 && !f.webCooldown && !hero.webbed && d > stats.web.minRange && d < stats.web.maxRange) {
        f.spitting = true
        f.wind = stats.web.windup
      } else if (f.cd <= 0 && d < (stats.attackRange ?? f.range - 0.19)) {
        f.wind = stats.windup
        // Lead with the camera-facing paw, then alternate on successive attacks.
        if (f.walk && !spider && !heron) f.swipeSide = f.swipeSide ? -f.swipeSide : p.x > f.x ? -1 : 1
      } else if (d > stats.keepDistance) {
        const k = (dt * stats.speed) / d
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
      if (dist(a, p) < 0.57 * a.size) {
        if (a.kind === 'web') {
          if (!hero.safe && !hero.webbed) {
            hero.webbed = tuning.enemies.spider.web.hold
            swing = 0
            hero.run = 0
            world.spark(p.x, p.s, 0.6, 9)
          }
        } else damage(hazards.shotDamage)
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
