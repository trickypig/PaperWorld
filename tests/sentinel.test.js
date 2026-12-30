import test from 'node:test'
import assert from 'node:assert/strict'
import { startRun } from '../src/side/run.js'
import { levels } from '../src/side/levels/index.js'
import { ledges, plates, sentinel, snore } from '../src/side/levels/sentinel/level.js'
import { zones } from '../src/story.js'

const [hand, shoulder] = ledges.filter(l => l.checkpoint)
const helm = ledges.find(l => l.part === 'helm'), hilt = ledges.find(l => l.part === 'hilt')
const edge = ledge => ledge.x + ledge.width / 2
const dt = 1 / 120

// Walk to the right-hand edge, wait for the moment, then hold the jump until landing.
function leap(run, ready = () => true) {
  const p = run.player, from = p.floor
  for (let i = 0; i < 1400 && !(p.x >= edge(from) - 0.15 && ready(p.time)); i++)
    run.step(dt, p.x < edge(from) - 0.15 ? 1 : 0, false, false)
  run.jump()
  // Let go once over the next foothold, as a player would.
  const next = [...sentinel.ledges, ...run.movers].filter(d => d.x > from.x + 0.1).sort((a, b) => a.x - b.x)[0]
  do run.step(dt, p.x < next.x ? 1 : 0, true, false)
  while (!p.floor && !p.fall)
  return p.floor
}
const snoring = time => snore(time) > 0.6 && snore(time - 0.1) < snore(time)

test('the whole climb can be crossed, lighting both lanterns and saving at the bell', () => {
  let falls = 0
  const run = startRun(sentinel, { fell: () => falls++ }), p = run.player
  for (let n = 0; n < 5; n++) assert.equal(leap(run), ledges[n + 1])
  assert.equal(p.check, hand.x)
  for (const plate of run.movers) assert.equal(leap(run, time => plate.path(time + 0.5)[1] - p.y < 1.9), plate)
  assert.equal(leap(run, () => shoulder.y - p.y < 1.8), shoulder)
  assert.equal(p.check, shoulder.x)
  assert.equal(leap(run), helm)
  assert.equal(leap(run, snoring), hilt)
  assert.equal(leap(run, snoring).part, 'guard')
  assert.equal(leap(run), ledges.at(-1))
  for (let i = 0; i < 120 && !run.nearBell(); i++) run.step(dt, 1, false, false)
  run.attack()
  for (let i = 0; i < 40; i++) run.step(dt, 0, false, false)
  assert.ok(p.won)
  assert.equal(p.check, sentinel.bell.x)
  assert.equal(falls, 0)
})

test('the snore gaps are too wide for a jump or a roll without one', () => {
  const still = { ...sentinel, winds: [] }
  for (const from of [helm, hilt]) {
    const onLedge = level => {
      const run = startRun({ ...level, ledges: level.ledges.map(l => l === from ? { ...l, checkpoint: true } : l) }, { check: from.x })
      return run
    }
    assert.equal(leap(onLedge(still)), null)
    // Roll off the edge and jump with the last of the grace period, at every possible moment.
    for (let wait = 0; wait < 60; wait++) {
      const run = onLedge(still), p = run.player
      while (p.x < edge(from) - 2.9) run.step(dt, 1, false, false)
      run.dodge(1)
      for (let i = 0; i < wait; i++) run.step(dt, 1, true, false)
      run.jump()
      while (p.x < edge(from) + 0.09 && p.floor) run.step(dt, 1, true, false)
      while (!p.floor && !p.fall) run.step(dt, 1, true, false)
      assert.ok(p.fall, from.part + ' after ' + wait)
    }
  }
})

test('leaping at any time in the first 1.4 seconds of a snore carries the knight over', () => {
  for (const from of [helm, hilt])
    for (let start = 2.4; start < 3.8; start += 0.1) {
      const level = { ...sentinel, ledges: ledges.map(l => l === from ? { ...l, checkpoint: true } : l) }
      const run = startRun(level, { check: from.x })
      assert.ok(leap(run, time => time >= 4.8 + start), from.part + ' at ' + start.toFixed(1))
    }
})

test('a fall is reported once, returns to the last lantern and keeps coins', () => {
  let falls = 0
  const run = startRun(sentinel, { check: hand.x, taken: id => id < 5, fell: () => falls++ }), p = run.player
  while (!p.fall) run.step(dt, -1, false, false)
  assert.equal(falls, 0)
  while (p.fall) run.step(dt, -1, false, false)
  assert.equal(falls, 1)
  assert.equal(p.x, hand.x)
  assert.equal(p.floor, hand)
  assert.ok(p.collected >= 5)
})

test('a long drop from the armor ends within a second', () => {
  const run = startRun({ ...sentinel, winds: [] }, { check: shoulder.x }), p = run.player
  let time = 0
  while (!p.fall && time < 5) {
    run.step(dt, -1, false, false)
    time = p.floor ? 0 : time + dt
  }
  assert.ok(p.fall && time < 1, time)
})

test('walking back past an earlier lantern keeps the later one', () => {
  const run = startRun(sentinel, { check: shoulder.x }), p = run.player
  Object.assign(p, { x: hand.x, y: hand.y + 0.01, floor: null })
  for (let i = 0; i < 12; i++) run.step(dt, 0, false, false)
  assert.equal(p.floor, hand)
  assert.equal(p.check, shoulder.x)
})

test('every side-scrolling area matches its zone, and only the river has free falls', () => {
  const used = zones.filter(z => z.sideView)
  assert.deepEqual(used.map(z => z.sideView).sort(), Object.keys(levels).sort())
  for (const z of used) {
    const level = levels[z.sideView]
    assert.equal(z.length, level.end ?? level.bell.x)
    assert.equal(z.points.find(([type]) => type === 'bell')[2], level.bell.x)
    assert.ok(level.directions && level.hint && level.backdrop)
    assert.equal(!!level.safeFalls, z.sideView === 'river')
  }
  assert.equal(plates.length, sentinel.movers.length)
})
