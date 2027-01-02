import { tuning } from '../../tuning.js'
import { returns, small } from '../../behaviors/blot.js'
import { drink, holds, tear } from '../sheets.js'

// The Long Punt's Blot, from the side. It jumps at whoever moves, and after them if they leave. A sword knocks it
// along and makes two of it. There's no clean water down here, but dry blotting paper drinks it up, and is no
// use to anybody until it has dried out again. On wet paper it goes straight through.
// It keeps out of the light of a lantern.
//
// `mood` is what it's doing: climb, prowl, wind, leap, slide, drop, rest, drunk, under, or lost when it has had
// enough. `high` is only for the climb. In the air, its x and y are where it is.
const climbs = 0.95, soaked = 0.75, sulks = 2.2, gravity = 24
// How far off it notices anybody, how far it can jump, and how far up. It hurries once they're `away` from it.
const notice = 12, bound = 3.5, up = 2.2, away = 4, hurry = 1.9
const body = 0.42
const hidden = ['under', 'climb', 'drunk', 'lost']

const turn = (f, mood) => Object.assign(f, { mood, age: 0, wind: 0, high: 0 })
const push = (f, way, far, speed, why) => {
  turn(f, 'slide')
  f.push = { way, left: far, speed, why }
}

function sink(f, arena) {
  f.dips = (f.dips ?? 0) + 1
  turn(f, f.dips > returns ? 'lost' : 'under')
  arena.sound('plop')
}

// Down it comes, on whatever is there.
function land(f, deck, arena) {
  const { p, jab, sound } = arena, stats = tuning.enemies.blot
  f.y = deck.y
  if (deck.soak) {
    if (!holds(deck)) {
      tear(deck, sound)
      return Object.assign(turn(f, 'drop'), { vx: 0, vy: 0 })
    }
    drink(deck, sound)
    return turn(f, 'drunk')
  }
  // A sheet that's too big to mind.
  if (deck.paper) {
    sound('fizz')
    return turn(f, 'drunk')
  }
  f.ledge = deck
  sound('plop')
  const reach = stats.range * (f.small ? small + 0.15 : 1)
  if (Math.abs(p.x - f.x) < reach && p.y - f.y < 0.5 && p.y > f.y - 0.5) {
    jab(stats.damage)
    return turn(f, 'rest')
  }
  push(f, Math.sign(f.vx) || f.facing, stats.skid, 5, 'skid')
}

function aimAt(f, x, deck) {
  f.aim = { x, y: deck.y, deck }
  turn(f, 'wind')
  f.wind = tuning.enemies.blot.windup
}

function split(f, arena) {
  const other = arena.foes.find(o => o.half === f.pair && o.hp && o.mood === 'lost' && !o.dips)
  arena.sound('plop')
  for (const [o, way] of [[f, -1], [other, 1]]) {
    if (!o) continue
    Object.assign(o, { x: f.x, y: f.y, ledge: f.ledge, small: true })
    push(o, way, 0.75, 5, 'split')
  }
}

