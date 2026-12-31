import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { behaviors } from '../src/behaviors/index.js'
import { sideFoes } from '../src/side/foes/index.js'
import { looks, makeEnemy } from '../src/looks/index.js'
import { zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'

test('every enemy placed in an area has stats, a behavior and a look', () => {
  for (const zone of zones) {
    for (const type of [...zone.enemies, zone.boss].filter(Boolean)) {
      assert.ok(tuning.enemies[type], zone.name + ' ' + type + ' needs stats')
      assert.ok((zone.sideView ? sideFoes : behaviors)[type], zone.name + ' ' + type + ' needs a behavior')
      assert.ok(looks[type], zone.name + ' ' + type + ' needs a look')
    }
  }
  // Some creatures only appear side-on.
  assert.deepEqual([...new Set([...Object.keys(behaviors), ...Object.keys(sideFoes)])].sort(), Object.keys(tuning.enemies).sort())
  for (const [type, behavior] of Object.entries(behaviors))
    assert.ok(behavior.patrol || (behavior.prepare && (behavior.strike || behavior.busy)), type)
})

test('every enemy can be built and drawn while idle, warning and hurt', () => {
  assert.deepEqual(Object.keys(looks).sort(), Object.keys(tuning.enemies).sort())
  for (const type of Object.keys(looks)) {
    const p = { x: 0, s: 10 }
    const f = { type, x: 1, s: 14, hp: 5, wind: 0, flash: 0, walked: 0, aim: 0, side: 1, span: 3, flight: 0, y: 4 }
    Object.assign(f, makeEnemy(new Group(), type, 2))
    assert.equal(!f.ring, f.look.warning === 'none', type)
    for (const wind of [0, 0.2]) {
      Object.assign(f, { wind, flash: wind })
      f.walk(f, 1 / 60, 1, false)
      assert.ok(Number.isFinite(f.look.face?.(f, p) ?? 0), type)
      if (f.ring) assert.equal(typeof (f.look.placeWarning?.(f, f.ring, 12) ?? true), 'boolean', type)
      assert.ok(f.shape.position.toArray().every(Number.isFinite), type)
    }
  }
})
