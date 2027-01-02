import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { aboard, returns } from '../src/behaviors/blot.js'
import { exits, mapLinks, walkable } from '../src/clearings/layout.js'
import { longPunt as area } from '../src/clearings/longPunt/area.js'
import {
  abreast, bars, calm, edge, floor, foes as list, half, kettle, mid, points as spots, punts, reaches, stages, watching, wide, withy,
} from '../src/clearings/longPunt/layout.js'
import { notice, withySays } from '../src/clearings/longPunt/people.js'
import { clears, pose, settings, warning } from '../src/clearings/longPunt/ride.js'
import { clearingScenery } from '../src/clearings/scenery.js'
import { blot } from '../src/looks/blot.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { arrive, crossPath, defeat, foes, gone, initial, progress, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'
import { press, rider, setOut } from './puntRider.js'

const here = 62, dt = 1 / 60, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))

// The knight on a punt. `at` is how far down the ride has got, and `u`, `v` where they are on the deck. Without
// `blots`, nothing climbs aboard.
function visit({ at, u = 0, v = 0, name = 'easy', flags = {}, blots = true, n } = {}) {
  setDifficulty(name)
  const p = initial()
  arrive(p, here, 0, 'inkChannel')
  Object.assign(p, { difficulty: name, flags: { ...flags } })
  if (at > 140) Object.assign(p, { x: 0, s: 142.5 })
  const w = setOut(p, { blots }), { battle, hero, ride, world: { enemies } } = w
  const tick = (dx = 0, ds = 0, swing = false) => battle.tick(dt, dx, ds, swing)
  Object.assign(w, { tick, deck: () => ride.decks[ride.on], place: () => hero.raft.place(p.x, p.s) })
  w.until = (ready, act = () => tick(), limit = 40) => {
    for (let i = 0; i < limit / dt; i++) {
      if (ready()) return i * dt
      act(i * dt)
    }
    assert.fail(`waited too long at ${ride.at.toFixed(1)}, part ${ride.part}: ${hero.hint}`)
  }
  w.toward = (x, s, slack = 0.1) => { const d = Math.hypot(x - p.x, s - p.s); return d < slack ? tick() : tick((x - p.x) / Math.max(d, 0.25), (s - p.s) / Math.max(d, 0.25)) }
  w.stand = (u, v) => { const o = hero.raft.spot(u, v); return w.toward(o.x, o.s) }
  w.walk = (x, s) => w.until(() => Math.hypot(x - p.x, s - p.s) < 0.15, () => w.toward(x, s, 0.05))
  // Jump to somewhere further down, with everything behind it already over.
  if (at !== undefined) {
    const from = at > 140 ? 1 : 0
    w.walk(0, punts[from].from)
    assert.ok(ride.castOff())
    ride.at = at
    for (const o of ride.bars) o.done = o.s < at
    for (const f of enemies) if (f.boards < at) f.mood = 'lost'
    const on = n ?? from, deck = Object.assign(ride.decks[on], pose(on, ride.part, at))
    Object.assign(p, deck.spot(u, v))
    ride.on = on
    hero.raft = deck
    tick()
    tick()
  }
  return w
}
const hearts = w => w.p.hp
// Jump, and do something until just after the landing.
function hop(w, act) {
  w.battle.jump()
  act()
  w.until(() => !w.hero.height, act)
  w.tick()
}

test('the Long Punt lies south of the Heronry, and its boards go on to the Blotting Beds', () => {
  const p = initial()
  arrive(p, 61, 0, 'nestPath')
  p.hp = 2
  const out = exits(61).find(o => o.path === 'inkChannel')
  assert.ok(out && !out.barred)
  crossPath(p, out)
  assert.deepEqual([p.zone, p.entrance, p.hp], [here, 'inkChannel', 2])
  assert.ok(walkable(here, p.x, p.s))
  crossPath(p, exits(here).find(o => o.path === 'inkChannel'))
  assert.deepEqual([p.zone, p.entrance], [61, 'inkChannel'])
  assert.ok(walkable(61, p.x, p.s))
  assert.ok(mapLinks(p).some(([key]) => key === 'inkChannel'))
  const on = exits(here).find(o => o.path === 'blottingBank')
  assert.ok(on && !zones[63].planned)
  // Somewhere to stand on the way back in, and clear of Withy.
  arrive(p, here, 0, 'blottingBank')
  assert.ok(floor(p.x, p.s) && walkable(here, p.x, p.s))
})

