import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { unlock } from '../src/audio.js'
import { startBattle } from '../src/battle.js'
import { exits, leaving, mapLinks, walkable } from '../src/clearings/layout.js'
import { postmansFord as area } from '../src/clearings/postmansFord/area.js'
import {
  banks, counter, floor, lanes, legs, perch, rush, snail, solid, stoneAt, stones, stoneSize, stops,
} from '../src/clearings/postmansFord/layout.js'
import { daceSays } from '../src/clearings/postmansFord/people.js'
import { mend, pace, patience, settings, stage, steps } from '../src/clearings/postmansFord/round.js'
import { clearingScenery } from '../src/clearings/scenery.js'
import { difficulties, setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { arrive, crossPath, defeat, foes, gone, initial, points, progress, smithFound, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const here = 60, dt = 1 / 60, names = Object.keys(difficulties)
afterEach(() => setDifficulty('easy'))
const gap = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)
const ways = Object.fromEntries(Object.entries(area.entrances).map(([key, o]) => [key, { x: o.x - o.dx * o.distance, s: o.s }]))
// Every flag up to a stage of the round.
const upTo = n => Object.fromEntries(steps.slice(0, n).map(key => [key, true]))
const at = key => steps.indexOf('60' + key)

function visit({ x, s }, { name = 'easy', flags = {}, bird = true } = {}) {
  setDifficulty(name)
  const p = initial()
  arrive(p, here, 0, 'soddenMile')
  Object.assign(p, { x, s, check: s, difficulty: name, flags: { ...flags } })
  const enemies = bird ? foes(here).filter(f => !gone(p, f)).map(f => {
    const hp = enemyHealth(f.type, zones[here].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  }) : []
  const world = { items: points(here).map(o => ({ ...o })), enemies, spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => defeat(p, f), () => {})
  const tick = (dx = 0, ds = 0, swing = false) => battle.tick(dt, dx, ds, swing)
  const until = (ready, act = () => tick(), limit = 40) => {
    for (let i = 0; i < limit / dt; i++) {
      if (ready()) return i * dt
      act(i * dt)
    }
    assert.fail(`waited too long at ${p.x.toFixed(1)}, ${p.s.toFixed(1)}, stage ${stage(p.flags)}`)
  }
  const v = { p, world, battle, hero: battle.hero, ford: battle.hero.ford, f: enemies[0], tick, until }
  // Run straight at a spot, and stop on it.
  v.toward = (o, slack = 0.12) => { const d = gap(p, o); return d < slack ? tick() : tick((o.x - p.x) / Math.max(d, 0.25), (o.s - p.s) / Math.max(d, 0.25)) }
  v.go = (route, slack = 0.25) => { for (const [x, s] of route) until(() => gap(p, { x, s }) < slack, () => v.toward({ x, s }, 0)) }
  return v
}

// Everywhere that can be walked to, a quarter of a metre at a time. `ok` can leave some of it out.
function flood(from, ok = floor) {
  const seen = new Map(), key = (a, b) => a + ',' + b, queue = [[Math.round(from.x * 8), Math.round(from.s * 8)]]
  while (queue.length) {
    const [a, b] = queue.pop()
    if (seen.has(key(a, b)) || !ok(a / 8, b / 8)) continue
    seen.set(key(a, b), [a / 8, b / 8])
    queue.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1])
  }
  return [...seen.values()]
}
const sound = (x, s) => floor(x, s) && !stones[stoneAt(x, s)]?.dark
const near = (ground, { x, s }, far) => ground.some(([a, b]) => Math.hypot(a - x, b - s) < far)

test('the post road, the Heronry and Lantern Wood all meet here, and each leads back', () => {
  for (const [path, other, origin] of [['nestPath', 61], ['lowerBridge', 1], ['soddenMile', 59, 57]]) {
    const p = initial()
    arrive(p, other, 0, path)
    if (origin) p.origin = origin
    p.hp = 2
    crossPath(p, exits(other, p.origin).find(o => o.to === here))
    assert.deepEqual([p.zone, p.entrance, p.hp, p.origin], [here, path, 2, null])
    assert.ok(Math.abs(p.x - ways[path].x) < 1e-9 && walkable(here, p.x, p.s))
    assert.ok(mapLinks(p).some(([key]) => key === path), path)
    assert.deepEqual(restore(structuredClone(p)), p)
    const back = exits(here).find(o => o.path === path)
    assert.ok(!leaving(p, back, back.arrival.angle) && leaving(p, back, back.arrival.angle + Math.PI))
    crossPath(p, back)
    assert.equal(p.zone, other)
    assert.ok(p.hp === 2)
  }
})

