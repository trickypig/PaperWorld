import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { quarryShelf as area } from '../src/passages/quarryShelf/area.js'
import { shelf } from '../src/passages/quarryShelf/scenery.js'
import { rise } from '../src/passages.js'
import { roadsides } from '../src/passageScenery.js'
import { passageRoad } from '../src/passageRoad.js'

test('the shelf runs down from the hill to the loading window, level at both ends', () => {
  const end = rise(area, area.length)
  assert.ok(end < -3)
  for (const s of [0, 5, 10]) {
    assert.ok(Math.abs(rise(area, s)) < 1e-9)
    assert.ok(Math.abs(rise(area, area.length - s) - end) < 1e-9)
  }
  for (let s = 0; s < area.length; s++) assert.ok(rise(area, s + 1) <= rise(area, s))
})

test('both ends are safe to turn around in, and a stone guard holds the narrow part', () => {
  for (const [type, x, s] of area.foes) {
    assert.ok(s > 17 && s < area.length - 17, type)
    assert.ok(Math.abs(x) < area.width - 0.73, type)
  }
  assert.equal(area.foes.filter(([type]) => type === 'stone').length, 1)
})

test('the knight walks on level ground between a rock wall and a drop', () => {
  for (let s = 0; s <= area.length; s += 2) {
    for (let off = -5.5; off <= 5.5; off += 0.5) assert.ok(Math.abs(shelf.land(area, off, s) - rise(area, s)) < 1e-9)
    if (s < 20 || s > area.length - 14) continue
    assert.ok(shelf.land(area, -14, s) < rise(area, s) - 4)
    if (Math.abs(s - shelf.spur) > 7) assert.ok(shelf.land(area, 11, s) > rise(area, s) + 3)
  }
  // The way to the Old Quarry leaves a gap in the wall.
  assert.ok(shelf.land(area, 9, shelf.spur) < rise(area, shelf.spur) + 1.5)
})

test('the shelf draws in both directions, with and without motion', () => {
  roadsides.shelf = shelf
  for (const turned of [false, true]) {
    const scene = new Group(), draw = passageRoad(scene, area, turned)
    for (const reduced of [true, false]) for (const s of [2, 46, 90]) draw(s, 0.03, 0, reduced)
    scene.updateMatrixWorld()
    let meshes = 0
    scene.traverse(o => {
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if (o.isMesh) meshes++
    })
    assert.ok(meshes > 10)
  }
})
