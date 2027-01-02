import test from 'node:test'
import assert from 'node:assert/strict'
import { districtLevels } from '../src/districts.js'
import { reedLevels, reedRoutes } from '../src/reedlands.js'
import { accessible, arrive, crossPath, discover, initial, mapOrder, onMainRoad, zones } from '../src/story.js'
import { exits, paths, positions } from '../src/clearings/layout.js'
import { atlas } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'

const drafts = Object.values(reedLevels).filter(level => level.planned)

test('Reedlands save slots and view keys stay fixed', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(reedLevels).map(([key, area]) => [key, [area.id, area.kind]])), {
    rushlightLanding: [57, 'diorama'], stiltWalk: [58, 'side'], soddenMile: [59, 'road'], postmansFord: [60, 'diorama'],
    heronry: [61, 'diorama'], longPunt: [62, 'diorama'], blottingBeds: [63, 'side'], stillwater: [64, 'diorama'],
    highBoards: [65, 'side'],
  })
  for (const area of Object.values(reedLevels)) {
    const z = zones[area.id]
    assert.equal(z.definition ?? z.clearing ?? z.passage ?? z, area)
    assert.ok(area.name && area.goal)
  }
  for (const key of ['stiltWalk', 'highBoards', 'blottingBeds']) assert.equal(reedLevels[key].sideView, key)
})

test('every district level has an ID of its own', () => {
  const ids = districtLevels.map(level => level.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('Reedlands routes join real levels, and only the built ones are open', () => {
  const stops = new Set([...Object.keys(reedLevels), 'village', 'lanternWood'])
  const connected = new Set(['village'])
  for (const route of Object.values(reedRoutes)) for (const stop of route) assert.ok(stops.has(stop), stop)
  for (let size = 0; size !== connected.size;) {
    size = connected.size
    for (const route of Object.values(reedRoutes))
      if (route.some(stop => connected.has(stop))) for (const stop of route) connected.add(stop)
  }
  assert.deepEqual(connected, stops)
  const open = Object.keys(reedRoutes).filter(key => paths.some(([id]) => id === key))
  assert.deepEqual(open, ['southSteps', 'stiltWalk', 'soddenMile', 'highStair', 'nestStair', 'nestPath', 'lowerBridge', 'inkChannel', 'blottingBank'])
  for (const key of open) {
    const ends = paths.find(([id]) => id === key).slice(1)
    // A road's own stop is between its ends.
    const stops = reedRoutes[key].filter(stop => reedLevels[stop]?.kind !== 'road')
    assert.deepEqual(ends.map(o => o.zone), stops.map(stop => ({ village: 0, lanternWood: 1 })[stop] ?? reedLevels[stop].id))
    assert.ok(ends.every(o => o.arrival))
    assert.ok(ends.every(o => !zones[o.zone].planned))
  }
  assert.ok(reedLevels.blottingBeds.entrances.stillwater.barred)
})

test('a new knight can walk from the village to the Heronry and home again', () => {
  const p = initial()
  const walk = [['southSteps', 57], ['stiltWalk', 58], ['highStair', 65], ['nestStair', 61], ['nestStair', 65], ['highStair', 58], ['stiltWalk', 57], ['southSteps', 0]]
  for (const [path, zone] of walk) {
    crossPath(p, exits(p.zone).find(o => o.path === path))
    assert.equal(p.zone, zone)
    assert.equal(restore(structuredClone(p)).zone, zone)
  }
  for (const id of [57, 58, 65, 61]) assert.ok(accessible(p, id))
})

test('the marsh is a loop: out by the herons, through the Ford, and home by the post road or the wood', () => {
  for (const last of [[['soddenMile', 59], ['soddenMile', 57], ['southSteps', 0]], [['lowerBridge', 1], ['lowerBridge', 60], ['nestPath', 61]]]) {
    const p = initial()
    for (const [path, zone] of [['southSteps', 57], ['stiltWalk', 58], ['highStair', 65], ['nestStair', 61], ['nestPath', 60], ...last]) {
      // A road has an exit of the same name at each end.
      crossPath(p, exits(p.zone, p.origin).filter(o => o.path === path).at(-1))
      assert.equal(p.zone, zone, path)
      assert.ok(p.hp === 5)
    }
  }
})

test('draft Reedlands levels stay out of play, the map and saves', () => {
  assert.equal(drafts.length, 1)
  assert.deepEqual(atlas.reedlands.places, [57, 58, 60, 61, 62, 63, 65])
  for (const { id } of drafts) {
    const p = initial()
    assert.ok(zones[id].planned && !onMainRoad(id) && !positions.has(id) && !mapOrder.includes(id))
    assert.equal(zones[id].sideView, undefined)
    assert.deepEqual(exits(id), [])
    discover(p, id)
    assert.deepEqual(p, initial())
    p.marks[id] = true
    assert.ok(!accessible(p, id))
    assert.equal(restore({ ...p, zone: id }), null)
    assert.throws(() => arrive(p, id), /planned/i)
  }
})
