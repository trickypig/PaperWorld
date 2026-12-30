import test from 'node:test'
import assert from 'node:assert/strict'
import { accessible, arrive, checkpoint, crossPath, initial, mainRoad, onMainRoad, points, progress, zones } from '../src/story.js'
import { exits, leaving, passageOn, positions, walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { sideExit } from '../src/side/exits.js'
import { startRun } from '../src/side/run.js'
import { ledges, loft } from '../src/side/levels/sackLoft/level.js'

const fields = 27, yard = 28, hill = 37, shelf = 38, attic = 39
const reload = p => restore(JSON.parse(JSON.stringify(p)))

function walk(p, to) {
  const from = p.zone, exit = exits(from).find(o => o.to === to)
  assert.ok(exit, 'No path from ' + from + ' to ' + to)
  crossPath(p, exit)
  if (zones[p.zone].passage) {
    // Leaving the game on the road returns the knight to where they set out.
    assert.equal(reload(p).zone, from)
    crossPath(p, exits(p.zone, p.origin)[1])
  }
  assert.equal(p.zone, to)
  assert.ok(accessible(p, to) && p.paths[exit.path])
  assert.deepEqual(reload(p), p)
}

test('the high country is a loop between the fields and the yard, walked either way', () => {
  for (const loop of [[fields, hill, attic, yard, fields, 0], [fields, yard, attic, hill, fields, 0]]) {
    const p = { ...initial(), hp: 2, potions: 0 }
    for (const to of loop) walk(p, to)
    assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
    assert.deepEqual(Object.keys(p.paths).sort(), ['flourRoad', 'hillPasture', 'loftStairs', 'quarryShelf', 'westBridge'])
  }
  assert.equal(passageOn('quarryShelf'), shelf)
})

test('every new way out is on open ground and stays quiet until the knight turns around', () => {
  for (const [zone, path] of [[fields, 'hillPasture'], [hill, 'hillPasture'], [hill, 'quarryShelf'], [yard, 'loftStairs']]) {
    const exit = exits(zone).find(o => o.path === path), { arrival } = exit
    assert.ok(walkable(zone, exit.x, exit.s) && walkable(zone, arrival.x, arrival.s), zone + ' ' + path)
    const p = { x: arrival.x, s: arrival.s, entrance: path }
    const offered = angle => exits(zone).filter(o => leaving(p, o, angle)).map(o => o.path)
    assert.deepEqual(offered(arrival.angle), [])
    assert.deepEqual(offered(arrival.angle + Math.PI), [path])
  }
})

test('Sack Loft stays off the campaign road', () => {
  assert.ok(!onMainRoad(attic) && !mainRoad.includes(attic))
  const p = initial()
  assert.ok(!accessible(p, attic))
  walk(p, fields)
  walk(p, yard)
  walk(p, attic)
  assert.equal(p.unlocked, 0)
  assert.ok(!points(attic).some(o => o.type === 'gate'))
})

test('the loft starts at the end the knight came in by, and is left from either end', () => {
  const p = initial(), out = s => sideExit(p.zone, s)?.path
  arrive(p, attic, 0, 'quarryShelf')
  assert.equal(p.check, 0)
  arrive(p, attic, 0, 'loftStairs')
  assert.equal(p.check, loft.end)
  // Nothing is offered on arrival, in the middle, or in areas without paths.
  for (const s of [0, loft.bell.x, loft.end]) assert.equal(out(s), undefined)
  assert.equal(out(-2), 'quarryShelf')
  assert.equal(out(loft.end + 1.6), 'loftStairs')
  for (const zone of [18, 13]) assert.equal(sideExit(zone, -2), undefined)
})

test('map travel to the loft uses a way in that the knight has found', () => {
  const p = initial()
  p.paths.loftStairs = true
  arrive(p, attic)
  assert.deepEqual([p.entrance, p.check], ['loftStairs', loft.end])
})

test('a fall in the loft returns to the last end reached, and the middle is no checkpoint', () => {
  for (const [entrance, from, to] of [['quarryShelf', 0, loft.end], ['loftStairs', loft.end, 0]]) {
    const p = initial()
    arrive(p, attic, 0, entrance)
    arrive(p, ...checkpoint(p))
    assert.equal(p.check, from)
    const run = startRun(loft, { check: from }), { player } = run
    const land = ({ x, y }) => {
      Object.assign(player, { x, y: y + 0.01, vy: 0, floor: null })
      for (let i = 0; i < 12; i++) run.step(1 / 120, 0, false, false)
    }
    for (const ledge of ledges.slice(1, -1)) {
      land(ledge)
      assert.equal(player.check, from)
    }
    land(to ? ledges.at(-1) : ledges[0])
    assert.equal(player.check, to)
  }
  // Saves from before the loft was widened wake at the nearer end.
  for (const [check, x] of [[0, 0], [39.1, loft.end], [60.4, loft.end], [63, loft.end]])
    assert.equal(startRun(loft, { check }).player.x, x)
})

test('the bell is still the goal of the loft, and afterwards both ends are named', () => {
  const p = initial()
  arrive(p, attic, 0, 'quarryShelf')
  assert.equal(progress(p)[2], 'bell')
  p.flags[attic + 'bell'] = true
  assert.deepEqual(progress(p).slice(1), ['Left to Quarry Shelf · Right to Mill Yard', null])
})

test('the map places the hill above the fields and the loft above the yard', () => {
  for (const [top, bottom] of [[hill, fields], [attic, yard]]) {
    const [x, y] = positions.get(bottom)
    assert.deepEqual(positions.get(top), [x, y - 2])
  }
})