test('everything can be walked to, and only the snail and its treasure need a dark stone', () => {
  const all = flood(ways.soddenMile), dry = flood(ways.soddenMile, sound)
  for (const o of points(here)) {
    if (o.type === 'path') continue
    const far = ['coin', 'heartPiece'].includes(o.type) ? 0.5 : 1.3
    assert.ok(near(all, o, far), o.id)
    const daring = o.type === 'snail' || o.type === 'chest' || o.type === 'coin' && stones.some(t => !t.dark && Math.abs(t.s - 14.2) < 0.1 && Math.abs(t.x) < 3 && gap(t, o) < 0.5)
    assert.equal(near(dry, o, far), !daring, o.id)
  }
  for (const key of Object.keys(ways)) assert.ok(near(dry, ways[key], 0.2), key)
  for (const o of stones) assert.ok(near(all, o, 0.3), JSON.stringify(o))
  for (const [x, s] of solid) assert.ok(!floor(x, s))
  for (const [, x, s] of area.foes) assert.ok(floor(x, s))
})

test('nobody is caught on the shore between one line and the next', () => {
  for (const [from, to] of [[[-10, 13.6], [-9.6, 7.6]], [[10, 13.6], [10.4, 7.6]], [[10.4, 7.6], [10.4, 0]], [[9.6, -0.6], [-4, -1.6]]]) for (const [a, b] of [[from, to], [to, from]]) {
    const v = visit({ x: a[0], s: a[1] }, { bird: false })
    assert.ok(v.until(() => gap(v.p, { x: b[0], s: b[1] }) < 0.25, () => v.toward({ x: b[0], s: b[1] }, 0), 6) < 4, a + ' to ' + b)
  }
})

test('the edges turn a knight along them, and never through them', () => {
  // Straight north and south, hugging every shore.
  for (const [x, a, b] of [[-9.4, 7.4, 12], [-9.9, 6.4, 12.4], [-9.7, 7, 12.2]]) for (const [from, to] of [[a, b], [b, a]]) {
    const v = visit({ x, s: from }, { bird: false })
    v.until(() => (v.p.s - to) * Math.sign(to - from) > -0.3 || (v.p.x > -8 && Math.abs(v.p.s - to) < 3), () => { v.tick(0, Math.sign(to - from)); assert.ok(floor(v.p.x, v.p.s)) }, 4)
  }
  // Running into the water at a slant never leaves the stones, or goes faster than running.
  for (const o of stones) for (let a = 0; a < 6.3; a += 0.4) {
    const v = visit(o, { bird: false }), was = { x: 0, s: 0 }
    for (let i = 0; i < 20; i++) {
      Object.assign(was, { x: v.p.x, s: v.p.s })
      v.tick(Math.sin(a), Math.cos(a))
      assert.ok(v.hero.fall || floor(v.p.x, v.p.s) && gap(was, v.p) <= tuning.knight.speed * dt + 1e-9)
    }
  }
})

test('the three lines are words of sound stones with dark ones between them, and the pikes come up in the gaps', () => {
  for (const o of stones) {
    const close = stones.filter(t => t !== o && gap(t, o) < 1.35)
    assert.deepEqual(close, [], 'crowded at ' + JSON.stringify(o))
  }
  // A dark stone is never next to where somebody has to stop.
  for (const o of stones.filter(o => o.dark)) for (const stop of stops) assert.ok(gap(o, stop) > stoneSize + 0.3)
  for (const { x, from, to } of lanes) {
    for (const s of [from, to]) assert.ok(!floor(x, s), 'a pike comes up through the ground at ' + x + ', ' + s)
    const over = stones.filter(o => Math.abs(o.x - x) < 1.3 && (o.s - from) * (o.s - to) < 0)
    assert.equal(over.length, 2)
    assert.ok(over.every(o => Math.abs(o.x - x) > 0.7), 'there is somewhere to stand on both sides')
  }
})