test('there is somewhere to stand beside everything that can be used', () => {
  for (const [type, x, s] of spots) {
    if (type === 'coin' || type === 'mooring') continue
    const ok = [0, 0.5, 1, 1.5].some(d => Array.from({ length: 16 }, (_, j) => j * Math.PI / 8).some(a => floor(x + d * Math.sin(a), s + d * Math.cos(a))))
    assert.ok(ok, type)
  }
  // Every coin is over a punt when it goes by.
  for (const [type, x, s] of spots) if (type === 'coin') {
    const under = punts.some((_, n) => { const o = pose(n, s < 130 ? 1 : 3, s); return o.here && !o.gone && Math.abs(x - o.x) < half + 0.4 })
    assert.ok(under, `a coin at ${x.toFixed(1)}, ${s}`)
  }
})

test('the channel is wide enough for every punt, and narrows all the way', () => {
  for (let at = punts[0].from; at < 130; at += 0.5) assert.ok(wide(at) > half + 3)
  for (let at = punts[1].from; at < punts[2].to; at += 0.5) for (let n = 1; n < 4; n++) {
    const o = pose(n, 3, at)
    if (o.here && !o.gone) assert.ok(Math.abs(o.x - mid(o.s)) + half < wide(o.s) - 0.4, `punt ${n} at ${at}`)
  }
  for (let s = 0; s < 330; s += 5) assert.ok(wide(s + 5) <= wide(s) + 1e-9)
  // Clear water on the left for the whole of it, and never on the right by the end.
  for (let s = 0; s < 340; s++) assert.ok(edge(s) > -half)
  assert.ok(edge(10) > half * 3 && edge(300) < half)
})

test('a punt that leaks always has another beside it in good time, on every difficulty', () => {
  for (const name of names) {
    const { speed } = settings[name]
    punts.forEach((o, n) => {
      if (!o.leak) return
      const mates = at => punts.map((_, k) => k).filter(k => k !== n && (q => q.here && !q.gone && q.level && !q.leak)(pose(k, 3, at)))
      // Seconds with a sound punt alongside before this one goes.
      let since = o.under
      while (pose(n, 3, since).here && mates(since).length && pose(n, 3, since).level) since -= 0.1
      assert.ok((o.under - since) / speed > 5, `punt ${n} on ${name}`)
      for (let at = since + 0.1; at < o.under; at += 0.5) {
        const q = pose(mates(at)[0], 3, at), me = pose(n, 3, at)
        assert.ok(Math.abs(q.s - me.s) < 0.01)
      }
      // They're still as far apart as they ever are when the time comes, which is one jump.
      const q = pose(mates(o.under - 0.1)[0], 3, o.under - 0.1), me = pose(n, 3, o.under - 0.1)
      assert.ok(Math.abs(Math.abs(q.x - me.x) - abreast * 2) < 0.05)
    })
  }
})

