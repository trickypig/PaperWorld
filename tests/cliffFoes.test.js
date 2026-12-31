import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { behaviors } from '../src/behaviors/index.js'
import * as shared from '../src/behaviors/shared.js'
import { arrive, foes, initial, zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'

const { dropTime, sunk } = shared
// Quarry Rim has bends, railings and open drops.
const rim = 50, area = zones[rim].clearing
const beast = (type, x, s) => ({
  type, x, s, home: { x, s }, hp: 5, max: 5, range: tuning.enemies[type].range, cd: 0, wind: 0, stun: 0, flash: 0, walked: 0,
})
function fight(x, s, ...enemies) {
  const p = initial(), won = []
  arrive(p, rim, 0, 'pitDescent')
  Object.assign(p, { x, s })
  const world = { items: [], enemies, spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => won.push(f), () => {})
  const wait = (seconds, each = () => {}, dx = 0, ds = 0) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      battle.tick(1 / 60, dx, ds, false)
      each()
    }
  }
  return { p, battle, won, wait }
}

test('a clearing can list ordinary enemies with fixed save IDs', t => {
  t.after(() => delete area.foes)
  area.foes = [['fox', 0, 20, { beat: [18, 24] }]]
  assert.deepEqual(foes(rim), [{ type: 'fox', x: 0, s: 20, beat: [18, 24], home: { x: 0, s: 20 }, id: '50-0' }])
})

test('a pursuing enemy never leaves solid ground', () => {
  const fox = beast('fox', -2, 28), { wait } = fight(0, 40, fox)
  // The straight line to the next bend crosses a drop.
  assert.ok(!area.floor(-0.5, 34))
  wait(10, () => assert.ok(area.floor(fox.x, fox.s, 0.5), fox.x + ',' + fox.s))
  assert.ok(fox.walked > 0.5)
})

test('an enemy that falls is beaten once and pays once', t => {
  t.after(() => { delete behaviors.stub; delete tuning.enemies.stub })
  tuning.enemies.stub = { ...tuning.enemies.fox }
  behaviors.stub = { prepare(f, d, dt, { drop }) { drop(f); return true } }
  const f = beast('stub', 1, 57), { battle, won, wait } = fight(0, 57, f)
  wait(0.1)
  assert.ok(f.fall > 0 && f.hp === 5)
  // The sword passes over it.
  battle.attack()
  assert.equal(f.hp, 5)
  wait(2, () => battle.attack())
  assert.deepEqual([won.length, won[0], f.hp], [1, f, 0])
})

test('it hangs in the air for a moment before it drops out of sight', () => {
  assert.equal(sunk({}), 0)
  assert.equal(sunk({ fall: dropTime - 0.2 }), 0)
  assert.ok(sunk({ fall: 0.3 }) > 1 && sunk({ fall: 0.01 }) > 6)
})

test('the others go home when the knight falls', () => {
  const fox = beast('fox', 3, 57), { p, battle, wait } = fight(0, 57, fox)
  wait(0.3)
  assert.notEqual(fox.x, fox.home.x)
  Object.assign(fox, { charge: { x: 1, s: 0 }, wind: 0.4 })
  Object.assign(p, { x: -4.5 })
  battle.tick(1 / 60, 0, 0, false)
  assert.ok(battle.hero.fall)
  while (battle.hero.fall) battle.tick(1 / 60, 0, 0, false)
  assert.deepEqual([fox.x, fox.s, fox.charge, fox.wind], [fox.home.x, fox.home.s, null, 0])
})
