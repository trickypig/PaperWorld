import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startRun } from '../src/side/run.js'
import { opening as view } from '../src/side/vista.js'
import { craneScenery } from '../src/side/levels/highCrane/scenery.js'
import { highCrane } from '../src/side/levels/highCrane/area.js'
import { crane, ledges, office } from '../src/side/levels/highCrane/level.js'
import { tuned } from '../src/side/levels/index.js'
import { difficulties } from '../src/difficulty.js'
import { leap } from './sideMoves.js'
import { accessible, arrive, checkpoint, crossPath, initial, onMainRoad, points, progress } from '../src/story.js'
import { exits, leaving, mapLinks, positions } from '../src/clearings/layout.js'
import { sideExit } from '../src/side/exits.js'
import { restore } from '../src/game/save.js'

const dt = 1 / 120
const stepFor = (run, seconds, dir = 0) => { for (let i = 0; i < seconds / dt; i++) run.step(dt, dir, false, false) }

// A level with a lantern between two ends, and something other than a bell to strike.
const plain = {
  bell: { x: 14, y: 0, sound: 'crash' }, end: 20, twoWay: true, bottom: -3, coins: [],
  ledges: [{ x: 0, y: 0, width: 6 }, { x: 10, y: 0, width: 14, checkpoint: true }, { x: 20, y: 0, width: 6 }],
}

test('a lantern in a two-way level is a checkpoint from either side', () => {
  for (const [check, dir] of [[0, 1], [20, -1]]) {
    const run = startRun(plain, { check }), p = run.player
    while (Math.abs(p.x - 10) > 5) run.step(dt, dir, false, false)
    assert.equal(p.check, 10)
    // Falling from there wakes the knight at the lantern.
    Object.assign(p, { y: -4, floor: null })
    stepFor(run, 1)
    assert.deepEqual([p.x, p.y], [10, 0])
    // Going back to an end moves the checkpoint there again.
    while (Math.abs(p.x - check) > 1) run.step(dt, -dir, false, false)
    assert.equal(p.check, check)
  }
})

test('what the knight strikes makes its own sound', () => {
  const heard = [], run = startRun(plain, { check: 20, sound: name => heard.push(name) })
  Object.assign(run.player, { x: 14, y: 0, floor: plain.ledges[1] })
  run.attack()
  stepFor(run, 0.4)
  assert.ok(run.player.won)
  assert.ok(heard.includes('crash') && !heard.includes('bell'))
})

test('walking off an edge steps up onto something just higher, but not onto a real step', () => {
  for (const [rise, lands] of [[0.1, true], [0.3, false]]) {
    const next = { x: 6, y: rise, width: 6 }
    const run = startRun({ ...plain, ledges: [plain.ledges[0], next, plain.ledges[2]] }), p = run.player
    while (p.x < 3.3) run.step(dt, 1, false, false)
    assert.equal(p.floor === next, lands, rise)
  }
})

const modes = Object.keys(difficulties), versions = modes.map(name => tuned(crane, name))
const parts = (level, part) => [...level.ledges, ...level.movers].filter(o => o.part === part)
const only = part => ledges.find(l => l.part === part)
const [landing, trail] = [ledges[0], ledges.at(-1)], deck = only('deck'), mast = only('mast'), jib = only('jib'), shelf = only('shelf'), nook = only('nook')
const stand = (run, ledge, x = ledge.x) => Object.assign(run.player, { x, y: ledge.y, vy: 0, floor: ledge })
const on = (run, part) => run.player.floor?.part === part