test('a knight who stays on sound boards is never put overboard, whatever else they do', () => {
  let seed = 7
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (const name of names) for (const start of [punts[0].from, punts[1].from]) {
    const w = visit({ at: start, name })
    let dx = 0, ds = 0
    for (let i = 0; i < 60 * 80 && w.ride.part % 2; i++) {
      w.p.hp = 5
      if (i % 20 === 0) { const a = r() * 7; dx = Math.sin(a); ds = Math.cos(a) }
      if (r() < 0.02) w.battle.dodge(dx, ds)
      // There's only ever one punt to be on when nobody jumps across.
      const two = w.ride.decks.filter(o => o.here && !o.gone && o.level).length > 1
      if (r() < 0.02 && !two) w.battle.jump()
      const deck = w.deck(), sinking = deck?.leak > 0.97
      w.tick(dx, ds, r() < 0.05)
      if (w.hero.fall) assert.ok(sinking, `overboard at ${w.ride.at.toFixed(1)} on ${name}`)
      else if (w.ride.part % 2) assert.ok(w.ride.decks.some(o => o.here && !o.gone && o.holds(w.p.x, w.p.s, 0.15)) || w.hero.height)
    }
    assert.ok(w.ride.part === (start < 100 ? 2 : 4), 'every ride ends somewhere')
  }
})

test('jumping across lands on the other punt, and jumping off the edge of one goes nowhere', () => {
  for (const name of names) for (const v of [-3, 0, 3]) {
    const w = visit({ at: 199, name, blots: false, u: 1, v, n: 1 })
    assert.ok(w.ride.decks[2].level && !w.ride.decks[2].gone)
    hop(w, () => w.tick(-1, 0))
    assert.ok(!w.hero.fall && w.ride.on === 2, `${name} from ${v}`)
    assert.equal(hearts(w), 5)
    // And off the far side of that, where there's only water.
    w.until(() => w.place().u < 0.2 - half + 0.34, () => w.tick(-1, 0))
    hop(w, () => w.tick(-1, 0))
    assert.ok(!w.hero.fall && w.ride.on === 2)
  }
})

test('a jump straight up at the edge that comes down between two punts costs one heart and no more', () => {
  const w = visit({ at: 199, blots: false, u: -1.1, n: 1 })
  // Steer for the gap and stop over it.
  hop(w, () => { const gap = w.ride.decks[1].x - abreast; w.tick(Math.abs(w.p.x - gap) > 0.12 ? Math.sign(gap - w.p.x) * 0.6 : 0, 0) })
  assert.ok(w.hero.fall)
  w.until(() => !w.hero.fall)
  assert.equal(hearts(w), 4)
  assert.equal(w.ride.on, 2, 'back on the one that is not leaking')
})

test('nobody is hurt by the first of each, and everybody is told', () => {
  for (const s of [25, 39]) {
    const w = visit({ at: s - 11, blots: false })
    w.until(() => w.hero.hint.length)
    assert.match(w.hero.hint, s === 25 ? /Roll under/ : /Jump it/)
    w.until(() => w.ride.bars.find(o => o.s === s).done)
    assert.equal(hearts(w), 5)
    assert.ok(w.ride.bars.find(o => o.s === s).hit)
  }
})

test('every branch and trunk can be cleared from anywhere on deck, with time to spare', () => {
  for (const name of names) for (const o of bars) {
    if (o.kind === 'briar') continue
    const n = o.s < 130 ? 0 : 1, { speed } = settings[name]
    for (const [u, v] of [[0, 0], [-1, 3], [1, 3], [-1, -3], [1, -3]]) {
      // Each run acts a little later than the one before. Counts the ones that come through unhurt.
      let good = 0
      for (let wait = 0; wait < 2.6; wait += 0.1) {
        const w = visit({ at: o.s - 9.5 - v, name, blots: false, u, v, n })
        for (const q of w.ride.bars) if (q.s !== o.s) q.done = true
        w.tick()
        if (!reaches(o, w.p.x)) { good = 99; break }
        w.p.hp = 5
        let told = -1
        for (let t = 0; t < 5 && !w.ride.bars.find(q => q.s === o.s).done; t += dt) {
          if (told < 0 && /Roll|Jump/.test(w.hero.hint)) told = t
          if (told >= 0 && Math.abs(t - told - wait) < dt / 2) o.kind === 'bough' ? w.battle.dodge(0, 1) : w.battle.jump()
          w.tick()
        }
        assert.ok(told >= 0, `nothing said about ${o.s} on ${name}`)
        if (!w.ride.bars.find(q => q.s === o.s).hit) good++
      }
      assert.ok(good * 0.1 >= 0.3, `${o.kind} at ${o.s} on ${name} from ${u}, ${v}: ${(good * 0.1).toFixed(1)} s at ${speed}`)
    }
  }
  assert.ok(warning > 1.5 && clears < 0.6)
})

