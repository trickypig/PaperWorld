import { enemyHealth, tuning } from '../tuning.js'
import { dodgeTime } from '../dodge.js'
import { hang } from '../behaviors/shared.js'
import { ahead, touches } from './boulders.js'
import { bites } from './leapers.js'
import { sideFoes } from './foes/index.js'
import { soak } from './sheets.js'

const { knight } = tuning
const gravity = 26
// End a long drop early, so a slip from a high ledge doesn't leave the knight falling for seconds.
const longestDrop = 6
// A swinging hook shoves the knight back for this long, at this speed. Rolling ducks under it.
const shoveTime = 0.3, shoveSpeed = 5.5
const standing = 1.75, ducking = 0.95, girth = 0.5
// Every shove lifts the knight off their boots this fast.
const lift = 4.5
// How far a boulder knocks the knight, in metres, and the share of a blow that the Foreman's Boots let through.
const knock = 2.5, booted = 0.65
// How far away a boulder can be heard to bounce, and how far up or down it still sounds close.
const earshot = 14, storey = 2.2
// How long the knight is left alone after a shove, and how high and fast a creature's back bounces them off.
const respite = 0.7, spring = 7.5, clear = 4.6
// How long a flattened creature lies there.
const flattened = 1.1
// A creature that leaves its ledge runs this far out before it notices, then drops for this long. A shelf
// below bounces it up this fast, and out toward the viewer.
const overshoot = 1, plunge = 2, tumbling = 5, outward = 3.4
// How far from a gap a heron can be heard over it.
const herald = 9
// How far a pike knocks the knight, in metres, and how far away its splash carries.
const nudge = 1.8, splashing = 16
// Walking off an edge, the knight steps up onto a surface no more than this much higher.
const curb = 0.12
// How far down into a tide of ink the knight's boots can go.
const wade = 0.3

const fresh = level => (level.foes ?? []).map((f, n) => {
  const hp = enemyHealth(f.type, 1)
  return { ...f, id: String(n), hp, max: hp }
})