// Ride the ore buckets until `next` is in reach, hopping between them if one gets in the way.
function unload(run, next) {
  for (let i = 0; i < 6; i++) {
    if (leap(run, next)) return true
    if (!on(run, 'bucket')) return false
  }
}
// Wait at the edge for any bucket to come by, then step aboard.
function load(run, dir) {
  const p = run.player, edge = p.floor.x + dir * (p.floor.width / 2 - 0.15)
  while ((edge - p.x) * dir > 0) run.step(dt, dir, false, false)
  const suits = m => {
    const [x, y] = m.path(p.time + 0.6)
    return m.part === 'bucket' && (x - p.x) * dir > 1 && Math.abs(x - p.x) < 3.4 && y < p.y + 1.2 && y > p.y - 2
  }
  let next
  for (let i = 0; i < 2400 && !(next = run.movers.find(suits)); i++) run.step(dt, 0, false, false)
  if (!next) return false
  run.jump()
  do run.step(dt, Math.abs(next.x - p.x) < 0.2 ? 0 : Math.sign(next.x - p.x), true, false); while (!p.floor && !p.fall)
  return on(run, 'bucket')
}
function strike(run) {
  const p = run.player
  while (!run.nearBell()) run.step(dt, Math.sign(crane.bell.x - p.x), false, false)
  run.attack()
  stepFor(run, 0.4)
  assert.ok(p.won)
}
// Walk onto the released slab from `from`, stand `offset` from its middle, and walk off onto `to` without a jump.
function glide(run, from, to, offset = 0) {
  const p = run.player, great = run.movers.find(m => m.part === 'great'), dir = Math.sign(to.x - from.x)
  const flush = ledge => Math.abs(great.y - ledge.y) < 0.02
  const edge = from.x + dir * (from.width / 2 - 0.3)
  while ((edge - p.x) * dir > 0) run.step(dt, dir, false, false)
  // Step on as it arrives, not as it leaves.
  for (let i = 0, away = false; i < 4000 && p.floor !== great; i++) {
    assert.ok(!p.fall, 'boarding')
    away ||= !flush(from)
    run.step(dt, away && flush(from) ? dir : 0, false, false)
  }
  for (let i = 0; i < 200 && Math.abs(great.x + offset - p.x) > 0.1; i++) run.step(dt, Math.sign(great.x + offset - p.x), false, false)
  assert.ok(p.floor === great && Math.abs(great.x + offset - p.x) <= 0.1, 'standing at ' + (p.x - great.x))
  for (let i = 0; i < 4000 && p.floor !== to; i++) {
    // Stepping over the seam can leave the ground for an instant.
    assert.ok(!p.fall && (p.floor === great || !p.floor), 'caught at ' + p.x + ', ' + p.y)
    run.step(dt, flush(to) ? dir : 0, false, false)
  }
  assert.equal(p.floor, to)
}

test('the trail lever starts the same slab on a first approach from Lantern Wood', () => {
  for (const level of versions) {
    const run = startRun(level, { check: level.end, facing: -1 })
    assert.ok(!run.player.won && run.nearBell())
    run.attack()
    stepFor(run, 0.4)
    assert.ok(run.player.won)
    assert.equal(run.player.facing, -1)
    glide(run, trail, jib)
  }
})

test('the crane can be crossed from either end at every difficulty once the brake is off', () => {
  for (const level of versions) for (const dir of [1, -1]) {
    const name = [modes[versions.indexOf(level)], dir].join(' ')
    let falls = 0
    const run = startRun(level, { check: dir > 0 ? 0 : crane.end, won: dir < 0, fell: () => falls++ }), p = run.player
    const [first, second, third, last] = parts(level, 'slab'), [low, high] = parts(level, 'beam')
    const west = [landing, first, only('terrace'), second, third, only('scaffold'), low, high, deck]
    const go = (...way) => { for (const next of way) assert.ok(leap(run, next), name + ' to ' + next.part + ' ' + next.x) }
    if (dir > 0) {
      go(...west.slice(1))
      assert.ok(load(run, 1) && unload(run, last), name + ' buckets')
      go(mast)
      strike(run)
      glide(run, jib, trail)
    } else {
      glide(run, trail, jib)
      while (p.floor !== mast) run.step(dt, -1, false, false)
      go(last)
      assert.ok(load(run, -1) && unload(run, deck), name + ' buckets')
      go(...west.toReversed().slice(1))
    }
    assert.equal(falls, 0, name)
    assert.equal(p.check, dir > 0 ? crane.end : 0, name)
  }
})

test('nothing but the released slab crosses the last gap, however the knight jumps or dodges', () => {
  // Every run-up along the last few metres, jumping at each moment of a dodge that might carry over the edge.
  let furthest = 0
  for (const level of versions) for (const [part, dir] of [['jib', 1], ['great', -1]])
    for (let back = 0; back < 3.4; back += 0.15) for (let roll = 0; roll <= 48; roll += 2) {
      const run = startRun(level), p = run.player, from = [...ledges, ...run.movers].find(o => o.part === part)
      stand(run, from, from.x + dir * (from.width / 2 - back))
      if (roll) { run.dodge(dir); assert.ok(p.roll) }
      for (let i = 0; i < roll; i++) run.step(dt, dir, true, false)
      run.jump()
      for (let i = 0; i < 200 && !p.fall; i++) {
        run.step(dt, dir, true, false)
        assert.ok(!p.floor || p.floor === from, [part, 'to', p.floor?.part, 'from', back.toFixed(2), 'dodging', roll].join(' '))
        if (part === 'jib' && p.y >= trail.y) furthest = Math.max(furthest, p.x - jib.x - jib.width / 2)
      }
    }
  // Leave a clear margin, so the gap still holds if the knight's jump is tuned a little.
  const gap = crane.movers.find(m => m.part === 'great').path(0)[0] - 1.8 - jib.x - jib.width / 2
  assert.ok(gap - furthest > 0.8, 'jumps ' + furthest.toFixed(2) + ' of ' + gap.toFixed(2))
})

