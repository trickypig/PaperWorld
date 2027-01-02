import { fx } from '../../audio.js'
import { bites, leaper } from '../../side/leapers.js'
import { foes, home, lanes, legs, rush, stoneAt, stones, stops, stoneSize, snail as burrow } from './layout.js'

// Mr. Dace's evening round. He walks it at his own pace and waits for whoever is with him. He knows when every
// pike is due, and has never trodden on a dark stone, so the safest way over is behind him.
//
// The saved steps of the round, in order. Each one is a flag of its own.
export const steps = ['round', 'ask', 'sign', 'moved', 'snail', 'knock', 'call', 'rush', 'home', 'read', 'paid'].map(key => '60' + key)
export const stage = flags => { const n = steps.findIndex(key => !flags[key]); return n < 0 ? steps.length : n }
// At each stage he's either walking a leg of the round or standing at one of its stops.
const plan = [{ stop: 3 }, { leg: 0 }, { stop: 0 }, { leg: 1 }, { stop: 1 }, { leg: 2 }, { stop: 2 }, { stop: 2 }, { leg: 3 }, { stop: 3 }, { stop: 3 }, { stop: 3 }]
const arrived = ['ask', 'moved', 'knock', 'home'].map(key => '60' + key)

// A little over half the knight's own speed. He waits once they are `patience` metres behind him.
export const pace = 3.3
export const patience = 5
// Seconds he looks at the sheet for, and how long his three knocks and the wait after them take.
const looks = 5.5, knocks = 1.5, waits = 2.2
// Seconds from one leap to the next on each difficulty, and how long a dark stone holds.
export const settings = {
  easy: { every: 3.9, hold: 1.1 },
  normal: { every: 3.4, hold: 0.9 },
  hard: { every: 2.9, hold: 0.75 },
}
// How long a stone takes to right itself.
export const mend = 2.4

const gap = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)
const routes = legs.map(points => {
  const marks = [0]
  for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  const spot = far => {
    const i = Math.max(1, marks.findIndex((m, n) => n && m >= far)), k = Math.min(1, (far - marks[i - 1]) / (marks[i] - marks[i - 1]))
    const [a, b] = points[i - 1], [c, d] = points[i]
    return { x: a + (c - a) * k, s: b + (d - b) * k, angle: Math.atan2(c - a, b - d) }
  }
  // How far along somebody at p is, by the closest point of it.
  const reached = p => {
    let best = Infinity, far = 0
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1], [c, d] = points[i], long = marks[i] - marks[i - 1]
      const k = Math.max(0, Math.min(1, ((p.x - a) * (c - a) + (p.s - b) * (d - b)) / long ** 2)), off = Math.hypot(a + (c - a) * k - p.x, b + (d - b) * k - p.s)
      if (off < best) [best, far] = [off, marks[i - 1] + k * long]
    }
    return far
  }
  // Where it crosses in front of a pike.
  const crossings = lanes.flatMap((lane, n) => points.slice(1).flatMap(([c, d], i) => {
    const [a, b] = points[i], k = (lane.x - a) / (c - a), s = b + (d - b) * k
    return k > 0 && k < 1 && (s - lane.from) * (s - lane.to) < 0 ? [{ n, far: marks[i] + k * (marks[i + 1] - marks[i]) }] : []
  }))
  return { long: marks.at(-1), spot, reached, crossings }
})

const dark = stones.flatMap((o, n) => o.dark ? [n] : [])
// Under the surface between leaps. They start at different times, so the ford is never all shut at once.
const shoal = every => lanes.map(({ from, to }, n) => leaper({ from: [from, -0.9], to: [to, -0.9], rise: 2.5, time: 0.95, every, offset: n * 1.3 }))

