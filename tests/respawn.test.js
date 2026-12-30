import test from 'node:test'
import assert from 'node:assert/strict'
import { restore } from '../src/game/save.js'
import { arrive, defeat, foes, gone, initial, progress, zones } from '../src/story.js'

const road = zones.findIndex(z => z.passage?.foes.length)
const levels = zones.map((_, i) => i).filter(i => !zones[i].passage && !zones[i].planned)
const others = home => levels.filter(i => i !== home)
function clear(i) {
  const p = initial()
  arrive(p, i)
  for (const f of foes(i)) defeat(p, f)
  return p
}
// Monsters met on going back.
const left = (p, i) => (arrive(p, i), foes(i)).filter(f => !gone(p, f))

test('normal monsters return after five visits to other levels', () => {
  for (const i of [2, road]) {
    const p = clear(i)
    const away = others(i).slice(0, 5)
    const early = structuredClone(p)
    for (const to of away.slice(0, 4)) arrive(early, to)
    assert.equal(left(early, i).length, 0)
    for (const to of away) arrive(p, to)
    assert.equal(left(p, i).length, foes(i).length)
  }
})

test('going in circles between two levels brings monsters back', () => {
  const p = clear(2)
  const [other] = others(2)
  for (const to of [other, 2, other, 2]) arrive(p, to)
  assert.ok(foes(2).every(f => gone(p, f)))
  arrive(p, other)
  assert.equal(left(p, 2).length, foes(2).length)
})

test('connecting roads and waking in the same level do not count', () => {
  const p = clear(2)
  for (let n = 0; n < 6; n++) arrive(p, 2)
  for (const to of others(2).slice(0, 4)) {
    p.origin = 0
    arrive(p, road)
    arrive(p, to)
  }
  assert.equal(left(p, 2).length, 0)
})

test('another victory in the level restarts the count', () => {
  const p = initial()
  const [first, second] = foes(2)
  const away = others(2)
  arrive(p, 2)
  defeat(p, first)
  for (const to of away.slice(0, 4)) arrive(p, to)
  arrive(p, 2)
  defeat(p, second)
  for (const to of away.slice(0, 4)) arrive(p, to)
  arrive(p, 2)
  assert.ok(gone(p, first) && gone(p, second))
  arrive(p, away[4])
  arrive(p, 2)
  assert.ok(!gone(p, first) && !gone(p, second))
})

test('bosses stay beaten and treasure beasts keep their own rules', () => {
  for (const i of levels.filter(i => zones[i].boss || zones[i].clearing?.beasts)) {
    const p = clear(i)
    const kept = foes(i).filter(f => f.type === zones[i].boss || f.until)
    assert.ok(kept.length)
    for (const to of others(i).slice(0, 6)) arrive(p, to)
    arrive(p, i)
    for (const f of kept) assert.ok(p.cleared[f.id], f.id)
  }
})

test('a gate opened by beating its guards stays open when they return', () => {
  for (const i of levels.filter(i => zones[i].target === 'enemy')) {
    const p = clear(i)
    assert.equal(progress(p)[2], 'gate')
    for (const to of others(i).slice(0, 5)) arrive(p, to)
    arrive(p, i)
    assert.ok(left(p, i).length)
    assert.equal(progress(p)[2], 'gate')
  }
})

test('a gate still waiting for a guard stays shut', () => {
  const p = initial()
  arrive(p, 2)
  defeat(p, foes(2)[0])
  for (const to of others(2).slice(0, 5)) arrive(p, to)
  arrive(p, 2)
  assert.equal(progress(p)[2], 'enemy')
})

test('the count survives a save, and older saves start counting with their victories', () => {
  let p = clear(2)
  const away = others(2)
  for (const to of away.slice(0, 4)) arrive(p, to)
  p = restore(JSON.parse(JSON.stringify(p)))
  arrive(p, away[4])
  assert.equal(left(p, 2).length, foes(2).length)

  const old = clear(2)
  for (const key of ['trips', 'won']) delete old[key]
  delete old.wins
  const loaded = restore(old)
  assert.equal(loaded.wins, foes(2).length)
  for (const to of away.slice(0, 5)) arrive(loaded, to)
  assert.equal(left(loaded, 2).length, foes(2).length)
  assert.equal(loaded.wins, foes(2).length)
})