test('a briar takes a heart from anybody it reaches, whatever they try, and the other punt is clear of it', () => {
  for (const o of bars.filter(o => o.kind === 'briar')) {
    const clear = [2, 3].find(n => !reaches(o, pose(n, 3, o.s).x)), caught = 5 - clear
    for (const move of ['stand', 'dodge', 'jump']) {
      const w = visit({ at: o.s - 6, blots: false, n: caught })
      w.until(() => w.ride.bars.find(q => q.s === o.s).done, () => { if (o.s - w.p.s < 1.2 && !w.ride.bars.find(q => q.s === o.s).hit && move !== 'stand') w.battle[move](0, 1); w.tick() })
      assert.equal(hearts(w), 4, move)
    }
    for (const u of [-1.16, 1.16]) {
      const w = visit({ at: o.s - 6, blots: false, n: clear, u })
      w.until(() => w.ride.bars.find(q => q.s === o.s).done)
      assert.equal(hearts(w), 5)
    }
  }
})

test('nothing crosses the water or climbs aboard on the last stretch', () => {
  const quiet = watching.at(-1)[0] - 25
  assert.ok(calm <= quiet + 1)
  assert.ok(bars.every(o => o.s < quiet))
  assert.ok(list.every(([, , , o]) => !(o.boards > 262)))
  assert.ok(punts.every(o => !o.under || o.under < quiet))
  const w = visit({ at: 300, n: 2 }), f = w.world.enemies[0]
  // Not even one that was knocked back in just before.
  Object.assign(f, { raft: w.ride.decks[2], mood: 'under', age: 0, dips: 1, u: 2, v: 0 })
  w.until(() => w.ride.part === 4, () => { w.tick(); assert.ok(!aboard(f)) })
  assert.equal(hearts(w), 5)
})

// Put the first Blot on deck, awake, at a spot of our choosing, with the knight at another.
function duel(name, [bu, bv], [u, v]) {
  const w = visit({ at: 60, name, u, v, blots: true })
  for (const o of w.ride.bars) o.done = true
  const f = w.world.enemies.find(o => o.pair === 1)
  w.world.enemies.forEach(o => { if (o !== f && o.half !== 1) o.mood = 'lost' })
  Object.assign(f, { raft: w.ride.decks[0], u: bu, v: bv, mood: 'prowl', age: 0, cd: 9 })
  w.tick()
  return { ...w, f }
}

test('a Blot knocked off the left is gone for good, and off the right it climbs back up', () => {
  for (const name of names) {
    const a = duel(name, [-0.5, 0], [0.9, 0])
    a.tick(0, 0, true)
    assert.equal(a.f.mood, 'slide')
    a.until(() => !a.f.hp)
    assert.deepEqual([a.won, a.ride.decks[0].stains.length], [[a.f.id], 0])

    const b = duel(name, [0.5, 0], [-0.9, 0])
    b.tick(0, 0, true)
    b.until(() => b.f.mood === 'under')
    assert.ok(b.f.hp === b.f.max && !aboard(b.f))
    b.until(() => aboard(b.f))
    b.tick()
    assert.match(b.hero.hint, /climbing up/)
    b.battle.attack()
    assert.equal(b.f.mood, 'climb', 'nobody can push it back while it climbs')
    // It gives up in the end, and that's no victory.
    for (let n = 0; n < returns; n++) {
      b.until(() => b.f.mood === 'prowl')
      Object.assign(b.f, { u: 0.5, v: b.place().v, cd: 9 })
      b.tick()
      b.until(() => b.f.mood === 'under' || !b.f.raft, () => { b.p.hp = 5; b.tick(0, 0, true) })
    }
    b.until(() => !b.f.raft)
    assert.ok(b.f.hp && !b.won.length)
  }
})

