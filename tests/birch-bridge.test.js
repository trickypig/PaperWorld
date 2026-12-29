import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { bridgeFloor, elevation, guard, landing } from '../src/clearings/birch/layout.js'
import { exits } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { foes, initial, points } from '../src/story.js'
import { tuning } from '../src/tuning.js'

const zone = 21
function encounter(x, s) {
  const p = { ...initial(), zone, x, s }
  const [fox] = foes(zone)
  Object.assign(fox, { hp: 3, range: tuning.enemies.fox.range, cd: 0, stun: 0, wind: 0, flash: 0, walked: 0 })
  const world = { items: points(zone), enemies: [fox], spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => { p.cleared[f.id] = true })
  function tick(n, dx = 0, ds = 0, swing = false) {
    for (let j = 0; j < n; j++) battle.tick(0.025, dx, ds, swing)
  }
  return { p, fox, battle, tick }
}

test('the four paths and existing bridge coins keep their save keys', () => {
  assert.deepEqual(exits(zone).map(o => [o.path, o.to, o.x, o.s]), [
    ['cartRoad', 20, -12, 9], ['riverbank', 23, -5, 0], ['lanterns', 1, 12, 9], ['riverRoad', 25, -5.3, 18],
  ])
  assert.deepEqual(points(zone).filter(o => o.type === 'coin').map(o => o.id), ['21coin0', '21coin1', '21coin2'])
  for (const { arrival } of exits(zone)) assert.ok(bridgeFloor(arrival.x, arrival.s))
})

test('rolls cannot skip the rail, but the stairs and dock lead to the chest', () => {
  const { p, tick, battle } = encounter(-1, 9)
  battle.dodge(0, -1)
  tick(15, 0, -1)
  assert.ok(p.s >= 7.4)
  assert.equal(elevation(p.x, p.s), 0)
  Object.assign(p, { x: -5, s: 9 })
  tick(38, 0, -1)
  assert.equal(elevation(p.x, p.s), landing)
  tick(26, 1, 0)
  tick(20, 0, 1)
  const chest = points(zone).find(o => o.type === 'chest')
  assert.ok(Math.hypot(chest.x - p.x, chest.s - p.s) < 0.4)
  assert.equal(elevation(p.x, p.s), landing)
  battle.dodge(0, 1)
  tick(16, 0, 1)
  assert.ok(p.s <= 6.5)
  assert.deepEqual(restore(structuredClone(p)), p)
})

test('the fox pursues on the road, returns on retreat and leaves the lower walk safe', () => {
  const { p, fox, tick } = encounter(-5, 9)
  tick(32)
  assert.ok(fox.x < guard.x - 1)
  tick(38, 0, -1)
  tick(160)
  assert.ok(Math.abs(fox.x - guard.x) < 0.06)
  assert.equal(p.hp, initial().hp)
  assert.equal(fox.wind, 0)
})

test('a defeated bridge guard stays cleared after reload', () => {
  const { p, fox, tick } = encounter(0.6, 9)
  tick(95, 0, 0, true)
  assert.equal(fox.hp, 0)
  assert.equal(restore(structuredClone(p)).cleared['21-0'], true)
})