test('Mr. Dace’s round only ever uses sound stones, and ends where it starts', () => {
  legs.forEach((leg, n) => {
    const from = stops.at(n - 1), to = stops[n]
    assert.ok(gap({ x: leg[0][0], s: leg[0][1] }, from) < 0.01 && gap({ x: leg.at(-1)[0], s: leg.at(-1)[1] }, to) < 0.01)
    for (let i = 1; i < leg.length; i++) for (let k = 0; k <= 1; k += 0.01) {
      const x = leg[i - 1][0] + (leg[i][0] - leg[i - 1][0]) * k, s = leg[i - 1][1] + (leg[i][1] - leg[i - 1][1]) * k
      assert.ok(sound(x, s), [n, x.toFixed(2), s.toFixed(2)].join(' '))
    }
  })
  assert.ok(pace < tuning.knight.speed * 0.6)
})

// Whoever keeps a little behind him, and only goes where he has been.
function follow(v, n) {
  const leg = legs[n].map(([x, s]) => ({ x, s })), { dace } = v.ford
  let next = leg.reduce((best, o, i) => gap(o, v.p) < gap(leg[best], v.p) ? i : best, 0)
  const ahead = () => {
    let left = gap(v.p, leg[next])
    for (let i = next; i < leg.length - 1; i++) left += gap(leg[i], leg[i + 1])
    return left
  }
  const his = () => {
    let i = 1, far = dace.far
    while (i < leg.length - 1 && far > gap(leg[i - 1], leg[i])) far -= gap(leg[i - 1], leg[i++])
    let left = gap(leg[i - 1], leg[i]) - far
    for (; i < leg.length - 1; i++) left += gap(leg[i], leg[i + 1])
    return left
  }
  return () => {
    if (next < leg.length - 1 && gap(v.p, leg[next]) < 0.25) next++
    if (ahead() - his() < 1.3) v.tick()
    else v.toward(leg[next])
  }
}

test('a knight who keeps behind him does the whole round unhurt, on every difficulty', () => {
  for (const name of names) for (const wait of [0, 0.9, 1.9, 2.7]) {
    const v = visit({ x: 10.4, s: 13.9 }, { name }), { p, ford } = v, { flags } = p, label = name + ' ' + wait
    const reached = key => () => !!flags['60' + key]
    for (let t = 0; t < wait; t += dt) v.tick()
    assert.deepEqual([stage(flags), ford.dace.mood], [0, 'stand'])
    flags['60round'] = true
    v.until(reached('ask'), follow(v, 0))
    assert.equal(p.hp, 5, label + ' on the way over')
    // Walk about in front of the Bittern until it strikes, and be somewhere else.
    v.go([[-12.2, 9.4]])
    let dodge = 0
    v.until(reached('sign'), t => {
      dodge = v.f.wind > 0 ? dodge + dt : 0
      if (dodge > 0.15) v.toward({ x: -10.8, s: 11.6 })
      else v.tick(Math.floor(t * 4) % 2 ? 0.5 : -0.5)
    })
    assert.equal(p.hp, 5, label + ' signing')
    v.go([[-10.2, 12.4]])
    v.until(reached('moved'), follow(v, 1))
    assert.equal(p.hp, 5, label + ' on the way to the snail')
    // Over the dark stones, without stopping.
    v.go([[0.9, 10.8], [1.1, 12.5], [0.9, 14.2], [1.1, 15.9], [1.4, 17]])
    flags['60snail'] = true
    v.go([[1.1, 15.9], [0.9, 14.2], [1.1, 12.5], [0.9, 10.8]])
    v.until(reached('knock'), follow(v, 2))
    assert.equal(ford.dace.mood, 'knock')
    flags['60call'] = true
    v.go([[3.6, -0.7]])
    flags['60rush'] = true
    v.until(reached('home'))
    assert.ok(gap(ford.dace, stops[3]) < 0.01 && gap(p, ford.dace) > 10, 'he doesn’t need seeing home')
    assert.equal(p.hp, 5, label)
  }
})

test('he waits for whoever falls behind, and never for somebody who is ahead', () => {
  const v = visit({ x: 10.4, s: 13.9 }, { flags: upTo(1) }), { dace } = v.ford
  for (let t = 0; t < 12; t += dt) v.tick()
  assert.equal(dace.mood, 'wait')
  // Some of the way counts as the knight's, as he goes past them to start with.
  assert.ok(dace.far > patience && dace.far < patience + 3 && gap(dace, v.p) < patience + 1)
  assert.match(v.hero.hint, /waiting for you/)
  // Somebody who has run on ahead is already there when he arrives.
  const w = visit({ x: -10, s: 12.6 }, { flags: upTo(1), bird: false })
  w.until(() => w.p.flags['60ask'])
  assert.ok(gap(w.ford.dace, stops[0]) < 0.01)
})

