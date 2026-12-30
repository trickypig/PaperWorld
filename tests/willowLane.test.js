import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { scenery } from '../src/world.js'
import { accessible, arrive, crossPath, foes, initial, points, roadCoins, zones } from '../src/story.js'
import { exits, leaving, walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'

test('Willow Lane has safe endpoints, stable pickups and a retreat to either bank', () => {
  const { length } = zones[34]
  for (const from of [27, 35]) {
    const p = { ...initial(), hp: 2, potions: 0 }
    arrive(p, from)
    const way = points(from).find(o => o.path === 'willowLane')
    crossPath(p, way)
    assert.equal(p.zone, 34)
    const [back, ahead] = exits(34, p.origin)
    assert.ok(leaving(p, back, 0))
    assert.ok(foes(34, from).every(f => f.s > 15 && f.s < length - 15))
    assert.equal(restore({ ...p, s: 30 }).zone, from)
    const retreat = structuredClone(p)
    crossPath(retreat, back)
    assert.ok(!retreat.paths.willowLane && !accessible(retreat, ahead.to))
    crossPath(p, ahead)
    assert.ok(p.paths.willowLane && accessible(p, ahead.to))
    assert.deepEqual([p.zone, p.unlocked, p.hp, p.potions], [ahead.to, 0, 2, 0])
    assert.ok(walkable(p.zone, p.x, p.s))
    const draw = scenery(new Group(), 34, from === 35)
    for (const s of [1, 37, length - 1]) draw(s, 0.033, 0, s === 37)
  }
  for (const list of [foes, roadCoins]) {
    const back = list(34, 35)
    list(34, 27).forEach(({ id, s, x }, i) => {
      assert.equal(back[i].id, id)
      assert.equal(back[i].s, length - s)
      assert.equal(back[i].x, -x)
    })
  }
})

test('the paper boats sail away from the pond, toward Wheatfields', () => {
  const root = new Group(), draw = scenery(root, 34)
  const boats = () => root.getObjectByName('boats').children.map(o => -o.position.z)
  draw(40, 0.05, 0, false)
  const before = boats()
  draw(40, 0.05, 0, false)
  // One may start again from the pond between the two frames.
  const back = boats().filter((s, i) => s < before[i])
  assert.ok(before.length > 9 && back.length >= before.length - 1)
})
