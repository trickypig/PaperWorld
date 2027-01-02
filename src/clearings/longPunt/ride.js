import { fx } from '../../audio.js'
import { aboard, board, sweep } from '../../behaviors/blot.js'
import { raft } from '../reeds/punt.js'
import {
  bars, behind, bend, calm, catching, clear, half, inside, kettle, long, mid, planks, punts, reaches, stages, watching, within,
} from './layout.js'

// The ride. `at` is how far down the channel it has got, and everything that floats goes by that, so the knight is
// never left without a punt. It's in five parts: tied up at the north, riding, halfway, riding again, and down.
//
// The sides of a punt keep the knight in. Walking, rolling and being knocked about never put anybody overboard.
// Only jumping across to another punt can miss.
const north = 0, first = 1, halfway = 2, second = 3, down = 4

// How fast the water goes on each difficulty, in metres a second. The knight runs at 6.1.
export const settings = { easy: { speed: 3 }, normal: { speed: 3.4 }, hard: { speed: 3.8 } }
// How high over the deck the knight has to be to clear a trunk.
export const clears = 0.42
// Seconds of warning before a branch gets to the knight.
export const warning = 1.9
// He stays for as long as nothing moves. Nearer than this, he notices.
export const wary = 12.5

const body = 0.34, grace = 0.14
const ease = t => Math.max(0, Math.min(1, t)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, t)))

// Where punt n is, and whether it's there at all. It's `level` while it keeps up with the ride.
export function pose(n, part, at) {
  const o = punts[n]
  let s = at, here = true
  if (n === 0) s = part > first ? o.to : at
  else if (n === 1) {
    if (part < second) s = o.from
    here = part < down
  } else {
    here = part === down ? n === 2 : part === second && at > o.joins
    if (part === down) s = o.to
    else s = at - behind * (1 - ease((at - o.joins) / catching))
  }
  const under = part >= second && o.under && at >= o.under
  const wet = o.leak && part >= second ? Math.max(0, Math.min(1, (at - o.leak) / (o.under - o.leak))) : 0
  return { s, x: mid(s) + o.lane(at), yaw: bend(s), here, gone: !here || !!under, leak: wet, level: s === at }
}

export function hint({ p, hero, world }) {
  const ride = hero.punt, { part, on, decks, at, young } = ride, deck = decks[on]
  if (part === north || part === halfway) return ride.ready() ? 'Cast off when you’re ready' : ''
  if (part === down) return ''
  const across = decks.some((o, n) => n !== on && o.here && !o.gone && o.level)
  if (deck?.leak) return across ? 'The ink’s coming in. Jump across!' : 'The ink’s coming in. There’s another punt behind you'
  const bar = ride.bars.find(o => !o.done && o.s > p.s && o.s - p.s < warning * ride.speed + 1 && reaches(o, p.x))
  if (bar) return { bough: 'A low branch. Roll under it', trunk: 'A tree trunk. Jump it', briar: 'Nothing gets through briars. Jump across!' }[bar.kind]
  const blots = world.enemies.filter(f => f.hp && f.raft === deck && f.raft && f.mood !== 'wash')
  const has = mood => blots.find(f => f.mood === mood)
  if (has('wind') || has('leap')) return 'Here it comes. Get out of the circle'
  if (has('climb')) return 'Something’s climbing up from the ink'
  if (blots.some(aboard)) return blots.some(f => aboard(f) && !f.small) ? 'Knock it off the left side, into the clear water' : 'Now there are more of them'
  if (young.here && !young.fled) return 'Somebody’s standing on the ink'
  if (!deck || world.enemies.some(f => f.hp && !f.raft && f.boards > at && f.boards < at + 8)) return ''
  const { u } = deck.place(p.x, p.s)
  if (u < 0.35 - half) return 'There you are in the water, upside down'
  return u > half - 0.35 - body && at > 140 ? 'Nobody’s looking back up on this side' : ''
}