export function hint({ p, hero, world }) {
  const { dace, pikes, time, still } = hero.ford, at = stage(p.flags), by = gap(p, dace)
  const bird = world.enemies.find(f => f.hp && f.beat?.(p))
  if (bird) {
    if (bird.rest > 0) return 'Its beak is stuck fast'
    if (at === 2) return bird.wind > 0 ? 'Here it comes. Get out of the way!' : 'Walk about in front of him until he strikes'
    return bird.wind > 0 ? 'Hold still, or get out of the way' : 'The third reed from the left has an eye'
  }
  if (stones[stoneAt(p.x, p.s)]?.dark) return 'The dark stones won’t hold anyone for long'
  if (dace.mood === 'watch' && by < 6) return 'He’s letting the pike go first. He knows its times'
  const pike = pikes.find((o, n) => (o.out || o.bubbles(time) !== null) && Math.hypot(lanes[n].x - p.x, (lanes[n].from + lanes[n].to) / 2 - p.s) < 2.6)
  if (pike) return pike.out ? 'Let it go over' : 'Bubbles. Let it go over'
  if (dace.mood === 'wait') return 'Mr. Dace is waiting for you'
  if (dace.mood === 'knock') return 'He knocks three times, and waits as long as the regulations say'
  if (at === 2) return 'The third reed from the left. He’s pretending not to be in'
  if (at === 4 && gap(p, burrow) > 2.6) return 'The trail goes off over the dark stones. Keep moving'
  if (dace.mood === 'walk') return by < 7 ? 'Step where he steps' : ''
  if (p.flags['60rush'] && gap(p, rush) < 4.2) return still > 0.5 ? 'There’s one shadow too many on the bank' : 'The postman, knocking at the edge of the water. Somebody is in'
  return at === 0 && p.x > 14.5 ? 'From this side the stones look like lines of writing' : ''
}

