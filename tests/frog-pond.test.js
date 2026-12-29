import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { initial, points, zones } from '../src/story.js'
import { restore } from '../src/game/save.js'
import { clearingScenery } from '../src/clearings/scenery.js'
import { canStand, heart } from '../src/clearings/pool/layout.js'
import { visit } from '../src/clearings/pool/visit.js'

test('the adventure uses the pond, keeping its original coin keys and a separate heart', () => {
  const items = points(23)
  assert.deepEqual(items.filter(o => o.type === 'coin').map(o => o.id), ['23coin0', '23coin1', '23coin2'])
  assert.equal(items.find(o => o.type === 'heartPiece').id, '23heartPiece')
  const p = { ...initial(), zone: 23, x: 0, s: 9 }
  const battle = startBattle(p, { items, enemies: [] })
  const scene = new Group()
  const draw = clearingScenery(scene, p.zone, zones[p.zone].clearing)
  const tick = () => {
    battle.tick(0.03, 0, 0, false)
    draw(p.s, 0.03, p.x, false, battle.hero)
  }
  tick()
  const turtles = scene.getObjectsByProperty('name', 'turtle')
  assert.equal(turtles.length, 3)
  assert.ok(turtles.every(o => !o.visible))
  for (let i = 0; i < 220; i++) tick()
  assert.ok(turtles.every(o => o.visible))
  assert.deepEqual(p.flags, {})
  battle.jump()
  tick()
  assert.ok(battle.hero.height > 0)
  assert.equal(battle.hero.quiet, 0)
  for (let i = 0; i < 40; i++) tick()
  assert.equal(battle.hero.height, 0)
  assert.ok(turtles.every(o => !o.visible))
  assert.equal(startBattle(initial(), { items: [], enemies: [] }).jump, undefined)
})

test('a save inside a new birch returns to the same entrance without refilling supplies', () => {
  const p = restore({ ...initial(), zone: 23, x: -6.8, s: 16.8, entrance: 'orchardLane',
    flags: { '23coin0': true }, hp: 2, potions: 0 })
  assert.deepEqual([p.x, p.s, p.hp, p.potions], [-8.5, 9, 2, 0])
  assert.equal(p.flags['23coin0'], true)
  const bank = { ...p, x: 4, s: 3.5 }
  assert.deepEqual(restore(structuredClone(bank)), bank)
})

test('the three approaches and the heart are accessible on foot without entering deep water', () => {
  for (const x of [-12, -8.5, 8.5, 12]) assert.ok(canStand(x, 9))
  for (let x = -12; x <= 12; x += 0.25) assert.ok(canStand(x, 9))
  for (let s = 3; s <= 18; s += 0.25) assert.ok(canStand(-5, s))
  for (let x = -5; x < heart.x; x += 0.25) assert.ok(canStand(x, 3))
  assert.ok(canStand(heart.x, heart.s))
  assert.ok(!canStand(2, 7))
  assert.ok(!canStand(2, 11))
  assert.ok(!canStand(13, 9))
  assert.ok(!canStand(-9, 14))
})

test('a jump lands on the crossing and cannot carry the knight into deep water', () => {
  const { move, jump, p } = visit()
  for (let i = 0; i < 22; i++) move(0.05, 1, 0)
  jump()
  move(0.05, 0, 1)
  assert.ok(p.height > 0)
  for (let i = 0; i < 20; i++) move(0.05, 0, 1)
  assert.equal(p.height, 0)
  assert.ok(p.s <= 10.1 && p.s >= 9.8)
  assert.ok(canStand(p.x, p.s))
})

test('waiting is interrupted by jumping or walking and never awards the heart', () => {
  const { move, jump, p } = visit()
  for (let i = 0; i < 150; i++) move(0.05, 0, 0)
  assert.ok(p.quiet > 7)
  assert.equal(p.claimed, false)
  jump()
  move(0.05, 0, 0)
  assert.equal(p.quiet, 0)
  for (let i = 0; i < 30; i++) move(0.05, 0, 0)
  assert.ok(p.quiet > 0)
  move(0.05, 1, 0)
  assert.equal(p.quiet, 0)
})

test('the reed bed awards a single piece and remembers the claim on a fresh visit', () => {
  const { move, p } = visit()
  for (let i = 0; i < 22; i++) move(0.05, 0, -1)
  for (let i = 0; i < 30; i++) move(0.05, 1, 0)
  assert.equal(p.claimed, true)
  assert.equal(visit(p.claimed).p.claimed, true)
})