export const blot = {
  width: body,
  height: 0.85,
  // Half of it waits out of sight until there's a use for it.
  begin: f => Object.assign(f, { cd: 0.5, dips: 0, small: false, aim: null, push: null }, turn(f, f.half === undefined ? 'prowl' : 'lost')),
  hidden: f => hidden.includes(f.mood),
  // In the air or sliding, it goes past the knight and not through them.
  rushes: f => ['leap', 'slide', 'drop'].includes(f.mood),

  tick(f, dt, arena) {
    const { p, walk, under, ink, finish, sound } = arena, stats = tuning.enemies.blot
    f.age += dt
    f.cd = Math.max(0, f.cd - dt)
    const dx = p.x - f.x, gap = Math.abs(dx)
    if (f.mood === 'lost') return
    if (f.mood === 'drunk') {
      if (f.age > soaked) finish(f)
      return
    }
    if (f.mood === 'under') {
      // It comes up over whichever end of its boards is nearer to the knight.
      const { x, y, width } = f.ledge, way = Math.sign(p.x - x) || 1
      if (f.age < sulks || Math.abs(p.x - x) > width / 2 + notice) return
      Object.assign(f, { x: x + way * (width / 2 - 0.7), y, facing: -way })
      turn(f, 'climb')
      return sound('bubble', 0.9)
    }
    if (f.mood === 'climb') {
      if (f.age < climbs) return
      turn(f, 'prowl')
      f.cd = 0.5
      return
    }
    if (f.mood === 'drop') {
      const oldY = f.y
      f.vy -= gravity * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
      const deck = under(f.x, oldY)
      if (deck && f.y <= deck.y && f.vy < 0) return land(f, deck, arena)
      if (f.y < ink() - 0.3) sink(f, arena)
      return
    }
    if (f.mood === 'slide') {
      const { push: o } = f, step = Math.min(o.left, o.speed * dt)
      f.x += o.way * step
      o.left -= step
      if (Math.abs(f.x - f.ledge.x) > f.ledge.width / 2 + 0.1) {
        // It digs its feet in where the light starts.
        const lit = under(f.x, f.y + 0.1)?.checkpoint
        if (!lit) return Object.assign(turn(f, 'drop'), { vx: o.way * 3.4, vy: 1.5 })
        f.x = f.ledge.x + o.way * f.ledge.width / 2
        o.left = 0
      }
      if (o.left > 0) return
      if (o.why === 'hit' && !f.small) return split(f, arena)
      turn(f, o.why === 'split' ? 'prowl' : 'rest')
      if (o.why === 'split') f.cd = 0.75
      return
    }
    if (f.mood === 'rest') {
      if (f.age > stats.rest) turn(f, 'prowl')
      return
    }
    if (f.mood === 'leap') {
      const k = Math.min(1, f.age / f.takes), { from, aim } = f
      f.x = from.x + (aim.x - from.x) * k
      f.y = from.y + (aim.y - from.y) * k + 4 * f.rise * k * (1 - k)
      f.vx = aim.x - from.x
      if (k < 1) return
      // Somebody may have gone through it in the meantime.
      const deck = under(f.x, f.y + 0.1)
      if (deck && Math.abs(deck.y - f.y) < 0.2) return land(f, deck, arena)
      return Object.assign(turn(f, 'drop'), { vx: 0, vy: 0 })
    }
    if (f.mood === 'wind') {
      f.wind -= dt
      if (f.wind > 0) return
      const far = Math.abs(f.aim.x - f.x)
      turn(f, 'leap')
      Object.assign(f, { from: { x: f.x, y: f.y }, takes: stats.leap + far * 0.04, rise: 0.7 + Math.max(0, f.aim.y - f.y) * 0.5, cd: stats.cooldown + stats.rest })
      return sound('jump')
    }
    if (gap > notice || p.fall || Math.abs(p.y - f.y) > 3.2) return
    f.facing = Math.sign(dx) || f.facing
    const deck = under(p.x, p.y + 0.3)
    if (deck?.checkpoint) {
      if (f.ledge === f.home.ledge && Math.abs(f.home.x - f.x) > 0.2) walk(f, f.home.x, dt * stats.speed)
      return
    }
    if (!f.cd && deck && gap < stats.attackRange && Math.abs(deck.y - f.y) < up) return aimAt(f, p.x, deck)
    const pace = dt * stats.speed * (gap > away ? hurry : f.small ? 1.25 : 1)
    if (deck === f.ledge) {
      if (gap > stats.keepDistance) walk(f, p.x - f.facing * stats.keepDistance, pace)
      return
    }
    // They've gone on. It walks to the end of its boards and goes after them, and never looks at what it's landing on.
    const lip = f.ledge.x + f.facing * (f.ledge.width / 2 - 0.5)
    if ((lip - f.x) * f.facing > 0.05) return void walk(f, lip + f.facing * 0.1, pace)
    if (f.cd) return
    for (let far = 0.9; far <= bound; far += 0.2) {
      const next = under(f.x + f.facing * far, f.y + up)
      if (next && next !== f.ledge && !next.checkpoint && f.y - next.y < 2.5) return aimAt(f, f.x + f.facing * Math.min(bound, far + 0.9), next)
    }
  },

  // A sword never finishes one.
  bare: () => true,
  struck(f, { p }) {
    f.flash = 0.13
    push(f, Math.sign(f.x - p.x) || p.facing, tuning.enemies.blot.knock, 9, 'hit')
  },
}