export function round({ p, hero, world, found = () => {} }, play = fx) {
  const set = () => settings[p.difficulty] ?? settings.normal
  const pikes = shoal(set().every), tips = dark.map(n => ({ n, worn: 0, gone: 0 }))
  const dace = { ...home, angle: 0, mood: 'stand', far: 0, walked: 0, age: 0, stage: -1 }
  const state = hero.ford = { dace, pikes, tips, time: 0, still: 0, read: false }
  // In the game he is an item like anybody else the knight can talk to, and it goes along with him.
  const item = world.items?.find(o => o.type === 'dace')
  const turn = (to, dt) => { dace.angle += Math.atan2(Math.sin(to - dace.angle), Math.cos(to - dace.angle)) * (1 - Math.exp(-dt * 9)) }
  const toward = ([x, s]) => Math.atan2(x - dace.x, dace.s - s)

  function post(at) {
    const first = dace.stage < 0, { leg, stop } = plan[at]
    Object.assign(dace, { stage: at, age: 0, far: 0, knocked: 0 })
    dace.mood = 'stand'
    if (leg !== undefined && first) Object.assign(dace, routes[leg].spot(0))
    if (stop !== undefined) {
      Object.assign(dace, { x: stops[stop].x, s: stops[stop].s })
      if (first) dace.angle = toward(stops[stop].facing)
    }
  }
  // Whether that pike is out of the water at any time in the next `soon` seconds.
  const due = (n, soon) => { for (let t = 0; t <= soon; t += 0.05) if (pikes[n].path(state.time + t)) return true; return false }

  function walk(dt, leg) {
    const way = routes[leg]
    if (dace.far >= way.long) return arrive(dt, leg)
    // Give him a moment to put things back in his bag, or to look at what came up on the sheet.
    if (dace.age < (leg === 3 ? looks : 0.7)) {
      dace.mood = leg === 3 ? 'look' : 'stand'
      if (leg === 3) turn(Math.PI - 0.75, dt)
      return
    }
    if (way.crossings.some(({ n, far }) => far - dace.far > 0.55 && far - dace.far < 0.95 && due(n, (far - dace.far + 0.65) / pace + 0.15))) {
      dace.mood = 'watch'
      return
    }
    // The last leg is his own business. Nobody has to follow him home.
    if (leg < 3 && dace.far - way.reached(p) > patience) {
      dace.mood = 'wait'
      turn(toward([p.x, p.s]), dt)
      return
    }
    dace.mood = 'walk'
    dace.far = Math.min(way.long, dace.far + pace * dt)
    dace.walked += pace * dt
    const { x, s, angle } = way.spot(dace.far)
    Object.assign(dace, { x, s })
    turn(angle, dt)
  }
  function arrive(dt, leg) {
    turn(toward(stops[leg].facing), dt)
    if (leg === 2) {
      // Nobody knocks at an empty house with nobody watching.
      if (!dace.knocked && gap(p, dace) > 5) {
        dace.mood = 'wait'
        return
      }
      const was = dace.knocked
      dace.knocked += dt
      dace.mood = 'knock'
      for (const beat of [0.3, 0.75, 1.2]) if (was < beat && dace.knocked >= beat) play('clack')
      if (dace.knocked < knocks + waits) return
    }
    p.flags[arrived[leg]] = true
  }

  // He only signs for what moves. If there's nobody there to sign, it goes to a neighbour.
  function signature() {
    const him = world.enemies.find(f => f.type === foes[0][0]), gone = !him?.hp
    if (gone ? dace.age < 1.6 : !(him.rest > 0)) return
    p.flags['60sign'] = true
    if (!gone) {
      settled()
      state.read = true
    }
    found(0, gone ? 'Not in  ·  Left with a neighbor' : 'Signed for  ·  A neat hole, right through the receipt')
  }

  const under = () => hero.height ? -1 : stoneAt(p.x, p.s)
  function wear(dt) {
    const at = under()
    for (const o of tips) {
      if (o.gone) {
        o.gone = Math.max(0, o.gone - dt)
        continue
      }
      if (o.n === at && !o.worn) play('clack')
      o.worn = o.n === at ? o.worn + dt : Math.max(0, o.worn - dt * 1.5)
      if (o.worn < set().hold) continue
      o.worn = 0
      o.gone = mend
      play('splash', 0.6)
    }
  }

  // Bubbles, and the splash at either end of a leap, louder the nearer they are.
  function listen() {
    for (const [n, o] of pikes.entries()) {
      const up = o.bubbles(state.time), air = o.path(state.time), now = up !== null ? 'bubble' : air && o.sent !== o.turn(state.time) ? 'air' : ''
      const loud = 1 - Math.hypot(lanes[n].x - p.x, (up ?? air?.[0] ?? lanes[n].to) - p.s) / 9
      if (now !== o.heard && loud > 0.05) play(now === 'bubble' ? 'bubble' : 'splash', loud * 0.7)
      o.heard = now
    }
  }

  // Once it has signed for something, it lets the post go by.
  const settled = () => { for (const f of world.enemies) if (f.type === foes[0][0]) f.beat = () => false }
  if (p.flags['60sign']) settled()

  const tell = () => {
    if (item) Object.assign(item, { x: dace.x, s: dace.s, dace })
    hero.hint = hint({ p, hero, world })
  }
  post(stage(p.flags))
  tell()
  return {
    // Somebody who arrives on a dark stone would go in again every time, so they go to the nearest sound one.
    footing() {
      if (!stones[stoneAt(p.x, p.s)]?.dark) return undefined
      const { x, s } = stones.filter(o => !o.dark).sort((a, b) => gap(a, p) - gap(b, p))[0]
      return { x, s }
    },
    unsupported(x, s, margin = 0) {
      if (margin) return dark.some(n => gap(stones[n], { x, s }) < stoneSize + Math.min(0.35, margin))
      const n = stoneAt(x, s)
      return n >= 0 && tips.some(o => o.n === n && o.gone > 0)
    },
    advance(dt) {
      state.time += dt
      dace.age += dt
      const at = stage(p.flags)
      if (at !== dace.stage) post(at)
      const { leg, stop } = plan[at]
      if (leg !== undefined) walk(dt, leg)
      else {
        // Anybody he's waiting on gets looked at.
        const near = gap(p, dace) < 4.5 && at !== 2
        turn(toward(near ? [p.x, p.s] : stops[stop].facing), dt)
        if (at === 2) signature()
      }
      wear(dt)
      listen()
      state.still = p.flags['60rush'] && gap(p, rush) < 4.2 && hero.still > 1.4 ? Math.min(1, state.still + dt * 0.7) : Math.max(0, state.still - dt * 4)
      tell()
    },
    settle(dt, { damage }) {
      for (const [n, o] of pikes.entries()) {
        const at = o.sent === o.turn(state.time) ? null : o.path(state.time)
        o.out = at && { x: lanes[n].x, s: at[0], y: at[1] }
        if (!at || at[1] < -0.3) continue
        if (Math.abs(p.x - lanes[n].x) < 0.55 && bites({ x: at[0], y: at[1] }, { x: p.s, y: 0 })) damage(1)
      }
    },
    // A sword that finds nothing else can still catch a pike in the air.
    struck() {
      const o = pikes.find(o => o.out && o.out.y > -0.3 && gap(o.out, p) < 2.45)
      if (!o) return false
      o.sent = o.turn(state.time)
      o.swatted = state.time
      hero.angle = Math.atan2(o.out.x - p.x, p.s - o.out.s)
      world.spark(o.out.x, o.out.s, 1, 9)
      play('hit')
      return true
    },
  }
}