test('a Blot that stays on the deck splits once, leaves a stain, and each half falls to one hit', () => {
  const w = duel('hard', [0, -1], [0, 0.6]), { f, ride } = w
  w.tick(0, 0, true)
  w.until(() => f.small)
  const halves = w.world.enemies.filter(o => o.small)
  assert.equal(halves.length, 2)
  assert.ok(halves.every(o => o.hp === 1 && o.raft === ride.decks[0]))
  assert.equal(ride.decks[0].stains.length, 1)
  w.until(() => halves.every(o => !o.hp), () => {
    w.p.hp = 5
    const o = halves.filter(o => o.hp).sort((a, b) => Math.hypot(a.x - w.p.x, a.s - w.p.s) - Math.hypot(b.x - w.p.x, b.s - w.p.s))[0]
    w.toward(o.x, o.s)
    if (Math.hypot(o.x - w.p.x, o.s - w.p.s) < 2) w.tick(0, 0, true)
  })
})

test('no sword in the game can put a whole Blot down', () => {
  for (const name of names) {
    setDifficulty(name)
    assert.ok(enemyHealth('blot', 1) > 8, name)
  }
})

test('a Blot gives fair warning, and a few steps or a jump is enough', () => {
  for (const name of names) for (const [u, v] of [[1, 0], [0, 1], [0, -1]]) {
    const w = duel(name, [0, 0], [u * 1.1, v * 2])
    w.f.cd = 0
    w.until(() => w.f.wind > 0)
    w.tick()
    assert.match(w.hero.hint, /circle/)
    const from = { ...w.f.aim }
    // A quarter of a second to notice, and then toward whichever end is further off.
    w.until(() => w.f.mood !== 'wind' && w.f.mood !== 'leap', t => t > 0.25 ? w.stand(-1.1 * Math.sign(from.u || 1), from.v > 0.5 ? -3 : 3) : w.tick(), 5)
    assert.equal(hearts(w), 5, `${name} from ${from.u}, ${from.v}`)
    // Somebody who doesn't move is hit.
    const z = duel(name, [0, 0], [u * 1.1, v * 2])
    z.f.cd = 0
    z.until(() => z.f.mood === 'leap')
    z.until(() => z.f.mood !== 'leap')
    assert.equal(hearts(z), 4)
  }
})

test('a Blot can be led off the left side by somebody who never draws a sword', () => {
  const w = duel('normal', [0.4, 0], [-1.1, 0])
  w.f.cd = 0
  w.until(() => w.f.wind > 0)
  w.until(() => !w.f.hp, t => t > 0.2 ? w.tick(0, 1) : w.tick(), 6)
  assert.deepEqual([w.won.length, w.ride.decks[0].stains.length, hearts(w)], [1, 0, 5])
})

test('trunks and boughs take Blots with them', () => {
  const w = visit({ at: 82, v: -3, blots: true })
  const f = w.world.enemies.find(o => o.pair === 1)
  Object.assign(f, { raft: w.ride.decks[0], u: 0.8, v: 2, mood: 'prowl', age: 0, cd: 9 })
  w.until(() => !f.hp, () => { if (w.ride.bars.some(o => !o.done && o.s > w.p.s && o.s - w.p.s < 1)) w.battle.jump(); w.tick() }, 8)
  assert.equal(w.ride.decks[0].stains.length, 0)
})