test('he lets every pike go over first, and nothing ever touches him', () => {
  for (const name of names) for (const [n, flags] of [[0, 1], [1, 3], [2, 5], [3, 8]]) for (let off = 0; off < 4; off += 0.45) {
    // Somebody well ahead of him, so that the pikes are all he stops for.
    const v = visit(stops[n], { name, bird: false, flags: {} }), { dace, pikes } = v.ford
    for (let t = 0; t < off; t += dt) v.tick()
    Object.assign(v.p.flags, upTo(flags))
    let watched = 0
    v.until(() => stage(v.p.flags) > flags, () => {
      v.tick()
      if (dace.mood === 'watch') watched += dt
      for (const [k, o] of pikes.entries()) if (o.out && o.out.y > -0.3)
        assert.ok(Math.abs(dace.x - lanes[k].x) > 0.55 || Math.abs(dace.s - o.out.s) > 1, [name, n, off, k].join(' '))
    })
    assert.ok(watched < 6, 'he isn’t there all evening')
  }
})

test('every pike bubbles for most of a second in the place it comes up, and a swing sends it home', () => {
  for (const name of names) {
    const v = visit({ x: -0.9, s: 10.8 }, { name, bird: false }), { ford } = v
    lanes.forEach((lane, n) => {
      const o = ford.pikes[n]
      let bubbled = 0
      v.until(() => !o.out && !o.bubbles(ford.time))
      v.until(() => o.out, () => { v.tick(); if (o.bubbles(ford.time)) bubbled += dt }, 12)
      assert.ok(bubbled > 0.8, name + ' ' + bubbled)
      assert.ok(Math.abs(o.out.s - lane.from) < 0.6 && o.out.x === lane.x)
    })
    // Stand where it crosses.
    const middle = visit({ x: -1.5, s: 10.8 }, { name, bird: false })
    middle.until(() => middle.p.hp < 5, () => middle.tick(), 12)
    assert.equal(middle.p.hp, 4)
    // To one side, and ready for it.
    const ready = visit({ x: -0.9, s: 10.8 }, { name, bird: false }), [first] = ready.ford.pikes
    ready.until(() => first.out && first.out.y > 0.3, () => ready.tick(), 12)
    ready.tick(0, 0, true)
    assert.ok(first.swatted !== undefined, name)
    for (let t = 0; t < 0.9; t += dt) { ready.tick(); assert.ok(!first.out) }
    ready.until(() => first.out, () => ready.tick(), 8)
    assert.equal(ready.p.hp, 5)
  }
})

test('a dark stone holds anybody who keeps moving, and turns over under anybody who stops', () => {
  for (const name of names) {
    const { hold } = settings[name], spot = { x: 1.1, s: 12.5 }
    const v = visit({ x: 0.9, s: 11.2 }, { name, bird: false })
    v.go([[1.1, 12.5]], 0.4)
    const n = stoneAt(v.p.x, v.p.s), o = v.ford.tips.find(t => t.n === n)
    assert.ok(stones[n].dark)
    assert.match(v.hero.hint, /dark stones/)
    const held = v.until(() => v.hero.fall, () => v.tick(), 3)
    assert.ok(held > hold * 0.5 && held < hold + 0.05 && o.gone > mend - 0.1, name + ' ' + held)
    v.until(() => !v.hero.fall)
    assert.equal(v.p.hp, 5 - tuning.hazards.fallDamage)
    assert.ok(sound(v.p.x, v.p.s) && gap(v.p, spot) < 3, 'back on a sound one')
    v.until(() => !o.gone)
    // The run to the snail, with time to spare.
    const w = visit({ x: 0.9, s: 10.8 }, { name, bird: false })
    let worst = 0
    for (const [x, s] of [[1.1, 12.5], [0.9, 14.2], [1.1, 15.9], [1.4, 17]])
      w.until(() => gap(w.p, { x, s }) < 0.25, () => { w.toward({ x, s }, 0); worst = Math.max(worst, ...w.ford.tips.map(t => t.worn)) })
    assert.ok(w.p.hp === 5 && worst < hold * 0.8, name + ' ' + worst)
  }
  // A save made on one comes back on a sound stone.
  const v = visit({ x: 1.1, s: 12.5 }, { bird: false })
  v.until(() => v.hero.fall)
  v.until(() => !v.hero.fall)
  assert.ok(sound(v.p.x, v.p.s))
})

