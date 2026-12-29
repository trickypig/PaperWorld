import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { scenery } from '../src/world.js'
import { initial, points, zones } from '../src/story.js'
import { itemLooks } from '../src/items.js'
import { passageOn, walkable } from '../src/clearings/layout.js'
import { startBattle } from '../src/battle.js'

test('the miller has solid footing and the treasure has its own plank', () => {
  const p = { ...initial(), zone: 28, x: 6, s: 13 }
  const battle = startBattle(p, { items: points(28), enemies: [] })
  for (let n = 0; n < 20; n++) battle.tick(0.025, -1, 0, false)
  assert.ok(p.x > 4.9)
  assert.ok(!walkable(28, -4, 11.1))
  assert.ok(!walkable(28, -1, 1))
  assert.ok(walkable(28, -1, 4))
  for (let s = 5; s < 14; s += 0.2) assert.ok(walkable(28, -11.5, s))
})

test('both bridges keep feet dry, with the miller across the millrace', () => {
  for (const [i, x, s] of [[27, 3, 4], [28, 6, 9]]) {
    assert.ok(walkable(i, x, s))
    assert.ok(!walkable(i, x - 3, s))
    assert.ok(!walkable(i, x + 3, s))
  }
  const miller = points(28).find(o => o.type === 'miller')
  assert.ok(miller.s > 11 && itemLooks.miller.stays)
})

test('both dioramas and both directions of the cart road draw with or without motion', () => {
  for (const [i, reverse] of [[27, false], [28, false], [passageOn('flourRoad'), false], [passageOn('flourRoad'), true]]) {
    const scene = new Group()
    const draw = scenery(scene, i, reverse)
    for (const reduced of [true, false]) draw(zones[i].length / 2, 0.03, 1, reduced)
    scene.updateMatrixWorld()
    let meshes = 0
    scene.traverse(o => {
      if (!o.isMesh) return
      meshes++
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      o.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
    })
    assert.ok(meshes > 0)
  }
})
