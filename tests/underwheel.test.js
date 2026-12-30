import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { arrive, accessible, crossPath, foes, initial, points, progress } from '../src/story.js'
import { mapLinks, walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { underwheelScenery } from '../src/clearings/underwheel/scenery.js'
import { underwheel } from '../src/clearings/underwheel/area.js'

test('the Underwheel has safe landings on both routes and crabs away from the stairs', () => {
  const draw = underwheelScenery(new Group())
  const p = initial()
  const yard = points(28).find(o => o.path === 'waterside')
  assert.ok(!points(28).some(o => o.type === 'chest'))
  assert.ok(yard.x < -9 && yard.s >= 14 && yard.ds === 1 && yard.arrival.s < yard.s)
  for (let s = 5; s <= yard.s; s += 0.1) assert.ok(walkable(28, yard.x, s))
  assert.ok(!walkable(28, yard.x, yard.s + 0.5))
  for (const entrance of ['waterside', 'paddleLanding', 'maintenanceTunnel']) {
    arrive(p, 36, 0, entrance)
    assert.ok(walkable(36, p.x, p.s) && !underwheel.defends(p.x, p.s))
    assert.deepEqual(restore(structuredClone(p)), p)
    draw(p.s, 0.033, p.x, false, {}, p)
  }
  for (const f of foes(36)) assert.ok(f.type === 'crab' && underwheel.defends(f.x, f.s) && walkable(36, f.x, f.s))
  draw(16, 0.033, -10, true, {}, p)
})

test('a round trip via the spillway leaves campaign discovery and bell progress alone', () => {
  for (const reverse of [true, false]) {
    const p = { ...initial(), hp: 2, potions: 0 }
    arrive(p, reverse ? 28 : 35)
    const step = to => {
      crossPath(p, points(p.zone).find(o => o.to === to))
      assert.equal(p.zone, to)
      assert.deepEqual(restore(structuredClone(p)), p)
      assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
    }
    if (reverse) step(36)
    step(18)
    assert.equal(p.check, reverse ? 46 : 0)
    assert.equal(progress(p)[2], 'bell')
    assert.ok(!accessible(p, 18) && !accessible(p, 3))
    p.flags.spillwayPlank = true
    assert.ok(!progress(p)[2])
    step(reverse ? 35 : 36)
    assert.ok(mapLinks(p).some(([id]) => id === 'spillway'))
    step(18)
    step(reverse ? 36 : 35)
    arrive(p, 18)
    assert.ok(accessible(p, 18))
    assert.equal(progress(p)[2], 'bell')
    p.flags['18bell'] = true
    assert.equal(progress(p)[2], 'gate')
  }
})
