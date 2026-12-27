import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { startBattle } from '../src/battle.js'
import { difficulties, minWindup, setDifficulty } from '../src/difficulty.js'
import { initial } from '../src/story.js'
import { tuning, enemyHealth } from '../src/tuning.js'

const base = structuredClone(tuning)
const at = (name) => {
  setDifficulty(name)
  return structuredClone(tuning)
}
const shape = (o) => Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? shape(v) : typeof v])
afterEach(() => setDifficulty('easy'))

test('Easy restores the base numbers after any other level, and unknown levels play as Normal', () => {
  const normal = at('normal')
  for (const [name, expected] of [['easy', base], ['normal', normal], [undefined, normal], ['toString', normal]]) {
    setDifficulty('hard')
    assert.notDeepEqual(tuning, expected)
    assert.deepEqual(at(name), expected)
  }
  assert.equal(initial().difficulty, 'normal')
})

test('presets only change values that exist, in the objects other modules already hold', () => {
  const { king } = tuning.enemies, { rockfall } = king
  for (const name of Object.keys(difficulties)) assert.deepEqual(shape(at(name)), shape(base), name)
  assert.equal(tuning.enemies.king, king)
  assert.equal(king.rockfall, rockfall)
})

test('every enemy gets tougher, faster and less generous from Easy to Hard', () => {
  const [easy, normal, hard] = ['easy', 'normal', 'hard'].map(at)
  for (const type of Object.keys(base.enemies)) {
    const [e, n, h] = [easy, normal, hard].map((t) => t.enemies[type])
    // Bats reach the shortest allowed warning on Normal.
    assert.ok(e.windup > n.windup && n.windup >= h.windup, type)
    assert.ok((e.damage ?? 0) <= (n.damage ?? 0) && (n.damage ?? 0) <= (h.damage ?? 0), type)
    assert.ok(e.gold >= n.gold && n.gold > h.gold, type)
    if (n.speed) assert.ok(e.speed < n.speed && n.speed < h.speed, type)
    for (const windup of [h.windup, h.web?.windup, h.volley?.windup, h.rockfall?.fallTime])
      if (windup !== undefined) assert.ok(windup >= minWindup - 1e-9, type)
    const health = Object.keys(difficulties).map((name) => {
      setDifficulty(name)
      return enemyHealth(type, 9)
    })
    assert.ok(health[0] < health[1] && health[1] < health[2], type)
    assert.ok(health.every(Number.isInteger))
  }
})

test('combat uses the chosen warning time and damage', () => {
  for (const [name, hearts] of [['easy', 3], ['normal', 3], ['hard', 2]]) {
    setDifficulty(name)
    const { windup } = tuning.enemies.crab
    const p = { ...initial(), zone: 12, x: 0, s: 14 }
    const crab = { type: 'crab', x: 0, s: 16, hp: 30, max: 30, range: 2.85, cd: 0, wind: 0, stun: 0, flash: 0, walked: 0 }
    const battle = startBattle(p, { enemies: [crab], items: [], spark() {}, hurt() {}, shot: () => new Object3D() })
    battle.tick(1 / 60, 0, 0, false)
    assert.equal(crab.wind, windup)
    for (let t = 0; t < windup + 0.03; t += 1 / 60) battle.tick(1 / 60, 0, 0, false)
    assert.equal(p.hp, hearts, name)
  }
})
