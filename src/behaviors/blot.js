import { fx } from '../audio.js'
import { statsOf } from './shared.js'

// A drop of ink with legs. It climbs up out of the ink on the right of a punt and jumps at whoever is aboard. A
// sword knocks it along the deck, and if it's still on the deck when it stops, there are two of it. Clean water
// is the end of it, so it's best knocked over the left side, or left to jump over by itself.
//
// It lives on a raft, from clearings/reeds/punt.js, and keeps its own place there as `u` and `v`. `mood` is what
// it's doing: climb, prowl, wind, leap, slide, rest, wash, or under, when it's back in the ink for a while.
const climbs = 0.95, melts = 0.8, sulks = 2.4
// How many times it comes back up out of the ink before it has had enough.
export const returns = 2
// How far past the edge it has to be to go over.
const rim = 0.2
export const small = 0.62
const standing = ['prowl', 'wind', 'rest', 'slide']
export const aboard = f => !!f.raft && !['under', 'wash', 'lost'].includes(f.mood)

const turn = (f, mood) => Object.assign(f, { mood, age: 0, wind: 0, high: 0 })
const put = f => Object.assign(f, f.raft.spot(f.u, f.v))
const push = (f, u, v, far, speed, why) => {
  const len = Math.hypot(u, v) || 1
  turn(f, 'slide')
  f.push = { u: u / len, v: v / len, left: far, speed, why }
}

// Somebody has come near enough. Up it comes, over the right-hand side.
export function board(f, raft, v) {
  Object.assign(f, { raft, u: raft.half + 0.5, v, along: v })
  turn(f, 'climb')
  put(f)
  fx('bubble', 0.9)
}
// A branch takes it the length of the punt and off the end.
export function sweep(f) {
  push(f, 0, -1, 40, 8, 'swept')
  fx('plop')
}

function stain(f) {
  f.raft.stains.push({ u: f.u, v: f.v, size: f.small ? 0.5 : 0.85 })
  fx('plop')
}

function split(f, { world }) {
  const other = world.enemies.find(o => o.half === f.pair && o.hp && !o.raft)
  stain(f)
  for (const [o, side] of [[f, -1], [other, 1]]) {
    if (!o) continue
    Object.assign(o, { raft: f.raft, u: f.u, v: f.v, along: f.v, small: true, hp: 1, max: 1 })
    push(o, side * 0.5, side * 0.9, 0.75, 5, 'split')
  }
}

// Over the side, one way or the other. Returns whether it has gone.
function over(f) {
  const { raft, u, v } = f
  if (Math.abs(u) < raft.half + rim && Math.abs(v) < raft.long + rim) return false
  const clean = u < 0 || f.push.why === 'swept'
  f.dips = (f.dips ?? 0) + !clean
  turn(f, clean ? 'wash' : 'under')
  fx(clean ? 'fizz' : 'plop')
  return true
}

export const blot = {
  outOfReach: f => !f.raft || !standing.includes(f.mood),
  patrol(f, dt, arena) {
    const { p, hero, damage, wound } = arena, { raft } = f
    if (!raft) return false
    // It went down with the punt, or it has gone to bother somebody else.
    if (raft.gone || f.mood === 'under' && (raft.calm || f.dips > returns)) {
      f.raft = null
      turn(f, 'lost')
      return false
    }
    const stats = statsOf(f), me = raft.place(p.x, p.s), here = hero.raft === raft
    f.age += dt
    if (f.mood === 'under') {
      if (f.age > sulks && here) board(f, raft, Math.max(1 - raft.long, Math.min(raft.long - 1, f.v)))
    } else if (f.mood === 'wash') {
      // Ink in clean water doesn't last.
      if (f.age > melts) return wound(f, f.hp)
    } else if (f.mood === 'climb') {
      f.u = raft.half + 0.5 - 1.05 * Math.min(1, f.age / climbs)
      if (f.age >= climbs) {
        turn(f, 'prowl')
        f.cd = 0.5
      }
    } else if (f.mood === 'slide') {
      const step = Math.min(f.push.left, f.push.speed * dt), { why } = f.push
      f.u += f.push.u * step
      f.v += f.push.v * step
      f.push.left -= step
      if (!over(f) && f.push.left <= 0) {
        if (why === 'hit' && !f.small) split(f, arena)
        else turn(f, why === 'split' ? 'prowl' : 'rest')
        if (why === 'split') f.cd = 0.75
      }
    } else if (f.mood === 'rest') {
      if (f.age > stats.rest) turn(f, 'prowl')
    } else if (f.mood === 'leap') {
      const k = Math.min(1, f.age / stats.leap), { from, aim } = f
      f.u = from.u + (aim.u - from.u) * k
      f.v = from.v + (aim.v - from.v) * k
      f.high = 3.4 * k * (1 - k)
      if (k === 1) {
        const size = f.small ? small + 0.15 : 1
        fx('plop')
        if (here && !(hero.height > 0.4) && Math.hypot(me.u - f.u, me.v - f.v) < stats.range * size) {
          damage(stats.damage)
          turn(f, 'rest')
        } else push(f, aim.u - from.u, aim.v - from.v, stats.skid, 5, 'skid')
      }
    } else if (f.mood === 'wind') {
      f.wind -= dt
      // It can't cross the water to another punt.
      if (!here) turn(f, 'prowl')
      else if (f.wind <= 0) {
        turn(f, 'leap')
        f.from = { u: f.u, v: f.v }
        fx('jump')
      }
    } else if (here) {
      const d = Math.hypot(me.u - f.u, me.v - f.v)
      if (f.cd <= 0 && d < stats.attackRange) {
        turn(f, 'wind')
        f.wind = stats.windup
        f.aim = { u: me.u, v: me.v }
        f.cd = stats.cooldown + stats.rest
      } else if (d > stats.keepDistance) {
        const step = Math.min(dt * stats.speed * (f.small ? 1.25 : 1), d - stats.keepDistance)
        f.u += (me.u - f.u) / d * step
        f.v += (me.v - f.v) / d * step
        f.walked += step
      }
    }
    if (f.raft) put(f)
    return here
  },
  struck(f, { p, hero }) {
    const me = f.raft.place(p.x, p.s), stats = statsOf(f)
    f.hp = f.max
    // Somebody standing right on top of it knocks it the way they're facing.
    const near = Math.hypot(f.u - me.u, f.v - me.v) < 0.05
    push(f, near ? Math.sin(hero.angle) : f.u - me.u, near ? -Math.cos(hero.angle) : f.v - me.v, stats.knock, 9, 'hit')
  },
  defeated(f) {
    if (f.raft && f.mood !== 'wash') stain(f)
  },
}