test('the jib explains the still slab until the brake is off, then points out the anchor', () => {
  const edge = jib.x + jib.width / 2 - 0.5
  for (const [won, text] of [[false, /held by the brake/], [true, /brass anchor/]]) {
    const run = startRun(crane, { won })
    assert.equal(run.sign(), undefined)
    stand(run, jib, edge)
    assert.match(run.sign(), text)
    stand(run, trail, crane.end)
    if (won) assert.equal(run.sign(), undefined)
    else assert.match(run.sign(), /brake by the trail/)
  }
  assert.equal(startRun(plain).sign(), undefined)
})

test('missing the first slab costs nothing, and the shelf below has a way up to both sides', () => {
  let falls = 0
  const run = startRun({ ...crane, movers: [] }, { fell: () => falls++ }), p = run.player
  while (p.floor !== shelf) run.step(dt, 1, false, false)
  assert.equal(falls, 0)
  for (const next of [only('terrace'), landing]) {
    stand(run, shelf)
    assert.ok(leap(run, next), next.part)
  }
})

test('a deliberate drop from the beams finds the lower shelf, its coins and a way back', () => {
  const run = startRun({ ...crane, movers: [] }), p = run.player, [low] = parts(crane, 'beam')
  stand(run, low)
  while (p.floor !== nook) { assert.ok(!p.fall); run.step(dt, 1, false, false) }
  for (const dir of [-1, 1]) while ((nook.x + dir * (nook.width / 2 - 0.2) - p.x) * dir > 0) run.step(dt, dir, false, false)
  assert.ok(p.collected >= 3)
  assert.ok(leap(run, only('scaffold')))
})

test('every other miss is a fall that returns to the last lantern', () => {
  for (const [from, dir] of [[only('terrace'), 1], [deck, 1], [mast, -1], [jib, 1]]) {
    let falls = 0
    const run = startRun({ ...crane, movers: [] }, { check: deck.x, fell: () => falls++ }), p = run.player
    stand(run, from)
    for (let i = 0; i < 600 && !falls; i++) run.step(dt, p.floor ? dir : 0, false, false)
    assert.equal(falls, 1, from.part)
    assert.ok([deck, mast].includes(p.floor), from.part)
  }
})

test('ore buckets go around without a jump, spread out, with headroom between the two runs', () => {
  for (const level of versions) {
    const buckets = parts(level, 'bucket')
    for (let t = 0; t < 30; t += 0.05) {
      const now = buckets.map(b => b.path(t))
      buckets.forEach((b, i) => {
        const [x, y] = b.path(t + 0.05)
        assert.ok(Math.hypot(x - now[i][0], y - now[i][1]) < 0.2)
        for (const [u, v] of now.slice(i + 1)) assert.ok(Math.abs(u - now[i][0]) > b.width || Math.abs(v - now[i][1]) > 2.2, t + ' ' + i)
        // They clear the decks at both ends, and the slab beyond.
        for (const l of [deck, mast]) assert.ok(Math.abs(x - l.x) > (l.width + b.width) / 2 || Math.abs(y - l.y) > 2.2, l.part)
      })
    }
  }
})

