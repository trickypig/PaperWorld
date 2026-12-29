import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { restore } from '../src/game/save.js'
import { initial, points, zones } from '../src/story.js'
import { bridge, roadSigns, villageCoins, villageElevation, villageFloor } from '../src/villageLayout.js'

test('the fingerposts stand clear of both lanes and the deck clears the banks', () => {
  assert.deepEqual(roadSigns.map(o => [o.label, o.direction]), [['Lantern Wood', 1], ['Mosswater Mill', -1]])
  for (const { x, s } of roadSigns) {
    assert.ok(!villageFloor(x, s))
    assert.ok(villageFloor(x, bridge.s))
  }
  assert.ok(bridge.top > 0.068)
  for (const side of [-1, 1]) {
    assert.equal(villageElevation(bridge.x + side * 2, bridge.s), bridge.top)
    assert.equal(villageElevation(bridge.x + side * 3, bridge.s), 0)
  }
})

function walk(x, s) {
  const p = { ...initial(), x, s }
  const items = points(0)
  const battle = startBattle(p, { items, enemies: [] })
  return {
    p,
    go(dx, ds, roll = false) {
      if (roll) battle.dodge(dx, ds)
      for (let i = 0; i < 100; i++) battle.tick(0.033, dx, ds, false)
    },
  }
}

test('the bridge crosses the stream, and rolls cannot cross the bank or the rails', () => {
  const west = walk(-5, bridge.s)
  west.go(-1, 0)
  const chest = points(0).find(o => o.type === 'chest')
  assert.ok(Math.hypot(chest.x - west.p.x, chest.s - west.p.s) < 2.55)
  west.go(1, 0)
  assert.ok(west.p.x > -6)
  const bank = walk(-6, 0)
  bank.go(-1, 0, true)
  assert.ok(bank.p.x > bridge.x + 1.5)
  const rail = walk(bridge.x, bridge.s)
  rail.go(0, 1, true)
  assert.ok(rail.p.s < bridge.s + bridge.width / 2)
})

test('the forge blocks a roll, but the east lane reaches the lost page', () => {
  const forge = walk(5.5, 6)
  forge.go(0, 1, true)
  assert.ok(forge.p.s < 8.6)
  const lane = walk(9.1, 3.4)
  lane.go(0, 1)
  assert.ok(lane.p.s > 14.5)
  const page = points(0).find(o => o.type === 'page')
  assert.ok(villageFloor(page.x, page.s))
  for (let x = page.x; x <= 9.1; x += 0.1) assert.ok(villageFloor(x, page.s))
})

test('village pickups keep their original keys on walkable ground', () => {
  const coins = villageCoins()
  assert.deepEqual(coins.map(o => o.id), Array.from({ length: 15 }, (_, j) =>
    '0coin' + (2 + Math.floor(j / 3)) + '-' + (j % 3)))
  for (const o of [...points(0), ...coins]) assert.ok(villageFloor(o.x, o.s), o.id)
})

test('old village saves enter the square or resume by the gate and new ones keep their exact spot', () => {
  const old = { zone: 0, hp: 4, x: 2, s: 32, check: 11.2, flags: { bram: true, '0chest': true } }
  const p = restore(structuredClone(old))
  assert.deepEqual([p.x, p.s, p.check], [0, 0, 0])
  assert.deepEqual(p.flags, old.flags)
  assert.equal(restore({ ...old, s: 65 }).s, zones[0].length - 3)
  const current = { ...initial(), x: bridge.x, s: bridge.s }
  assert.deepEqual(restore(structuredClone(current)), current)
})
