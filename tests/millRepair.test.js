import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { restore } from '../src/game/save.js'
import { cutSash, freed, repaired } from '../src/millRepair.js'
import { initial } from '../src/story.js'

const reload = p => restore(JSON.parse(JSON.stringify(p)))

test('the repair pays once and survives a reload', () => {
  const p = initial()
  assert.equal(repaired(p), false)
  assert.equal(cutSash(p), 25)
  const again = reload(p)
  assert.ok(repaired(again))
  assert.equal(cutSash(again), 0)
  assert.equal(again.coins, 25)
  assert.deepEqual(again.flags, { millRepair: true })
  assert.equal(again.unlocked, 0)
  assert.equal(freed(25), 'The sash comes free  ·  25 gold')
})