// The longest time a knight waiting at the edge of `from` has to wait before a jump to a slab lands.
function opening(level, n, from) {
  const slab = parts(level, 'slab')[n], edge = from.x + from.width / 2 - 0.1
  let landed = 0
  for (let i = 0; i < 60; i++) {
    const start = i / 60 * slab.period, run = startRun({ ...level, movers: [{ ...slab, path: time => slab.path(time + start) }] }), p = run.player
    stand(run, from, edge)
    run.jump()
    do run.step(dt, Math.abs(run.movers[0].x - p.x) < 0.2 ? 0 : Math.sign(run.movers[0].x - p.x), true, false); while (!p.floor && !p.fall)
    if (on(run, 'slab')) landed++
  }
  return landed / 60
}
test('the first slab is always in reach, later ones have to be timed, and Easy leaves the most time', () => {
  for (const level of versions) assert.equal(opening(level, 0, landing), 1)
  const shares = versions.map(level => opening(level, 1, only('terrace')))
  assert.ok(shares.every(share => share > 0.3 && share < 1), shares.join(' '))
  const seconds = shares.map((share, i) => share * parts(versions[i], 'slab')[1].period)
  assert.ok(seconds[0] > seconds[1] && seconds[1] > seconds[2] && seconds[2] > 0.9, seconds.join(' '))
})

test('releasing the brake sets the great slab gliding from the jib down to the shrine trail', () => {
  // Stand in the middle, or near either edge.
  for (const level of versions) for (const dir of [1, -1]) for (const offset of [-1.7, 0, 1.7]) {
    const run = startRun(level), p = run.player, great = run.movers.find(m => m.part === 'great')
    const still = [great.x, great.y]
    stepFor(run, 3)
    assert.deepEqual([great.x, great.y], still)
    stand(run, mast, crane.bell.x)
    strike(run)
    assert.ok(Math.hypot(great.x - still[0], great.y - still[1]) < 0.3)
    const [from, to] = dir > 0 ? [jib, trail] : [trail, jib]
    stand(run, from)
    glide(run, from, to, offset)
  }
})

test('the great slab waits long enough at each end to step on', () => {
  for (const level of versions) {
    const [great] = parts(level, 'great'), waits = { [jib.y]: 0, [trail.y]: 0 }
    for (let t = 0; t < 60; t += dt) for (const y in waits) {
      waits[y] = Math.abs(great.path(t)[1] - y) < 0.01 ? waits[y] + dt : waits[y] < 1 && t > 4 ? 0 : waits[y]
    }
    for (const y in waits) assert.ok(waits[y] >= 1, y + ' waits ' + waits[y])
  }
})

test('no jump reaches the Hanging Office, from anywhere, before or after the brake is released', () => {
  for (const level of versions) for (const won of [false, true]) {
    // The great slab moves on between jumps, so they start from all along its ride.
    const run = startRun(level, { won }), p = run.player, great = run.movers.find(m => m.part === 'great')
    for (const from of [mast, jib, trail, ...Array(won ? 12 : 1).fill(great)])
      for (const dir of [1, -1]) for (const roll of [null, 12, 30, 44]) for (const side of [-1, 0, 1]) {
        stand(run, from, from.x + side * (from.width / 2 - 0.1))
        p.roll = p.fall = 0
        if (roll !== null) { run.dodge(dir); for (let i = 0; i < roll; i++) run.step(dt, dir, true, false) }
        run.jump()
        for (let i = 0; i < 130 && !p.fall; i++) { run.step(dt, dir, true, false); assert.notEqual(p.floor, office) }
      }
  }
  // It is close enough to see across the gap, but not a short hop.
  assert.ok(office.x - office.width / 2 - (jib.x + jib.width / 2) > 7)
})

test('difficulty changes only what moves, and the coins can all be collected', () => {
  for (const level of versions) for (const key of ['ledges', 'coins', 'bell', 'bottom', 'end']) assert.equal(level[key], crane[key])
  const tops = [...ledges.filter(l => l !== office), ...crane.movers.flatMap(m => Array.from({ length: 60 }, (_, i) => {
    const [x, y] = m.path(i / 2)
    return { x, y, width: m.width }
  }))]
  // Within a jump of somewhere to stand, and never on the office.
  for (const [x, y] of crane.coins)
    assert.ok(tops.some(o => Math.abs(x - o.x) < o.width / 2 + 2.6 && y - o.y > 0.5 && y - o.y < 3.6), x + ',' + y)
})

test('the level matches its area, and nothing in it is another work bell', () => {
  assert.equal(highCrane.length, crane.end)
  assert.deepEqual(highCrane.points, [['bell', 0, crane.bell.x]])
  assert.ok(crane.bell.built && crane.bell.sound && crane.bell.sound !== 'bell')
  for (const text of [highCrane.goal, crane.directions, crane.hint, crane.rung, crane.verb]) {
    assert.ok(text)
    assert.doesNotMatch(text, /bell/i)
  }
  assert.deepEqual(ledges.filter(l => l.checkpoint), [deck, mast])
  assert.deepEqual(Object.keys(highCrane.entrances), ['craneSteps', 'shrineTrail'])
  assert.equal(ledges.indexOf(landing), 0)
  // Room to turn around at both ends.
  for (const [ledge, x] of [[landing, 0], [trail, crane.end]]) for (const side of [-2, 2]) assert.ok(Math.abs(x + side - ledge.x) < ledge.width / 2)
})