test('the Bittern signs for what moves, and is let off afterwards. Somebody who has beaten it isn’t held up', () => {
  for (const name of names) {
    const v = visit({ x: -12.4, s: 9 }, { name, flags: upTo(at('sign')) })
    assert.match(v.hero.hint, /until he strikes/)
    // It never signs for anybody who stands still.
    for (let t = 0; t < 5; t += dt) v.tick()
    assert.ok(!v.p.flags['60sign'] && v.p.hp === 5)
    v.until(() => v.p.flags['60sign'], t => v.tick(Math.floor(t * 4) % 2 ? 0.5 : -0.5))
    assert.ok(v.ford.read)
    v.until(() => !(v.f.rest > 0))
    const { hp } = v.p
    for (let t = 0; t < 6; t += dt) { v.tick(Math.floor(t * 4) % 2 ? 0.5 : -0.5); assert.ok(!v.f.wind, name) }
    assert.equal(v.p.hp, hp)
  }
  // It remembers, for somebody who leaves and comes back.
  const later = visit({ x: -12.4, s: 9 }, { flags: upTo(at('sign') + 1) })
  for (let t = 0; t < 6; t += dt) later.tick(Math.floor(t * 4) % 2 ? 0.5 : -0.5)
  assert.ok(later.p.hp === 5 && !later.f.awake)
  const v = visit({ x: -11, s: 12.4 }, { flags: upTo(at('sign')), bird: false })
  assert.ok(v.until(() => v.p.flags['60sign'], () => v.tick(), 3) > 1)
  assert.ok(!v.ford.read)
})

test('it can’t see the post road, the stones or Mr. Dace’s stop', () => {
  for (const name of names) for (const spot of [ways.soddenMile, { x: -8.1, s: 14.2 }, { x: -7.2, s: 7.4 }, { x: -10.2, s: 11.6 }]) {
    const v = visit(spot, { name })
    for (let i = 0; i < 4 / dt; i++) {
      v.tick(i % 20 < 10 ? 0.4 : -0.4)
      assert.ok(!v.f.awake && !v.f.wind, name + JSON.stringify(spot))
    }
  }
})

test('each stage of the round says where to go next, and has something for Mr. Dace to say', () => {
  const p = initial(), said = new Set(), { withheld } = area
  p.zone = here
  for (let n = 0; n <= steps.length; n++) {
    p.flags = upTo(n)
    assert.equal(stage(p.flags), n)
    const [title, text, type] = progress(p), line = daceSays(p.flags)
    assert.ok(title && text && line.text && !said.has(line.text))
    said.add(line.text)
    // Whatever it points to is there to be used.
    if (type) {
      assert.ok(points(here).some(o => o.type === type && !p.flags[o.id]), text)
      assert.ok(!withheld(p).includes(type), text)
    }
    // What he sets is the very next step.
    if (line.sets) assert.equal(line.sets, steps[n])
  }
  assert.deepEqual(withheld({ flags: {} }), ['rush', 'snail', 'ledger'])
  assert.deepEqual(withheld({ flags: upTo(steps.length) }), ['snail'])
  // The two that are used up give their own flags to the round, and so does the letter in the nest.
  for (const id of ['60snail', '60rush', '60sealed']) assert.ok(points(here).some(o => o.id === id), id)
  assert.deepEqual(smithFound({ flags: { '60sealed': true } }).map(o => o.name), ['The slow fire'])
  assert.equal(smithFound({ flags: { '60sealed': true, smithFold: true } }).length, 2)
})

test('coming back partway finds him where he was left, and looking for the next thing', () => {
  const spots = [3, 3, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3]
  spots.forEach((stop, n) => {
    const v = visit(ways.lowerBridge, { flags: upTo(n) }), { dace } = v.ford
    assert.ok(gap(dace, stops[stop]) < 0.01, 'stage ' + n)
    const item = v.world.items.find(o => o.type === 'dace')
    v.tick()
    assert.ok(gap(item, dace) < 1e-9 && item.dace === dace)
  })
  // Nobody is asked to do any of it. The way through is open from the start.
  for (const way of exits(here)) assert.ok(floor(way.arrival.x, way.arrival.s))
})

