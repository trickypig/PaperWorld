import assert from 'node:assert/strict'
import test from 'node:test'
import { mapLinks, paths, positions } from '../src/clearings/layout.js'
import { atlas, currentRegion, openPlaces, regionOf, routes } from '../src/game/map/atlas.js'
import { accessible, bossFlag, initial, mainRoad, mapOrder, zones } from '../src/story.js'

test('every travel stop is on exactly one sheet, with the old story in play order', () => {
  const all = Object.values(atlas).flatMap(area => area.places)
  assert.equal(all.length, new Set(all).size)
  assert.deepEqual(new Set(all), new Set(mapOrder))
  assert.deepEqual(atlas.road.places.filter(i => zones[i].from === undefined),
    mainRoad.filter(i => !positions.has(i)))
  assert.deepEqual(atlas.road.places.filter(i => zones[i].from !== undefined), [9, 10, 11])
  for (const i of all) assert.ok(!zones[i].planned && !zones[i].passage)
  for (const i of positions.keys()) assert.ok(['mill', 'valley', 'quarry', 'reedlands', 'frostpeak'].includes(regionOf(i)))
})

test('regional crops preserve the geography and every discovered route, including border crossings', () => {
  const p = initial()
  assert.deepEqual(routes(p), [])
  p.paths = Object.fromEntries(paths.map(([key]) => [key, true]))
  const drawn = routes(p)
  assert.deepEqual(drawn.map(([key]) => key).sort(), ['boughSteps', 'fieldGate', 'grottoMouth', 'lowerBridge', 'mapleAscent', 'marketClimb', 'quarrySpur', 'shrineTrail', 'southSteps', 'westBridge'])
  for (const key of ['valley', 'mill', 'quarry', 'reedlands', 'frostpeak']) {
    const { points } = atlas[key].grid
    for (const [i, [x, y]] of points) {
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
      for (const [j, [u, v]] of points) {
        const [a, b] = positions.get(i), [c, d] = positions.get(j)
        assert.equal(Math.sign(x - u), Math.sign(a - c))
        assert.equal(Math.sign(y - v), Math.sign(b - d))
      }
    }
    for (const link of routes(p, key)) {
      assert.ok(points.has(link[1]))
      if (typeof link[2] === 'number') {
        assert.ok(points.has(link[2]))
        drawn.push(link)
      } else {
        assert.ok(atlas[key].linkedGrid.points.has(link[2]))
      }
    }
  }
  const keys = list => list.map(([name]) => name).sort()
  assert.deepEqual(keys(drawn), keys(mapLinks(p)))
})

test('each walked crossing links both local maps to one another from the correct stops', () => {
  for (const [path, from, a, to, b] of [
    ['westBridge', 'valley', 0, 'mill', 27],
    ['marketClimb', 'valley', 0, 'quarry', 42],
    ['quarrySpur', 'mill', 37, 'quarry', 42],
    ['mapleAscent', 'valley', 54, 'frostpeak', 67],
    ['boughSteps', 'valley', 54, 'frostpeak', 69],
    ['shrineTrail', 'quarry', 45, 'valley', 54],
    ['grottoMouth', 'quarry', 46, 'caves', 12],
    ['southSteps', 'valley', 0, 'reedlands', 57],
    ['lowerBridge', 'reedlands', 60, 'valley', 1],
  ]) {
    const p = initial()
    p.marks = { [a]: true, [b]: true }
    assert.deepEqual(routes(p, from), [])
    assert.deepEqual(routes(p, to), [])
    p.paths[path] = true
    assert.deepEqual(routes(p, from), [[path, a, to]])
    assert.deepEqual(routes(p, to), [[path, b, from]])
    assert.deepEqual(routes(p), [[path, from, to]])
  }
})

test('Mosswater shows the Grinding Floor connections as both ends become known', () => {
  const yard = 28, loft = 39, floor = 40, gears = 41
  const p = initial()
  p.marks = { [floor]: true, [gears]: true }
  p.paths.millChute = true
  assert.deepEqual(routes(p, 'mill'), [['millChute', floor, gears]])

  p.marks[loft] = true
  p.marks[yard] = true
  assert.deepEqual(routes(p, 'mill').sort(), [
    ['hoist', loft, floor],
    ['loadingDock', yard, floor],
    ['millChute', floor, gears],
  ])
  assert.deepEqual(p.paths, { millChute: true })
  assert.deepEqual(routes(p), [])
})

test('the spillway and roads mark a region without becoming fast travel destinations', () => {
  const p = { ...initial(), zone: 18, entrance: 'spillway' }
  assert.equal(currentRegion(p), 'mill')
  assert.equal(accessible(p, 18), false)
  assert.equal(openPlaces(p, atlas.road), 0)
  assert.equal(currentRegion({ ...p, entrance: null }), 'road')
  assert.equal(currentRegion({ ...p, zone: 48, origin: 0 }), 'valley')
  assert.equal(currentRegion({ ...p, zone: 48, origin: 42 }), 'quarry')
  assert.equal(currentRegion({ ...p, zone: 49, origin: 38, branchOrigin: 39 }), 'mill')
  assert.equal(currentRegion({ ...p, zone: 38, origin: 37, joined: { zone: 42 } }), 'quarry')
})

test('the counts follow old saves, side trails and boss unlocks independently', () => {
  const p = { ...initial(), zone: 9, unlocked: 1, marks: { 9: true, 28: true } }
  assert.equal(currentRegion(p), 'road')
  assert.equal(openPlaces(p, atlas.road), 1)
  assert.equal(openPlaces(p, atlas.valley), 2)
  assert.equal(openPlaces(p, atlas.mill), 1)
  assert.equal(openPlaces(p, atlas.caves), 0)
  p.flags[bossFlag('heron')] = true
  assert.equal(openPlaces(p, atlas.caves), 1)
  assert.equal(openPlaces(p, atlas.clouds), 0)
  p.flags[bossFlag('king')] = true
  assert.equal(openPlaces(p, atlas.clouds), 1)
})