// The movement and rules of a side-scrolling area, without any drawing. The fields of `level`
// are described in levels/index.js. `check` is the x of the lantern or bell to resume at.
// `hurt(hearts)` is called for a blow, and `boots` shorten how far one shoves the knight. `strength` is
// the sword's. `foes` are the level's, with their health and whether they are `gone`, and `victory(f)`
// is called as one is beaten. `burning(id)` says whether a kiln was lit on an earlier visit, and `kindle(id)` is
// called as one is lit.
export function startRun(level, { sound = () => {}, check = 0, won = false, repaired = false, facing = 1, plank = null, taken = () => false, collect, fell, cut, hurt, boots = false, strength = 1, foes: roster = fresh(level), victory, burning = () => false, kindle } = {}) {
  const { bell, ledges, bottom, tide } = level
  const winds = (level.winds ?? []).map(w => ({ ...w }))
  const movers = (level.movers ?? []).map(m => ({ ...m, ...m.sink && { rest: m.y, held: 0 }, ...m.rot && { worn: 0, gone: 0 } }))
  const surfaces = [...ledges, ...movers]
  const hooks = (level.hooks ?? []).map(h => ({ ...h }))
  const boulders = (level.boulders ?? []).map(b => ({ ...b }))
  const leapers = (level.leapers ?? []).map(o => ({ ...o, sent: null, out: false }))
  const rocks = ledges.filter(l => l.solid)
  const foes = roster.map((f, n) => ({ n, ...f })).filter(f => !f.gone).map(f => {
    const ledge = ledges.filter(l => Math.abs(f.x - l.x) <= l.width / 2).reduce((a, b) => b.y > a.y ? b : a)
    const home = { x: f.x, facing: f.facing ?? -1, ledge, y: ledge.y }
    const foe = { ...f, ...home, home, z: 0, wind: 0, turn: 0, cd: 0.4, walked: 0, flash: 0, flat: 0, charge: null, carried: 0, fall: 0 }
    sideFoes[f.type].begin?.(foe)
    return foe
  })
  const kilns = (level.kilns ?? []).map((k, id) => ({ ...k, id, lit: k.lit || burning(id), age: 99 }))
  const coins = level.coins.map(([x, y], id) => ({ x, y, id, taken: taken(id) }))
  // A saved crossing resumes on a safe ledge, even when saved in midair.
  const end = level.end ?? bell.x, ending = { x: end, ledge: ledges.at(-1) }
  const landings = (level.arrivals ?? []).map(x => ({ x, ledge: ending.ledge }))
  const lanterns = ledges.filter(l => l.checkpoint).map(l => ({ x: l.x, ledge: l }))
  const starts = [{ x: 0, ledge: ledges[0] }, ...lanterns, ...landings, ending]
  let start = starts.find(s => s.x === check) ??
    // An older save can hold a place that has since moved.
    (level.twoWay && check > end / 2 ? ending : starts[0])
  const p = {
    x: start.x, y: start.ledge.y, vx: 0, vy: 0, facing, floor: start.ledge, time: 0, check: start.x,
    roll: 0, swing: 0, fall: 0, shove: 0, safe: 0, collected: coins.filter(c => c.taken).length, won, repaired,
    // How long the machinery has run. Striking the bell starts it.
    power: won ? level.settled ?? 0 : 0,
    // How long the knight has held still, and the last drum to throw them up, and when.
    still: 1, flung: false, drum: null, drummed: -Infinity,
  }
  let grace = 0, buffer = 0, cooldown = 0, footing = p.y, away = 0, pace = 0
  // What the knight last stood on, and whether this swing has already met a creature.
  let ground = p.floor, spent = false
  placeMovers()
  placeBoulders()
  placeLeapers()

  // A lily pad holds for a moment, then goes down with whoever is on it, and comes back up without them.
  function settle(deck, dt) {
    const { after, depth, down, up } = deck.sink
    deck.previousY = deck.y
    deck.held = deck === p.floor ? deck.held + dt : 0
    deck.y = deck.held > after ? Math.max(deck.rest - depth, deck.y - down * dt) : deck.held ? deck.y : Math.min(deck.rest, deck.y + up * dt)
  }

  // A rotten board holds for a moment, drops out from under whoever stays on it, and is back a little later.
  function wear(deck, dt) {
    const { hold, mend } = deck.rot, on = deck === p.floor
    if (deck.gone) {
      deck.gone = Math.max(0, deck.gone - dt)
      return
    }
    if (on && !deck.worn) sound('clack')
    deck.worn = on ? deck.worn + dt : Math.max(0, deck.worn - dt * 1.5)
    if (deck.worn < hold) return
    Object.assign(deck, { worn: 0, gone: mend })
    p.floor = null
    sound('crash')
  }

  // Whether the kiln under a row of sheets is lit. The great one is the bell.
  function warm({ kiln }) {
    return kiln === 'bell' ? p.won : !!kilns[kiln]?.lit
  }

  function placeMovers(dt = 0) {
    for (const deck of movers) {
      if (deck.soak) {
        if (soak(deck, dt, { share: tide.share(p.time), warm: warm(deck.soak), on: deck === p.floor }, sound)) p.floor = null
        continue
      }
      if (deck.rot) {
        wear(deck, dt)
        continue
      }
      if (deck.sink) {
        settle(deck, dt)
        continue
      }
      const oldX = deck.x
      deck.previousY = deck.y;
      [deck.x, deck.y] = deck.path(deck.powered ? p.power : deck.geared && !p.repaired ? 0 : p.time)
      if (deck === p.floor) p.x += deck.x - oldX
    }
    for (const hook of hooks) [hook.x, hook.y] = hook.path(p.time)
  }

  function placeBoulders() {
    for (const b of boulders) {
      // Those already rolling when the loader empties still finish.
      const last = b.loader && p.won
      const spot = last && !b.out ? null : b.path(p.time)
      b.wasOut = b.out
      b.out = !!spot
      if (spot) [b.x, b.y] = spot
      b.pebbles = last && !spot ? null : b.path(p.time + ahead)
    }
  }

  function placeLeapers() {
    for (const o of leapers) {
      const t = p.time, spot = o.sent === o.turn(t) ? null : o.path(t), was = o.out, before = o.rising
      const loud = (x, y) => 1 - Math.hypot(x - p.x, y - p.y) / splashing
      o.out = !!spot
      o.rising = o.sent === o.turn(t) ? null : o.bubbles(t)
      if (o.rising && !before && loud(...o.rising) > 0.05) sound(o.black ? 'ring' : 'bubble', loud(...o.rising))
      if (spot) Object.assign(o, { x: spot[0], y: spot[1], way: o.heads(t) })
      if (was !== o.out && o.sent !== o.turn(t) && loud(o.x, o.y) > 0.05) sound('splash', loud(o.x, o.y))
    }
  }

  // A rumble as its pebbles arrive, a second ahead of it, then a thud each time it lands.
  function listen(dt) {
    for (const b of boulders) {
      const { pebbles } = b
      if (!pebbles) b.heard = false
      else if (!b.heard && (p.x - pebbles[0]) * b.way < b.radius + 0.5 && (p.x - pebbles[0]) * b.way > -1 && Math.abs(pebbles[1] - b.radius - p.y) < storey) {
        b.heard = true
        sound('rumble')
      }
      const scuff = (b.out || b.wasOut) && b.struck(p.time, dt)
      const loud = scuff ? 1 - Math.hypot(scuff[0] - p.x, scuff[1] - p.y) / earshot : 0
      if (loud > 0.05) sound('thud', loud)
    }
  }

  const blowing = wind => wind.powered ? p.won ? wind.strength(p.power) : 0 : wind.strength(p.time)
  // A heron calls before she comes over, and the air moves as she does.
  function heed() {
    for (const wind of winds) {
      if (!wind.bird) continue
      const close = p.x > wind.from - herald && p.x < wind.to + herald
      const due = wind.due(p.time), up = wind.strength(p.time) > 0
      if (close && due && !wind.called) sound('kraak')
      if (close && up && !wind.up) sound('gust')
      Object.assign(wind, { called: due, up })
    }
  }

  function push(way, speed) {
    away = way
    pace = speed
    p.shove = shoveTime
    p.vy = lift
    p.floor = null
    p.roll = grace = buffer = 0
  }
  // A blow that carries the knight so many metres.
  const blow = (way, metres) => push(way, metres * (boots ? booted : 1) / shoveTime)

  const half = f => sideFoes[f.type].width
  // Not under the ink, or on its way into a sheet of paper.
  const about = f => f.hp && !sideFoes[f.type].hidden?.(f)
  const beside = (f, o) => o !== f && about(o) && o.ledge === f.ledge
  // Whether the knight's last footing was its ledge, or a block that stands on it.
  const shares = ({ ledge }) => ground === ledge ||
    ground.solid && ground.y > ledge.y && Math.abs(ground.x - ledge.x) < ledge.width / 2

  const arena = {
    p, sound, half, foes,
    ink: () => tide.level(p.time),
    // The highest thing to stand on at x that's no higher than y.
    under: (x, y) => surfaces.filter(l => !l.gone && !l.holes && l.y <= y && Math.abs(x - l.x) <= l.width / 2).reduce((best, l) => best && best.y >= l.y ? best : l, null),
    finish: f => wound(f, f.hp),
    within: f => !p.fall && shares(f) && p.y > f.y - 0.1 && Math.abs(p.x - f.ledge.x) <= f.ledge.width / 2,
    // Returns whether the knight felt it.
    shove(way, metres, hearts) {
      if (p.safe) return false
      blow(way, metres)
      p.safe = hearts ? knight.hurtSafe : respite
      sound('hit')
      if (hearts) hurt?.(hearts)
      return true
    },

    // A blow that hurts without shoving. Returns whether the knight felt it.
    jab(hearts) {
      if (p.safe) return false
      p.safe = knight.hurtSafe
      hurt?.(hearts)
      return true
    },

    // What ends its ledge that way: the lip, which is `open`, or rock that its side comes up against.
    limit({ type, x, ledge }, way) {
      const lip = ledge.x + way * ledge.width / 2
      const faces = rocks.filter(l => l !== ledge && l.y > ledge.y + curb).map(l => l.x - way * l.width / 2)
        .filter(face => (face - x) * way > 0 && (lip - face) * way > -curb)
      if (!faces.length) return { x: lip, open: true }
      return { x: way * Math.min(...faces.map(face => face * way)) - way * sideFoes[type].width, open: false }
    },
    // Up to the lip, a rock or whoever is in the way, and no further. Returns whether it got anywhere.
    walk(f, goal, pace) {
      const way = Math.sign(goal - f.x), { x, open } = arena.limit(f, way)
      const ends = [goal, open ? x - way * half(f) : x, f.x + way * pace]
      for (const o of foes) if (beside(f, o) && (o.x - f.x) * way > 0) ends.push(o.x - way * (half(o) + half(f)))
      const to = way * Math.min(...ends.map(end => end * way)), gone = (to - f.x) * way
      if (!(gone > 0)) return false
      f.x = to
      f.walked += gone
      return true
    },
    // Everyone that a charge has on its snout moves along with it. `head` is the foremost, and `hog` is
    // another that charges, if it has run into one.
    pile(f, way) {
      const load = []
      let head = f
      for (;;) {
        const next = foes.filter(o => beside(f, o) && (o.x - head.x) * way > 0 && (o.x - head.x) * way < half(o) + half(head))
          .sort((a, b) => (a.x - b.x) * way)[0]
        if (!next || sideFoes[next.type].rushes) return { load, head, hog: next }
        Object.assign(next, { x: head.x + way * (half(next) + half(head)), wind: 0, cd: 0.6, carried: 0.1 })
        load.push(next)
        head = next
      }
    },
    wound,
    drop(f, way) {
      const speed = tuning.enemies.shovehog.chargeSpeed
      Object.assign(f, { fall: plunge, hang, vx: way * speed, vy: 0, vz: 0, slow: speed / overshoot })
      defeat(f)
    },
  }

  function wound(f, hearts) {
    f.flash = 0.13
    f.hp = Math.max(0, f.hp - hearts)
    if (!f.hp) defeat(f)
  }

  function defeat(f) {
    Object.assign(f, { hp: 0, wind: 0, turn: 0, charge: null, carried: 0 })
    victory?.(f)
  }

  // Its legs are still going. Then it drops, and tumbles off whatever shelf is below toward the viewer.
  function plummet(f, dt) {
    f.fall = Math.max(0, f.fall - dt)
    f.x += f.vx * dt
    f.vx *= Math.exp(-f.slow * dt)
    f.z += f.vz * dt
    f.hang = Math.max(0, f.hang - dt)
    if (f.hang) return
    const oldY = f.y
    f.vy -= gravity * dt
    f.y += f.vy * dt
    const shelf = !f.vz && ledges.find(l => oldY >= l.y && f.y < l.y && Math.abs(f.x - l.x) < l.width / 2)
    if (!shelf) return
    Object.assign(f, { y: shelf.y, vy: tumbling, vz: outward })
    sound('thud', 0.7)
  }

  function moveFoes(dt) {
    for (const f of foes) {
      f.flash = Math.max(0, f.flash - dt)
      f.flat = Math.max(0, f.flat - dt)
      if (f.swipeAge !== undefined) f.swipeAge += dt
      if (f.fall) plummet(f, dt)
      if (!f.hp) continue
      const { tick, height } = sideFoes[f.type]
      if (f.carried) f.carried = Math.max(0, f.carried - dt)
      else tick(f, dt, arena)
      f.s = f.x
      // Rock beats slate.
      if (f.hp && boulders.some(b => b.out && Math.hypot(b.x - f.x, b.y - f.y - height / 2) < b.radius + height / 2)) {
        f.flat = flattened
        sound('crash')
        defeat(f)
      }
    }
  }

  // The rock under a solid ledge stops the knight at its face.
  function meetRock(oldX) {
    for (const { x, y, width } of rocks) {
      const reach = width / 2 + 0.2
      if (p.y < y - curb && Math.abs(p.x - x) < reach) p.x = x + Math.sign(oldX - x) * reach
    }
  }
  // Nobody walks or rolls through a creature. The knight stops at its side.
  function blockPath(oldX) {
    for (const f of foes) {
      const { width, height } = sideFoes[f.type], reach = width + 0.1
      if (!about(f) || f.carried || sideFoes[f.type].rushes?.(f)) continue
      if (p.y >= f.y + height || p.y < f.y - standing || Math.abs(p.x - f.x) >= reach) continue
      const was = Math.abs(oldX - f.x)
      // Caught in the middle of one that has just stopped, they can walk out but not through.
      if (was < reach - 0.1) p.x = Math.abs(p.x - f.x) < was ? oldX : p.x
      else p.x = f.x + (Math.sign(oldX - f.x) || -f.facing) * reach
    }
  }
  // Landing on one bounces the knight clear, to whichever side still has a floor.
  function bounceOff(oldY) {
    for (const f of foes) {
      const { width, height } = sideFoes[f.type], top = f.y + height
      if (!about(f) || p.vy > 0 || oldY < top || p.y >= top || Math.abs(p.x - f.x) >= width + 0.1) continue
      const side = Math.sign(p.x - f.x) || p.facing
      const firm = Math.abs(f.x + side * (width + 1.5) - f.ledge.x) < f.ledge.width / 2
      p.y = top
      push(firm ? side : -side, clear + (firm ? 0 : 2 * width / shoveTime))
      p.vy = spring
      sound('pop')
      return
    }
  }

  // Once in each swing, everything within reach.
  function strikeFoes() {
    if (spent) return
    const met = foes.filter(f => about(f) && near(f)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
    if (!met.length) return
    spent = true
    p.facing = Math.sign(met[0].x - p.x) || p.facing
    for (const f of met) {
      if (!sideFoes[f.type].bare(f, Math.sign(p.x - f.x))) {
        f.parry = p.time
        sound('clink')
        continue
      }
      sound('hit')
      const { struck } = sideFoes[f.type]
      struck ? struck(f, arena) : wound(f, strength)
    }
  }

  function meetBoulders() {
    const b = !p.safe && boulders.find(o => o.out && touches(o, p))
    if (!b) return
    blow(b.way, knock)
    p.safe = knight.hurtSafe
    hurt?.(b.damage)
  }

  function meetLeapers() {
    const o = !p.safe && leapers.find(o => o.out && bites(o, p))
    if (!o) return
    blow(o.way, nudge)
    p.safe = o.damage ? knight.hurtSafe : respite
    sound('hit')
    if (o.damage) hurt?.(o.damage)
  }
  // One good swat sends it home until its next leap.
  function swat() {
    for (const o of leapers) {
      if (!o.out || Math.abs(p.x - o.x) > knight.reach || Math.abs(p.y + 0.8 - o.y) > 1.5) continue
      p.facing = Math.sign(o.x - p.x) || p.facing
      Object.assign(o, { sent: o.turn(p.time), swatted: p.time, out: false })
      sound('hit')
    }
  }

  // Its rope reaches the roof, so jumping over is no way past.
  function shoved() {
    const reach = p.roll ? ducking : standing
    const hook = hooks.find(h => Math.abs(h.x - p.x) < girth && h.y < p.y + reach)
    if (!hook) return
    push(Math.sign(p.x - hook.x) || -1, shoveSpeed)
    sound('hurt')
  }

  function resumeFrom(next) {
    start = next
    p.check = next.x
  }

  function jump() {
    if (!p.fall && !p.shove) buffer = 0.14
  }

  function dodge(dir) {
    if (!p.floor || p.fall || p.shove || cooldown) return
    p.facing = Math.sign(dir) || p.facing
    p.roll = dodgeTime
    p.safe = Math.max(p.safe, knight.dodgeSafe)
    cooldown = knight.dodgeCooldown
    sound('roll')
  }

  function attack() {
    if (p.swing || p.fall) return
    p.swing = knight.swingTime
    spent = false
    sound('strike')
  }

  const near = o => Math.abs(p.x - o.x) <= knight.reach && Math.abs(p.y - o.y) < 1.5
  const nearKiln = () => kilns.find(k => !k.lit && near(k))
  const nearBell = () => near(bell) || (!!level.secondLever && near(level.secondLever))
  // Standing beside it. The sword has a longer reach than a hand.
  const nearChest = () => !!level.chest && !!p.floor && Math.abs(p.x - level.chest.x) < 1.6 && Math.abs(p.y - level.chest.y) < 1

  // One-way tops. Compare both ends of the step so a rising platform can catch a boot.
  function surface(landing, oldY) {
    // The return walk is in front of the paddles. They cannot lift a knight off it.
    const overPlank = plank && p.won && Math.abs(p.x - plank.x) <= plank.width / 2
    if (overPlank && p.floor === plank) return plank
    let best = overPlank && p.y >= plank.y && !landing ? plank : null
    if (overPlank && landing && oldY >= plank.y && p.y <= plank.y) return plank
    for (const deck of surfaces) {
      if (Math.abs(p.x - deck.x) > deck.width / 2 + 0.085 || deck.y < bottom || deck.gone) continue
      if (landing && (oldY < (deck.previousY ?? deck.y) || p.y > deck.y)) continue
      if (!landing && p.y < deck.y) continue
      if (!best || deck.y > best.y) best = deck
    }
    return best
  }

  // A platform that has almost settled looks level, so meet it instead of dropping through the crack.
  const stepUp = () => surfaces.find(deck =>
    !deck.gone && deck.y > p.y && deck.y - p.y < curb && Math.abs(p.x - deck.x) <= deck.width / 2 + 0.085) ?? null

  function step(dt, dir, holdingJump, swinging) {
    p.time += dt
    for (const k of kilns) k.age += dt
    if (p.won) {
      p.power += dt
      if (p.power >= level.settled && p.power - dt < level.settled) sound(level.settles ?? 'crash')
    }
    const oldY = p.y
    placeMovers(dt)
    placeBoulders()
    placeLeapers()
    listen(dt)
    heed()
    if (p.fall) {
      p.fall = Math.max(0, p.fall - dt)
      for (const f of foes) if (f.fall) plummet(f, dt)
      if (!p.fall) {
        p.floor = start.ledge
        p.x = start.x
        p.y = footing = start.ledge.y
        p.facing = level.twoWay && start.ledge === ending.ledge ? -1 : 1
        p.safe = knight.fallSafe
        ground = p.floor
        for (const f of foes) if (f.hp) {
          Object.assign(f, f.home, { wind: 0, turn: 0, rest: 0, cd: 0.6, charge: null, carried: 0 })
          sideFoes[f.type].begin?.(f)
          sideFoes[f.type].reset?.(f)
        }
        fell?.()
      }
      return
    }
    cooldown = Math.max(0, cooldown - dt)
    p.swing = Math.max(0, p.swing - dt)
    p.shove = Math.max(0, p.shove - dt)
    p.safe = Math.max(0, p.safe - dt)
    if (!p.shove) shoved()
    if (swinging) attack()
    p.still = dir || !p.floor || p.roll || p.shove || p.swing ? 0 : p.still + dt
    const rolling = p.roll > dodgeTime - knight.dodgeTravel
    p.roll = Math.max(0, p.roll - dt)
    if (!rolling && dir) p.facing = Math.sign(dir)
    let speed = rolling ? p.facing * knight.dodgeSpeed : dir * knight.speed
    if (p.shove) speed = away * pace
    let pull = gravity
    if (!p.floor)
      for (const wind of winds) {
        if (p.x < wind.from || p.x > wind.to) continue
        const strength = blowing(wind)
        speed += wind.push * strength
        pull -= wind.lift * strength
      }
    const oldX = p.x
    p.x = Math.max(-3, Math.min(end + 2, p.x + speed * dt))
    blockPath(oldX)
    meetRock(oldX)
    if (p.floor?.buffer) p.x = Math.max(p.x, p.floor.x - p.floor.width / 2 + 0.1)
    p.vx = (p.x - oldX) / dt

    grace = p.floor ? 0.105 : Math.max(0, grace - dt)
    if (buffer && grace && !rolling) {
      p.vy = 11.5
      p.floor = null
      p.roll = grace = buffer = 0
      sound('jump')
    }
    buffer = Math.max(0, buffer - dt)
    // A drum throws the knight as high whether or not they hold on.
    if (p.vy <= 8.4) p.flung = false
    if (!holdingJump && p.vy > 8.4 && !p.flung) p.vy = 8.4
    p.vy -= pull * dt
    p.y += p.vy * dt
    // Keep contact on a descending platform without snapping to a ledge from below.
    if (p.floor) p.y = p.floor.y
    const floor = surface(true, oldY) ?? (p.floor && stepUp())
    if (floor) {
      if (!p.floor && p.vy < -2) sound('step')
      p.y = footing = floor.y
      p.vy = 0
      // Where a level runs both ways, whichever end or lantern the knight reached last counts.
      const reached = level.twoWay
        ? floor !== start.ledge && [starts[0], ...lanterns, ending].find(s => s.ledge === floor)
        : floor.checkpoint && floor.x > start.x && lanterns.find(s => s.ledge === floor)
      if (reached) {
        resumeFrom(reached)
        if (floor.checkpoint) sound('save')
      }
    }
    p.floor = floor
    ground = floor ?? ground
    if (floor?.bounce) {
      Object.assign(p, { vy: floor.bounce, floor: null, roll: 0, flung: true, drum: floor, drummed: p.time })
      grace = buffer = 0
      sound('drum')
    }
    if (!p.floor) bounceOff(oldY)
    if (p.y <= Math.max(bottom, footing - longestDrop, tide ? tide.level(p.time) - wade : -Infinity)) {
      p.fall = 0.58
      p.floor = null
      p.vy = p.roll = p.swing = p.shove = grace = buffer = cooldown = 0
      sound('fall')
      return
    }
    moveFoes(dt)
    meetBoulders()
    meetLeapers()
    for (const coin of coins) {
      if (coin.taken || Math.abs(coin.x - p.x) > 0.62 || Math.abs(coin.y - p.y - 1) > 1.14) continue
      coin.taken = true
      p.collected++
      collect?.(coin.id)
      sound('pickup')
    }
    const landed = p.swing && p.swing < knight.swingTime * 0.68
    if (landed) {
      strikeFoes()
      swat()
    }
    if (landed && level.sash && !p.repaired && near(level.sash)) {
      p.facing = Math.sign(level.sash.x - p.x) || p.facing
      p.repaired = true
      sound('crash')
      cut?.()
    }
    const kiln = landed && nearKiln()
    if (kiln) {
      p.facing = Math.sign(kiln.x - p.x) || p.facing
      Object.assign(kiln, { lit: true, age: 0 })
      sound('kindle')
      kindle?.(kiln.id)
    }
    if (landed && !p.won && nearBell()) {
      const lever = near(bell) ? bell : level.secondLever
      p.facing = Math.sign(lever.x - p.x) || p.facing
      p.won = true
      if (!level.twoWay) resumeFrom(ending)
      sound(bell.sound ?? 'bell')
    }
  }

  // What the level has to say where the knight is, before or after the bell.
  function sign() {
    for (const o of level.signs ?? []) {
      if (p.x < o.from || p.x > o.to || (o.won ?? p.won) !== p.won) continue
      if (o.kiln !== undefined && kilns[o.kiln].lit) continue
      if (o.foe === undefined) return o.text
      const f = foes.find(f => f.n === o.foe && f.hp)
      if (f) return typeof o.text === 'function' ? o.text(f) : o.text
    }
  }

  return { level, player: p, sign, movers, hooks, boulders, leapers, foes, coins, kilns, plank, jump, dodge, attack, step, nearBell, nearKiln, nearChest, below: () => surface(false) }
}