test('a knight in no hurry can cross both ways without him, on every difficulty', () => {
  const over = [...legs[0].slice(2)], back = [...over].reverse()
  for (const name of names) for (const route of [over, back]) {
    const v = visit({ x: route[0][0], s: route[0][1] }, { name, bird: false }), { p, ford } = v
    for (const [x, s] of route) v.until(() => gap(p, { x, s }) < 0.25, () => {
      // Stop short of the bubbles, and go once it lands.
      const danger = lanes.some((o, n) => {
        const ahead = (o.x - p.x) * Math.sign(x - p.x || 1)
        const busy = ford.pikes[n].bubbles(ford.time) || ford.pikes[n].out
        return busy && ahead > 0.6 && ahead < 1.5 && (p.s - o.from) * (p.s - o.to) < 0
      })
      if (danger) v.tick()
      else v.toward({ x, s }, 0)
    })
    assert.equal(p.hp, 5, name)
  }
})

test('every sound the Ford makes can be played', () => {
  // A browser throws if a sound is given no loudness where it needs one, and that stops the game.
  const heard = new Set(), param = { setValueAtTime(v) { assert.ok(Number.isFinite(v)) }, exponentialRampToValueAtTime(v) { assert.ok(Number.isFinite(v) && v > 0) } }
  globalThis.AudioContext = class {
    currentTime = 0
    createOscillator() { return { frequency: param, connect() {}, start() {}, stop() {}, set type(wave) { assert.ok(wave); heard.add(wave) } } }
    createGain() { return { gain: param, connect() {} } }
  }
  globalThis.window = globalThis
  unlock()
  const tipped = visit({ x: 1.1, s: 12.5 }, { bird: false })
  tipped.until(() => tipped.hero.fall)
  const bitten = visit({ x: -1.5, s: 10.8 }, { bird: false }), [pike] = bitten.ford.pikes
  bitten.until(() => bitten.p.hp < 5)
  bitten.until(() => pike.swatted, () => bitten.tick(0, 0, true), 20)
  const knocked = visit(stops[2], { flags: upTo(at('knock')) })
  knocked.until(() => knocked.p.flags['60knock'])
  assert.ok(heard.size > 2)
  delete globalThis.window
  delete globalThis.AudioContext
})

test('the other shadow turns up for somebody who lights the rush and then stands still', () => {
  const v = visit({ x: 3.4, s: -0.6 }, { flags: upTo(at('rush')) })
  for (let t = 0; t < 4; t += dt) v.tick()
  assert.equal(v.ford.still, 0)
  v.p.flags['60rush'] = true
  v.until(() => v.ford.still > 0.9, () => v.tick(), 5)
  assert.match(v.hero.hint, /one shadow too many/)
  for (let t = 0; t < 0.5; t += dt) v.tick(0, -0.5)
  assert.equal(v.ford.still, 0)
})

test('the Ford draws at every stage of the round, with and without motion', () => {
  const scene = new Group(), parent = new Group()
  scene.add(parent)
  const draw = clearingScenery(parent, here, area)
  for (let n = 0; n <= steps.length; n++) {
    const v = visit({ x: 2, s: -1 }, { flags: upTo(n) })
    for (const reduced of [true, false]) for (let i = 0; i < 90; i++) {
      v.tick()
      if (i % 15 === 0) draw(v.p.s, 0.1, v.p.x, reduced, v.hero, v.p)
    }
    const shown = name => { const o = parent.getObjectByName(name); assert.ok(o, name); return o.visible }
    assert.equal(shown('ledger'), n > at('home'))
    assert.ok(shown('sealed') && shown('lowerBridge'))
  }
  draw(5, 0.1, 0, false, undefined, { flags: { '60sealed': true } })
  assert.ok(!parent.getObjectByName('sealed').visible)
  scene.updateMatrixWorld()
  let meshes = 0
  scene.traverse(o => {
    assert.ok(o.matrixWorld.elements.every(Number.isFinite), o.name)
    if (o.isMesh) meshes++
  })
  assert.ok(meshes > 40 && meshes < 170, 'meshes: ' + meshes)
  // Nothing stands in the ford itself but what the round needs.
  assert.ok(gap(perch, stops[1]) < 2 && gap(counter, stops[3]) < 2.5 && gap(snail, rush) > 15 && Object.keys(banks).length === 7)
})