export function ride({ p, hero, world, found = () => {} }, play = fx) {
  const pace = () => (settings[p.difficulty] ?? settings.normal).speed
  const decks = punts.map(() => raft(half, long))
  const state = hero.punt = {
    part: north, at: punts[0].from, speed: 0, on: -1, decks, shaken: 0,
    bars: bars.map(o => ({ ...o, done: false })), young: { n: 0, k: 0, fled: false, here: false }, ready, castOff,
  }
  const riding = () => state.part === first || state.part === second

  function start() {
    state.part = p.s > stages.south[1] - 9 ? down : p.s > stages.staithe[1] - 9 ? halfway : north
    state.at = [punts[0].from, 0, punts[1].from, 0, punts[2].to][state.part]
    // Nobody drives back into something that's behind them.
    for (const o of state.bars) o.done = o.s < state.at
    for (const f of world.enemies) if (f.boards < state.at) f.mood = 'lost'
    lay()
  }
  function lay() {
    decks.forEach((deck, n) => {
      const was = deck.gone, now = pose(n, state.part, state.at)
      Object.assign(deck, now, { calm: state.at > calm })
      if (was === false && now.gone && now.here) play('plop')
    })
  }
  const under = (x = p.x, s = p.s) => decks.findIndex(o => o.here && !o.gone && o.holds(x, s, grace))

  // Whether the knight is standing on the next one to go.
  function ready() { return state.part === north ? state.on === 0 : state.part === halfway && state.on === 1 }
  function castOff() {
    if (!ready()) return false
    state.part++
    state.at = punts[state.on].from
    play('clack')
    return true
  }
  function land() {
    const last = state.part === second, blots = world.enemies.filter(f => f.hp && f.raft && f.mood !== 'wash')
    // Withy looks the punt over. See people.js.
    if (last && !decks[2].stains.length && !blots.length) p.flags['62clean'] = true
    state.part++
    state.speed = 0
    // The bump tips off anything that's still aboard.
    for (const f of blots) aboard(f) ? sweep(f) : Object.assign(f, { raft: null, mood: 'lost' })
    play('thud', 0.6)
    if (last) {
      if (!p.flags['62down']) {
        p.flags['62down'] = true
        found(0, 'The end of the ride')
      }
      return
    }
    // Somebody who goes under further on starts again from here.
    p.check = kettle.s - 2.8
    p.entrance = null
    found(0, 'Halfway  ·  Checkpoint saved')
  }

  // Everywhere the knight can be at this moment, as rectangles or punts. On open water it's only the punts.
  function rooms() {
    const on = hero.height ? state.on : under()
    if (riding()) {
      if (on < 0) return null
      // In the air, there's room from the far side of one to the far side of the other.
      const two = hero.height ? decks.filter(o => o.here && !o.gone && o.level && Math.abs(o.yaw) < 0.02) : []
      if (two.length > 1 && !state.shaken) {
        const from = Math.min(...two.map(o => o.x)) - half, to = Math.max(...two.map(o => o.x)) + half
        return [[(from + to) / 2, decks[on].s, (to - from) / 2, long]]
      }
      return [decks[on]]
    }
    return [...Object.values(stages), ...Object.values(planks).filter((_, n) => state.part === north ? n === 0 : state.part === halfway ? n < 3 : true), ...decks.filter(o => o.here && !o.gone)]
  }
  // Someone who lands right on the edge stays there until they move.
  const room = (o, axis, now) => Math.max(o[axis] - body, Math.min(Math.abs(now), o[axis] + grace))
  const fits = (o, x, s) => {
    if (Array.isArray(o)) return within(o, x, s)
    const now = o.place(p.x, p.s), { u, v } = o.place(x, s)
    return Math.abs(u) <= room(o, 'half', now.u) + 1e-6 && Math.abs(v) <= room(o, 'long', now.v) + 1e-6
  }
  const into = (o, x, s) => {
    if (Array.isArray(o)) return inside(o, x, s)
    const now = o.place(p.x, p.s), { u, v } = o.place(x, s), a = room(o, 'half', now.u), b = room(o, 'long', now.v)
    return o.spot(Math.max(-a, Math.min(a, u)), Math.max(-b, Math.min(b, v)))
  }

  // A branch goes by. Whoever isn't out of its way is knocked back down the punt.
  function pass(o, { damage, shove }) {
    const rel = o.s - p.s, was = o.rel
    o.rel = rel
    for (const f of world.enemies) {
      if (!f.hp || !aboard(f) || f.mood === 'leap' || f.push?.why === 'swept' && f.mood === 'slide') continue
      if (Math.abs(o.s - f.s) < 0.4 && reaches(o, f.x)) sweep(f)
    }
    // It's decided once, as it gets to the knight.
    if (o.past || was === undefined || rel > 0 || was <= 0 || !reaches(o, p.x)) return
    o.past = true
    // A roll is long enough to go under one, and so is the moment after any other knock.
    if (o.kind === 'bough' ? hero.safe > 0 : o.kind === 'trunk' && hero.height > clears) return
    o.hit = true
    state.shaken = 0.35
    play(o.kind === 'trunk' ? 'thud' : 'creak', 0.9)
    // A roll goes under a branch and nothing else.
    if (hero.dodge > 0) hero.safe = 0
    if (!o.gentle) damage(1)
    shove({ x: 0, s: -1, time: 0.17 })
  }

  // He's standing on the ink, a little way off. Anything that moves, and he's gone.
  function look(dt) {
    const { young } = state, n = watching.findIndex(([s]) => state.at < s + 7)
    if (n !== young.n) Object.assign(young, { n, fled: false, k: 0 })
    const spot = watching[n]
    young.here = !!spot && state.part === second && spot[0] - state.at < 32
    if (young.here) {
      young.s = spot[0]
      young.x = mid(young.s) + spot[1]
      if (Math.hypot(young.x - p.x, young.s - p.s) < wary && hero.still < 0.2) young.fled = true
      if (n === watching.length - 1 && !young.fled && state.at > young.s + 1.5 && !p.flags['62seen']) {
        p.flags['62seen'] = true
        found(0, 'He watched you all the way past')
      }
    }
    young.k = young.here && !young.fled ? Math.min(1, young.k + dt * 0.8) : Math.max(0, young.k - dt * 1.6)
  }

  const tell = () => { hero.hint = hint({ p, hero, world }) }
  start()
  state.on = under()
  tell()
  return {
    floor: (x, s) => clear(x, s) && (rooms()?.some(o => fits(o, x, s)) ?? true),
    slide(x, s) {
      const spots = (rooms() ?? []).map(o => into(o, x, s)), far = o => Math.hypot(o.x - x, o.s - s)
      const best = spots.sort((a, b) => far(a) - far(b))[0]
      return best && clear(best.x, best.s) ? best : undefined
    },
    unsupported: (x, s) => riding() && under(x, s) < 0,
    // Somebody fishes them out, onto whichever punt has longest to go.
    rescue() {
      const left = decks.map((o, n) => ({ o, n })).filter(({ o }) => o.here && !o.gone && o.level)
      const { o, n } = left.sort((a, b) => a.o.leak - b.o.leak || Math.hypot(a.o.x - p.x, a.o.s - p.s) - Math.hypot(b.o.x - p.x, b.o.s - p.s))[0]
      state.on = n
      hero.raft = o
      for (const f of world.enemies) if (f.mood === 'wind') Object.assign(f, { mood: 'prowl', wind: 0 })
      return o.spot(0, 0)
    },
    advance(dt) {
      state.shaken = Math.max(0, state.shaken - dt)
      if (!hero.height) state.on = under()
      const carry = riding() && decks[state.on], seat = carry && carry.place(p.x, p.s)
      if (riding()) {
        const to = punts[state.part === first ? 0 : 2].to
        // It gathers way, and slows down again for the landing.
        state.speed = Math.min(state.speed + dt * 2.6, pace(), 0.35 + (to - state.at) * 0.9)
        state.at = Math.min(to, state.at + state.speed * dt)
      }
      lay()
      if (carry) Object.assign(p, carry.spot(seat.u, seat.v))
      if (riding() && state.at >= punts[state.part === first ? 0 : 2].to) land()
      hero.raft = decks[state.on] ?? null
      look(dt)
      tell()
    },
    settle(dt, arena) {
      if (!riding()) return
      for (const o of state.bars) {
        if (o.done) continue
        if (o.s < state.at - long - 1) o.done = true
        else if (o.s - state.at < long + 2) {
          if (!o.heard) play('creak', 0.5)
          o.heard = true
          pass(o, arena)
        }
      }
      const deck = hero.raft
      if (deck) for (const f of world.enemies) if (f.boards && f.hp && !f.raft && !f.mood && state.at >= f.boards) board(f, deck, f.along)
    },
  }
}
