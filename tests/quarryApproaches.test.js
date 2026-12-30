import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { arrive, checkpoint, crossPath, initial, progress, zones } from '../src/story.js'
import { exits, leaving, walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { passageRoad } from '../src/passageRoad.js'
import { makeEnemy } from '../src/looks/index.js'
import { pebblePelt, rumbleRoll } from '../src/behaviors/quarry.js'
import { tuning } from '../src/tuning.js'

test('north through the market and back without opening camp', () => {
  const p = initial(), north = exits(0).find(o => o.path === 'marketClimb')
  assert.ok(walkable(0, north.x, north.s) && leaving(north, north, Math.PI))
  crossPath(p, north)
  assert.equal(p.zone, 48)
  assert.match(progress(p)[1], /closed camp gate/)
  const doors = exits(p.zone, p.origin)
  assert.equal(doors.length, 1)
  crossPath(p, doors[0])
  assert.equal(p.zone, 0)
  assert.ok(walkable(0, p.x, p.s))
  assert.deepEqual(p.paths, {})
})

test('the spur returns to the same shelf junction from either direction, even after reload', () => {
  for (const from of [37, 39]) {
    const p = initial()
    arrive(p, from)
    crossPath(p, exits(from).find(o => o.path === 'quarryShelf'))
    const [back, onward, spur] = exits(p.zone, p.origin)
    assert.equal(back.to, from)
    assert.equal(spur.dx, from === 37 ? 1 : -1)
    assert.ok(leaving(spur, spur, spur.dx * Math.PI / 2))
    crossPath(p, spur)
    assert.equal(p.zone, 49)
    const saved = restore(structuredClone(p))
    const doors = exits(p.zone, p.origin)
    assert.equal(doors.length, 1)
    crossPath(p, doors[0])
    for (const knight of [saved, p]) {
      assert.equal(knight.zone, 38)
      assert.equal(knight.origin, from)
      assert.equal(knight.x, spur.arrival.x)
      assert.equal(knight.s, 46)
      assert.deepEqual(checkpoint(knight), [from, 0, 'quarryShelf'])
      assert.deepEqual(knight.paths, {})
      crossPath(knight, onward)
      assert.equal(knight.zone, onward.to)
      assert.deepEqual(knight.paths, { quarryShelf: true })
    }
  }
})

test('both roads and all quarry attack models draw with finite transforms', () => {
  for (const id of [48, 49]) {
    const scene = new Group(), area = zones[id].passage
    const draw = passageRoad(scene, area, false)
    for (const s of [4, 42, area.length]) draw(s, 0.03, 0, false)
    for (const type of ['pebblePelt', 'rumbleRoll']) {
      assert.ok(area.foes.some(([kind]) => kind === type))
      const f = { ...makeEnemy(scene, type, tuning.enemies[type].range), type, x: 0, s: 1,
        lob: { age: 0.4, x: 2, s: 4, y: 0.5 }, charge: { length: 3 }, wind: 0.4 }
      f.walk(f, 0.03, 1, false)
      f.drawEffects?.(f, { active: true })
      assert.ok(f.look.placeWarning(f, f.ring))
    }
    scene.updateMatrixWorld()
    scene.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
})

test('a lob lands at release coordinates and permits a sidestep or dodge', () => {
  for (const [x, safe, hits] of [[0, 0, 1], [2, 0, 0], [0, 1, 0]]) {
    let count = 0
    const arena = { p: { x: 0, s: 3 }, world: { elevation: () => 0, spark() {} },
      damage: () => count++, hero: { safe } }
    const f = { type: 'pebblePelt', range: tuning.enemies.pebblePelt.range }
    pebblePelt.strike(f, 6, arena)
    arena.p.x = x
    pebblePelt.busy(f, 0.3, arena)
    assert.equal(count, 0)
    pebblePelt.busy(f, 0.7, arena)
    assert.equal(count, hits)
    assert.ok(f.cd > 0 && !f.lob)
  }
})

test('a roll commits to a downhill line and rests at the wall', () => {
  let hits = 0
  const arena = { p: { x: 2, s: 4 }, hero: {}, damage: () => hits++, world: { spark() {} },
    move(o, x, s) { o.x = Math.min(3, x); o.s = s } }
  const f = { type: 'rumbleRoll', range: 9, x: 0, s: 8 }
  assert.ok(rumbleRoll.prepare(f, 4.5, 0.02, arena))
  assert.ok(f.wind > 0 && f.charge.s < 0)
  for (let i = 0; i < 100; i++) rumbleRoll.busy(f, 0.02, arena)
  assert.ok(f.x > 2.9 && f.x <= 3 && f.charge.rest > 0)
  assert.equal(hits, 1)
  rumbleRoll.busy(f, 3, arena)
  assert.equal(f.charge, null)
})
