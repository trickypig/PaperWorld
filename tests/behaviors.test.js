import test from 'node:test'
import assert from 'node:assert/strict'
import { behaviors } from '../src/behaviors/index.js'
import { zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'

test('every enemy placed in an area has stats and a behavior', () => {
  for (const zone of zones) {
    for (const type of [...zone.enemies, zone.boss].filter(Boolean)) {
      assert.ok(tuning.enemies[type], zone.name + ' ' + type + ' needs stats')
      assert.ok(behaviors[type], zone.name + ' ' + type + ' needs a behavior')
    }
  }
  assert.deepEqual(Object.keys(behaviors).sort(), Object.keys(tuning.enemies).sort())
  for (const [type, behavior] of Object.entries(behaviors))
    assert.ok(behavior.patrol || (behavior.prepare && (behavior.strike || behavior.busy)), type)
})
