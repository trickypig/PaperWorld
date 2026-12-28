import test from 'node:test'
import assert from 'node:assert/strict'
import { restore } from '../src/game/save.js'
import { initial, zones } from '../src/story.js'

test('saves that cannot be played are rejected', () => {
  const broken = [null, 5, {}, { zone: zones.length }, { hp: 0 }, { hp: undefined }, { flags: null }, { x: null }, { s: NaN }]
  for (const change of broken)
    assert.equal(restore(change && typeof change === 'object' && Object.keys(change).length ? { ...initial(), ...change } : change), null)
})

test('a current save loads unchanged', () => {
  const save = { ...initial(), zone: 4, s: 20, coins: 31, difficulty: 'hard', flags: { bram: true } }
  assert.deepEqual(restore(structuredClone(save)), save)
})

test('older saves gain missing fields, keep their balance and keep their first ember', () => {
  const save = { zone: 9, x: 0, s: 5, hp: 3, xp: 40, flags: { '9ember': true, bell: true } }
  assert.deepEqual(restore(save), {
    ...initial(), zone: 9, s: 5, hp: 3, xp: 40, difficulty: 'easy', flags: { '9ember0': true, bell: true },
  })
})

test('saves from when levels added hearts keep their upgrades and lose only the extra hearts', () => {
  const save = { ...initial(), xp: 2500, hp: 10, hearts: 3, damage: 5 }
  assert.deepEqual(restore(structuredClone(save)), { ...save, hp: 8 })
  assert.equal(restore({ ...save, hp: 6 }).hp, 6)
})