const camp = 42, tower = 45
const reload = p => restore(JSON.parse(JSON.stringify(p)))

test('the crane steps lead up from camp and back, keeping hearts and tonics', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  arrive(p, camp, 0, 'marketClimb')
  const steps = exits(camp).find(o => o.path === 'craneSteps')
  assert.deepEqual(leaving({ ...steps.arrival, entrance: 'craneSteps' }, steps, steps.arrival.angle + Math.PI), true)
  crossPath(p, steps)
  assert.deepEqual([p.zone, p.check, p.entrance], [tower, 0, 'craneSteps'])
  assert.ok(p.paths.craneSteps && accessible(p, tower) && !onMainRoad(tower) && positions.has(tower))
  assert.ok(mapLinks(p).some(([key]) => key === 'craneSteps'))
  assert.deepEqual(reload(p), p)
  // Nothing is offered on arrival. Walk back to the left to leave.
  assert.equal(sideExit(tower, 0), undefined)
  crossPath(p, sideExit(tower, -1.3))
  assert.deepEqual([p.zone, p.entrance, p.hp, p.potions, p.unlocked], [camp, 'craneSteps', 2, 0, 0])
  assert.ok(!points(tower).some(o => o.type === 'gate'))
})

test('the shrine trail opens to the right, and a knight who reaches it can wake there', () => {
  assert.deepEqual(exits(tower).map(o => o.path), ['craneSteps', 'shrineTrail'])
  assert.equal(sideExit(tower, crane.end + 2).path, 'shrineTrail')
  for (const check of [deck.x, mast.x, crane.end]) {
    const p = initial()
    arrive(p, tower, 0, 'craneSteps')
    Object.assign(p, { s: check, check })
    for (const q of [reload(p), (arrive(p, ...checkpoint(p)), p)]) {
      assert.deepEqual([q.zone, q.check], [tower, check])
      assert.equal(startRun(crane, { check: q.check }).player.x, check)
    }
  }
})

test('the quest names both ways out once the brake is off', () => {
  const p = initial()
  arrive(p, tower, 0, 'craneSteps')
  assert.deepEqual(progress(p), [highCrane.title, highCrane.goal, 'bell'])
  p.flags[tower + 'bell'] = true
  assert.deepEqual(progress(p), [highCrane.title, 'Left to Quarry Camp · Right to Shrine Trail', null])
})

test('the camera pulls back only for the view from the crane, without a jolt', () => {
  const { vista } = crane
  for (const x of [0, deck.x, crane.end]) assert.equal(view(vista, x), 0)
  // From the brake to halfway down on the great slab.
  for (const x of [crane.bell.x, jib.x, (jib.x + trail.x) / 2]) assert.ok(view(vista, x) > 0.8, x)
  for (let x = 0; x < crane.end; x += 0.1) assert.ok(Math.abs(view(vista, x + 0.1) - view(vista, x)) < 0.03)
  assert.equal(view(undefined, 5), 0)
})

test('the crane draws with and without motion, and the brake lever shows whether it is off', () => {
  const scene = new Group(), run = startRun(crane), draw = craneScenery(scene, run)
  const lever = scene.getObjectByName('brake')
  for (const reduced of [true, false]) { stepFor(run, 0.2, 1); draw(0.1, reduced) }
  const set = lever.rotation.z
  run.player.won = true
  for (let i = 0; i < 20; i++) draw(0.1, false)
  assert.ok(Math.sign(lever.rotation.z) === -Math.sign(set))
  for (const name of ['guardian', 'shrine', 'anchor', 'trailBrake', 'mite']) assert.ok(scene.getObjectByName(name), name)
  scene.updateMatrixWorld()
  scene.traverse(o => {
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    if (o.isMesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  })
  // It is already off when the knight comes back.
  const later = new Group(), again = craneScenery(later, startRun(crane, { won: true }))
  again(0, true)
  assert.equal(Math.sign(later.getObjectByName('brake').rotation.z), -Math.sign(set))
})