test('somebody who only does what they are told gets all the way down, on every difficulty', () => {
  const left = {}
  for (const name of names) {
    const w = visit({ name }), decide = rider(w), rode = []
    const act = () => {
      const { x, s } = w.p, { on, part } = w.ride, decks = w.ride.decks.map(o => o.here && o.level && o.s)
      press(w, decide(dt), dt)
      assert.ok(Math.hypot(w.p.x - x, w.p.s - s) < 0.6 || w.hero.safe > 1, `moved ${Math.hypot(w.p.x - x, w.p.s - s).toFixed(1)} m at once at ${w.ride.at}`)
      w.ride.decks.forEach((o, n) => assert.ok(!decks[n] || !o.here || Math.abs(o.s - decks[n]) < 0.2, `punt ${n} jumped at ${w.ride.at}`))
      if (on !== rode.at(-1) && on >= 0 && part % 2) rode.push(on)
    }
    // Nobody is brought back. The kettle is the only rest.
    w.until(() => w.ride.part === 2, () => { act(); assert.ok(w.p.hp > 0, `down at ${w.ride.at.toFixed(1)} on ${name}`) }, 90)
    const first = w.p.hp
    w.p.hp = 5
    w.until(() => w.ride.part === 4, () => { act(); assert.ok(w.p.hp > 0, `down at ${w.ride.at.toFixed(1)} on ${name}`) }, 110)
    left[name] = [first, w.p.hp]
    // Off the one that leaks, around three briars, and off the other one that leaks.
    assert.deepEqual(rode, [0, 1, 2, 3, 2, 3, 2], name)
    assert.ok(w.p.flags['62down'])
  }
  assert.ok(left.easy[0] >= 3 && left.easy[1] >= 3, JSON.stringify(left))
})

test('somebody who does nothing at all is carried to one end or the other, and never stuck', () => {
  for (const at of [punts[0].from, punts[1].from, 200, 262]) {
    const w = visit({ at, blots: false, n: at === 262 ? 3 : undefined })
    w.until(() => w.ride.part === (at < 100 ? 2 : 4), () => { w.p.hp = 5; w.tick() }, 120)
    assert.ok(w.ride.decks.some(o => !o.gone && o.holds(w.p.x, w.p.s, 0.2)))
  }
})

test('halfway is a checkpoint, and a save made on the water starts again from a landing', () => {
  const w = visit({ at: 126, blots: false })
  w.until(() => w.ride.part === 2)
  assert.ok(w.p.check > 130 && w.p.entrance === null)
  assert.match(w.told.join(), /Checkpoint/)
  // Down, and up again at the kettle.
  const q = { ...w.p, paths: {}, flags: {} }
  arrive(q, here, w.p.check, null)
  assert.ok(floor(q.x, q.s) && Math.hypot(q.x - kettle.x, q.s - kettle.s) < 3.5)
  for (const [s, back] of [[60, 'inkChannel'], [200, null]]) {
    const save = { ...initial(), zone: here, x: 0.4, s, check: back ? 2 : w.p.check, entrance: back }
    const p = restore(JSON.parse(JSON.stringify(save)))
    assert.equal(p.zone, here)
    assert.ok(floor(p.x, p.s), `${p.x}, ${p.s}`)
    assert.ok(back ? p.s < 7 : Math.abs(p.s - 137.4) < 4)
  }
})

test('the ride starts where the knight is, and only from a punt', () => {
  const w = visit()
  assert.equal(w.ride.part, 0)
  assert.ok(!w.ride.castOff(), 'not from the boards')
  w.walk(0, punts[0].from)
  assert.match(w.hero.hint, /Cast off/)
  assert.ok(w.ride.castOff() && !w.ride.castOff())
  w.until(() => w.ride.part === 2, () => { w.p.hp = 5; w.tick() }, 60)
  // Ashore from either corner, around the kettle, and out to the next one.
  for (const u of [-1.1, 1.1]) {
    Object.assign(w.p, w.ride.decks[0].spot(u, 2))
    w.until(() => w.p.s > 135, () => w.tick(0, 1), 3)
    assert.ok(!/Cast off/.test(w.hero.hint))
  }
  w.walk(0, 137)
  w.walk(0, punts[1].from)
  assert.ok(w.ride.castOff())
  const q = visit()
  Object.assign(q.p, { x: 0, s: 346 })
  const again = startBattle(q.p, q.world, () => {}, () => {})
  assert.equal(again.hero.punt.part, 4)
  again.tick(dt, 0, 0)
  assert.ok(!again.hero.fall)
})

