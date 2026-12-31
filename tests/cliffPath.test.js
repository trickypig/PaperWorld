import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { cliffPath } from '../src/clearings/cliffPath.js'
import { quarryRim, shadedCut } from '../src/clearings/starPit/approaches.js'
import { approachScenery } from '../src/clearings/starPit/approachScenery.js'

// Straight up a slope, railed for part of the right side, with a crack to jump and a bay on the left.
const path = cliffPath({ sections: [[0, 0, 0, 3], [20, 0, 4, 3]], rails: [[1, 4, 10]], cracks: [[12, 14]], bays: [[-1, 7]] })

test('the path climbs between its sections and breaks at a crack', () => {
  assert.equal(path.length, 20)
  assert.deepEqual(path.section(10), [10, 0, 2, 3])
  assert.equal(path.elevation(1, 5), 1)
  assert.ok(path.floor(0, 10) && path.floor(2.9, 10) && !path.floor(3.1, 10))
  assert.ok(path.broken(13) && !path.floor(0, 13))
  // A margin keeps clear of the sides, the crack and both ends.
  assert.ok(!path.floor(2.5, 10, 1) && !path.floor(0, 11.5, 1) && !path.floor(0, 0.5, 1))
})

test('a brink is railed or open', () => {
  assert.equal(path.brink(0, 7), null)
  assert.equal(path.brink(3.2, 7), 'rail')
  assert.equal(path.brink(3.2, 11), 'open')
  assert.equal(path.brink(0, 13), 'open')
  assert.equal(path.brink(-4.6, 7), 'rail')
  // The bay is railed on its short sides, too.
  assert.equal(path.brink(-4, 8.4), 'rail')
  assert.equal(path.brink(-3.2, 11), 'open')
  // The gate or lintel at either end stops a charge.
  assert.equal(path.brink(0, -0.2), 'rail')
  assert.equal(path.brink(0, 20.2), 'rail')
})

test('a bay widens the path and holds the knight', () => {
  assert.ok(path.floor(-4.2, 7) && !path.floor(-4.2, 9))
  assert.ok(path.guarded({ x: -4.2, s: 7 }, -4.8, 7) && path.guarded({ x: -4.2, s: 7 }, -4.2, 8.4))
  assert.ok(!path.guarded({ x: -4.2, s: 7 }, -2, 7))
  assert.ok(!path.guarded({ x: -2.8, s: 10 }, -3.2, 10))
})

test('a railing holds the knight on its own side of the path only', () => {
  assert.ok(path.guarded({ x: 2, s: 7 }, 2.9, 7))
  assert.ok(!path.guarded({ x: 2, s: 11 }, 2.9, 11))
  assert.ok(!path.guarded({ x: 2.6, s: 7 }, 2, 7))
})

test('the trails into the Star Pit draw on the shared path', () => {
  for (const area of [quarryRim, shadedCut]) {
    const scene = new Group(), draw = approachScenery(scene, area)
    draw(20, 0.1, 0, false, {})
    scene.traverse(o => { if (o.isMesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), area.name) })
  }
})
