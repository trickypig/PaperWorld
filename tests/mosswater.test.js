import { quarryLevels } from '../src/quarry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { millLevels, millRoutes } from '../src/mosswater.js'
import { accessible, arrive, discover, initial, mapOrder, onMainRoad, points, zones } from '../src/story.js'
import { exits, passageOn, paths, positions } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'

test('Mosswater IDs are fixed independently of which levels have shipped', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(millLevels).map(([k, level]) => [k, level.id])), {
    wheatfields: 27, flourRoad: 33, millYard: 28,
    willowLane: 34, millersPond: 35, river: 18, underwheel: 36,
    windmillHill: 37, quarryShelf: 38, sackLoft: 39,
    grindingFloor: 40, gearworks: 41,
  })
  for (const level of Object.values(millLevels)) {
    const zone = zones[level.id]
    assert.equal(zone.name, level.name)
    assert.equal(zone.clearing ?? zone.passage ?? zone.definition ?? zone, level)
    assert.ok(level.goal)
  }
  assert.equal(zones[26].name, 'Old Post')
  assert.equal(zones[2].name, 'Mosswater Mill')
  assert.deepEqual(['market', 'hillRoad', 'riverRoad', 'postRoad', 'flourRoad'].map(passageOn), [29, 30, 31, 32, 33])
  assert.equal(zones.filter(z => z.name === 'Mosswater River').length, 1)
  assert.equal(zones[2].exit, 18)
  assert.equal(zones[18].exit, 3)
})

test('each approach reaches the yard and every planned connection names a real endpoint', () => {
  const external = ['village', 'quarrySpur', 'oldQuarry', 'reedlands', 'longBridge']
  const neighbors = new Map(Object.keys(millLevels).map(k => [k, new Set()]))
  for (const [key, route] of Object.entries(millRoutes)) {
    for (const stop of route) assert.ok(neighbors.has(stop) || external.includes(stop), key + ': ' + stop)
    for (let j = 1; j < route.length; j++) {
      neighbors.get(route[j - 1])?.add(route[j])
      neighbors.get(route[j])?.add(route[j - 1])
    }
    const active = paths.find(([id]) => id === key)
    if (active) {
      const ids = [active[1].zone, passageOn(key), active[2].zone].filter(id => id !== null)
      assert.deepEqual(ids, route.map(stop => stop === 'village' ? 0 : (millLevels[stop] ?? quarryLevels[stop]).id))
    }
  }
  for (const way of [
    ['village', 'wheatfields', 'flourRoad', 'millYard', 'longBridge'],
    ['wheatfields', 'willowLane', 'millersPond', 'river', 'underwheel', 'millYard'],
    ['wheatfields', 'windmillHill', 'quarryShelf', 'sackLoft', 'millYard'],
    ['millYard', 'grindingFloor', 'sackLoft'],
    ['grindingFloor', 'gearworks', 'underwheel'],
  ]) {
    for (let j = 1; j < way.length; j++) {
      const a = way[j - 1], b = way[j]
      assert.ok(neighbors.get(a)?.has(b) || neighbors.get(b)?.has(a), a + ' to ' + b)
    }
  }
  for (const [key, level] of Object.entries(millLevels)) {
    if (level.kind === 'road') assert.equal(millRoutes[level.path][1], key)
    if (level.kind === 'side') assert.equal(level.sideView, key)
  }
})

test('reserved levels cannot leak into campaign, map, travel or restored saves', () => {
  for (const { id, planned } of Object.values(millLevels)) {
    if (!planned) continue
    const p = initial()
    assert.ok(!onMainRoad(id) && !positions.has(id) && !mapOrder.includes(id))
    assert.equal(zones[id].sideView, undefined)
    assert.deepEqual(exits(id), [])
    assert.deepEqual(points(id), [])
    discover(p, id)
    assert.deepEqual(p, initial())
    p.marks[id] = true
    assert.ok(!accessible(p, id))
    assert.equal(restore({ ...p, zone: id }), null)
    assert.throws(() => arrive(p, id), /planned/i)
    assert.equal(p.zone, 0)
  }
  // A checkpoint uses the departure clearing even if the old passage number is now reserved.
  assert.equal(restore({ ...initial(), zone: 34, origin: 27, entrance: 'flourRoad' }).zone, 27)
})
