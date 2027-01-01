import test from 'node:test'
import assert from 'node:assert/strict'
import { quarryLevels, quarryRoutes } from '../src/quarry.js'
import { millLevels, millRoutes } from '../src/mosswater.js'
import { accessible, arrive, checkpoint, crossPath, discover, initial, mapOrder, onMainRoad, zones } from '../src/story.js'
import { exits, paths, positions } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'

test('quarry save slots and view keys stay fixed across independent level builds', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(quarryLevels).map(([key, area]) =>
    [key, [area.id, area.kind]])), {
    oldQuarry: [42, 'diorama'], boulderRun: [43, 'road'], cuttingFloor: [44, 'diorama'],
    highCrane: [45, 'side'], starPit: [46, 'diorama'], brokenRidge: [47, 'side'],
    marketClimb: [48, 'road'], quarrySpur: [49, 'road'], quarryRim: [50, 'diorama'], shadedCut: [51, 'diorama'],
    hogbackLedge: [52, 'diorama'], slateSteps: [53, 'side'], shrineTrail: [55, 'road'],
  })
  for (const [key, area] of Object.entries(quarryLevels)) {
    const z = zones[area.id]
    assert.equal(z.definition ?? z.clearing ?? z.passage ?? z, area)
    assert.ok(area.name && area.goal)
    if (area.kind === 'side') {
      assert.equal(area.sideView, key)
      assert.equal(area.offRoad, true)
    }
    if (area.kind === 'road') {
      assert.equal(area.path, key)
      assert.equal(quarryRoutes[area.path][1], key)
    }
  }
})

test('quarry routes share the mill spur and connect every level to camp', () => {
  assert.deepEqual(quarryRoutes.quarrySpur, ['quarryShelf', 'quarrySpur', 'oldQuarry'])
  assert.equal(quarryRoutes.quarrySpur, millRoutes.quarrySpur)
  assert.deepEqual(zones.slice(12, 15).map(z => z.name), ['Glowcap Grotto', 'Echo Narrows', 'Amethyst Deep'])
  const stops = new Set([...Object.keys(quarryLevels), 'village', 'quarryShelf', 'foxShrine', 'frostpeak', 'glowcapGrotto'])
  const connected = new Set(['oldQuarry'])
  for (const [key, route] of Object.entries(quarryRoutes)) {
    if (key !== 'quarrySpur') assert.ok(!(key in millRoutes))
    const live = paths.find(([id]) => id === key)
    if (key === 'marketClimb' || key === 'quarrySpur') {
      assert.equal(live[1].zone, key === 'marketClimb' ? 0 : millLevels.quarryShelf.id)
      assert.ok(live[2].arrival && live[2].zone === quarryLevels.oldQuarry.id)
    } else if (key === 'boulderRun') {
      assert.equal(live[1].zone, quarryLevels.oldQuarry.id)
      assert.equal(live[2].zone, quarryLevels.cuttingFloor.id)
      assert.ok(live[2].arrival && positions.has(live[2].zone))
    } else if (key === 'craneSteps' || key === 'ridgeClimb') {
      const end = key === 'craneSteps' ? 'highCrane' : 'hogbackLedge'
      assert.deepEqual([live[1].zone, live[2].zone], [quarryLevels.oldQuarry.id, quarryLevels[end].id])
      assert.ok(live[2].arrival && positions.has(live[2].zone))
    } else if (['slateStair', 'ridgeTop', 'oreSlide'].includes(key)) {
      assert.deepEqual(live.slice(1).map(o => o.zone), route.map(stop => quarryLevels[stop].id))
      assert.ok(live[2].arrival && positions.has(live[2].zone))
    } else if (['pitDescent', 'lowerCut', 'deepShaft', 'grottoMouth'].includes(key)) {
      assert.deepEqual(live.slice(1).map(o => o.zone), route.map(stop => stop === 'glowcapGrotto' ? 12 : quarryLevels[stop].id))
      assert.ok(live.slice(1).every(o => o.arrival))
      assert.ok(positions.has(quarryLevels.starPit.id))
    } else if (key === 'shrineTrail') {
      assert.deepEqual(live.slice(1).map(o => o.zone), [45, 54])
      assert.deepEqual(route, ['highCrane', 'shrineTrail', 'foxShrine'])
    } else {
      assert.equal(key, 'frostPass')
      assert.equal(live, undefined)
    }
    for (const stop of route) assert.ok(stops.has(stop), stop)
  }
  for (const key of Object.keys(quarryLevels)) assert.ok(!(key in millLevels))
  for (let size = 0; size !== connected.size;) {
    size = connected.size
    for (const route of Object.values(quarryRoutes)) {
      if (route.some(stop => connected.has(stop))) for (const stop of route) connected.add(stop)
    }
  }
  assert.deepEqual(connected, stops)
})

test('Boulder Run reaches the floor and reloads at the starting gate in either direction', () => {
  const p = initial()
  const { oldQuarry: camp, boulderRun: road, cuttingFloor: floor } = quarryLevels
  arrive(p, camp.id, 0, 'marketClimb')
  p.hp = 2
  const gate = exits(camp.id).find(o => o.path === road.path)
  assert.ok(!camp.entrances[road.path].barred)
  crossPath(p, gate)
  assert.deepEqual([p.zone, p.origin], [road.id, camp.id])
  assert.deepEqual(checkpoint(p), [camp.id, 0, road.path])
  const [back, landing] = exits(p.zone, p.origin)
  assert.equal(landing.to, floor.id)
  const restored = restore(structuredClone(p))
  assert.deepEqual([restored.zone, restored.x, restored.s], [camp.id, gate.arrival.x, gate.arrival.s])
  crossPath(p, back)
  assert.equal(p.hp, 2)
  assert.ok(!p.paths[road.path] && !accessible(p, floor.id))
  assert.equal(p.entrance, road.path)
  crossPath(p, gate)
  crossPath(p, landing)
  assert.ok(p.paths.boulderRun && accessible(p, floor.id))
  assert.equal(p.zone, floor.id)
  crossPath(p, exits(p.zone)[0])
  assert.deepEqual([p.zone, p.origin], [road.id, floor.id])
  assert.equal(restore(structuredClone(p)).zone, floor.id)
  crossPath(p, exits(p.zone, p.origin)[1])
  assert.deepEqual([p.zone, p.hp], [camp.id, 2])
})

test('every quarry level is open, and the way to Frostpeak is not', () => {
  for (const area of Object.values(quarryLevels)) assert.ok(!area.planned, area.name)
  assert.ok(quarryLevels.brokenRidge.entrances.frostPass.barred)
})

test('draft quarry levels stay out of play, discovery and saves', () => {
  for (const { id, planned } of Object.values(quarryLevels)) {
    if (!planned) continue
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