test('he stays for somebody who holds still, and goes if they stir', () => {
  const at = watching.at(-1)[0] - 30
  const a = visit({ at, n: 2, blots: false })
  a.until(() => a.ride.part === 4)
  assert.ok(a.p.flags['62seen'])
  const b = visit({ at, n: 2, blots: false })
  let i = 0
  b.until(() => b.ride.part === 4, () => b.tick(0, Math.sin(i++ / 9)))
  assert.ok(!b.p.flags['62seen'] && b.ride.young.fled | 1)
})

test('only a punt with no ink on it earns what Withy gives for one', () => {
  const clean = visit({ at: 300, n: 2, blots: false })
  clean.until(() => clean.ride.part === 4)
  assert.ok(clean.p.flags['62clean'])
  const inky = visit({ at: 300, n: 2, blots: false })
  inky.ride.decks[2].stains.push({ u: 0, v: 0, size: 1 })
  inky.until(() => inky.ride.part === 4)
  assert.ok(!inky.p.flags['62clean'])
  // And there are always more Blots to keep off.
  const p = initial()
  for (const f of foes(here)) defeat(p, f)
  assert.ok(foes(here).every(f => !gone(p, f)))
})

test('Withy has a line for everything, and pays once', () => {
  const flags = {}, lines = []
  for (const add of [{}, { '62clean': true }, { '62seen': true }, {}, {}]) {
    Object.assign(flags, add)
    const say = withySays(flags)
    lines.push(say.text)
    if (say.sets) flags[say.sets] = true
  }
  assert.equal(new Set(lines).size, 4)
  assert.ok(withySays({ '62met': true, '62clean': true }).gold && !withySays(flags).gold)
  assert.ok(withySays({}).ask && withySays(flags).ask, 'there is always a way back up')
  assert.match(notice, /LEFT/)
  assert.equal(tuning.rewards.cleanPunt.gold, 10)
  const p = initial()
  arrive(p, here, 0, 'inkChannel')
  assert.equal(progress(p).type ?? progress(p)[2], 'mooring')
  assert.match(progress(Object.assign(p, { s: punts[2].to }))[1], /end of the rope/)
  p.s = withy.s
  assert.equal(progress(p).type ?? progress(p)[2], 'withy')
})

test('the channel is built from paper, and draws every part of the ride', () => {
  const parent = new Group(), draw = clearingScenery(parent, here, area)
  const named = name => { const all = []; parent.traverse(o => { if (o.name === name) all.push(o) }); return all }
  assert.equal(named('bough').length + named('trunk').length + named('briar').length, bars.length)
  assert.equal(named('young').length, watching.length)
  const w = visit({ at: 199, n: 2, u: -1, blots: false })
  for (const reduce of [false, true]) for (const part of [w]) draw(part.p.s, dt, part.p.x, reduce, part.hero, part.p)
  assert.ok(named('likeness')[0].visible && !named('missing')[0].visible, 'somebody in the clear water, nobody in the ink')
  assert.ok(named('reach').filter(o => o.visible).length < 7)
  w.ride.decks[2].stains.push({ u: 0, v: 1, size: 0.8 })
  draw(w.p.s, dt, w.p.x, false, w.hero, w.p)
})

test('both halves of a split Blot are drawn while they walk about', () => {
  for (const which of [{ pair: 0 }, { half: 0, small: true }]) for (const where of [{ raft: {} }, { ledge: {} }]) {
    const root = new Group(), shape = new Group()
    root.add(shape)
    const f = { ...which, ...where, mood: 'prowl', walked: 0.3, shadePatch: new Group() }, move = blot.build(root, shape)
    move(f, 1 / 60, 1.3, false)
    root.updateMatrixWorld(true)
    shape.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite), JSON.stringify(which)))
    assert.ok(shape.visible)
  }
})
