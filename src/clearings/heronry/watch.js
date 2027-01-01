import { fx } from '../../audio.js'
import { along, atop, guards, progress, radius, rotten, rush, spot, treadAt } from './layout.js'

// Grandmother's footsteps, with a grandmother. Each heron keeps her head tucked in, stirs, looks, and
// tucks it in again. Whoever moves while she is looking is blown back down to where her stretch begins.
//
// Seconds on each difficulty: her warning, how long she looks, and how long a rotten tread holds.
export const settings = {
  easy: { stir: 0.8, watch: 1, hold: 1.1 },
  normal: { stir: 0.68, watch: 1.2, hold: 0.95 },
  hard: { stir: 0.58, watch: 1.4, hold: 0.8 },
}
// How long her head stays down each time. After a `feint` it comes up and goes straight back.
export const rhythms = [
  [{ rest: 1.1 }, { rest: 0.7 }, { rest: 1.3 }, { rest: 0.85 }],
  [{ rest: 1 }, { rest: 0.8, feint: true }, { rest: 0.6 }, { rest: 1.25 }, { rest: 0.7 }, { rest: 0.9, feint: true }],
]
// She forgives whoever is a little slow to stop, and starts before the knight is on her stretch, so that they see
// what she does before it matters.
export const grace = 0.12
const ahead = 0.44
// How long a fallen tread takes to swing back up, and how long the knight has to hold still at the top.
export const mend = 2.4
export const patience = 2

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const calm = n => '61calm' + n

export function hint({ p, hero, world }) {
  const { birds, seen } = hero.heronry, u = progress(p.x, p.s)
  const foe = world.enemies.find(f => f.hp && f.beat?.(p))
  if (foe) return foe.rest > 0 ? 'Its beak is stuck fast' : foe.wind > 0 ? 'Hold still, or get out of the way' : 'One of those sticks has an eye'
  const her = birds.find(o => o.mood !== 'calm' && u > o.from - ahead && u <= o.to)
  if (her) return {
    tucked: 'Her head is down. Go on', stir: 'Her head is coming up. Stop!', watch: 'Hold still while she looks', flap: 'She saw you move',
  }[her.mood]
  if (atop(p.x, p.s)) {
    if (seen > 0.5) return 'Somebody is standing out on the ink'
    if (p.flags['61rush'] && Math.hypot(p.x - rush.x, p.s - rush.s) < 2.6) return 'A row of herons, flying off to the north. One of them is looking back'
    return ''
  }
  if (u > rotten[0][0] - 0.2 && u < rotten[1][1]) return 'The dark boards won’t hold anyone for long'
  const passed = birds.findIndex(o => o.mood === 'calm' && Math.abs(u - o.to - 0.25) < 0.3)
  if (passed === 1) return 'One of the chicks does whatever you do'
  return passed === 0 ? 'She has decided you’re a reed' : ''
}

export function vigil({ p, hero, world }, play = fx) {
  const set = () => settings[p.difficulty] ?? settings.normal
  const birds = guards.map((o, n) => ({ ...o, n, mood: p.flags[calm(n)] ? 'calm' : 'tucked', left: rhythms[n][0].rest, age: 0, turn: 0 }))
  const treads = rotten.map(() => ({ worn: 0, gone: 0 }))
  const state = hero.heronry = { birds, treads, swept: null, seen: 0 }
  const change = (o, mood, left) => Object.assign(o, { mood, left, age: 0 })
  const rest = o => change(o, 'tucked', rhythms[o.n][o.turn].rest)

  function look(o, dt, u) {
    if (o.mood === 'calm' || state.swept) return
    if (u > o.to) {
      change(o, 'calm', 0)
      p.flags[calm(o.n)] = true
      play('cup', 330)
      return
    }
    if (u < o.from - ahead) {
      o.turn = 0
      rest(o)
      return
    }
    o.left -= dt
    o.age += dt
    if (o.mood === 'watch' && u > o.from && !hero.still && o.age > grace) {
      change(o, 'flap', 0)
      play('gust')
      const way = (u - o.from) * radius((u + o.from) / 2)
      state.swept = { o, u, off: along(p.x, p.s).off, t: -0.28, time: 0.4 + way / 17, high: 0.5 + way * 0.05 }
      hero.carried = true
      return
    }
    if (o.left > 0) return
    if (o.mood === 'tucked') {
      change(o, 'stir', set().stir)
      play('frog', 236)
    } else if (o.mood === 'stir' && !rhythms[o.n][o.turn].feint) {
      change(o, 'watch', set().watch)
      play('cup', 494)
    } else {
      o.turn = (o.turn + 1) % rhythms[o.n].length
      rest(o)
    }
  }

  // Back along the curve of the stair and over the rails, a little way off the boards.
  function sweep(dt) {
    const w = state.swept
    if (!w) return
    w.t += dt
    const k = clamp(w.t / w.time), ease = k * (2 - k)
    Object.assign(p, spot(w.u + (w.o.from + 0.03 - w.u) * ease, w.off * (1 - ease)))
    hero.height = w.high * 4 * k * (1 - k)
    if (k < 1) return
    hero.height = 0
    hero.carried = false
    state.swept = null
    w.o.turn = 0
    rest(w.o)
    world.spark(p.x, p.s, 0.4, 8)
    play('thud', 0.7)
  }

  const under = (x, s) => atop(x, s) ? -1 : treadAt(progress(x, s))
  function wear(dt) {
    const k = hero.carried ? -1 : under(p.x, p.s)
    treads.forEach((o, n) => {
      if (o.gone) {
        o.gone = Math.max(0, o.gone - dt)
        return
      }
      if (n === k && !o.worn) play('clack')
      o.worn = n === k ? o.worn + dt : Math.max(0, o.worn - dt * 1.5)
      if (o.worn < set().hold) return
      o.worn = 0
      o.gone = mend
      play('crash')
    })
  }

  const tell = () => { hero.hint = hint({ p, hero, world }) }
  tell()
  return {
    // Somebody who arrives on a rotten tread would fall back onto it forever, so they go to the boards below it.
    footing() {
      const k = under(p.x, p.s)
      return k < 0 ? undefined : spot(rotten[k][0] - 0.6 / radius(rotten[k][0]))
    },
    // What is missing from under somebody. Asked for more room than that, no rotten tread counts as ground.
    unsupported(x, s, margin = 0) {
      if (margin) return !atop(x, s) && treadAt(progress(x, s), margin > 1 ? 0.45 : margin) >= 0
      const k = under(x, s)
      return k >= 0 && treads[k].gone > 0
    },
    advance(dt) {
      const u = progress(p.x, p.s)
      for (const o of birds) look(o, dt, u)
      sweep(dt)
      wear(dt)
      state.seen = atop(p.x, p.s) && hero.still > patience ? Math.min(1, state.seen + dt * 0.8) : Math.max(0, state.seen - dt * 4)
      tell()
    },
  }
}
