import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle, dist } from '../src/battle.js'
import { makeEnemy } from '../src/looks/index.js'
import { center, foes, ground, initial, zones } from '../src/story.js'
import { tuning } from '../src/tuning.js'

function encounter(zone, origin, gap) {
  const cat = foes(zone, origin).find(f => f.type === 'bellcat')
  const stats = tuning.enemies[cat.type]
  const p = { ...initial(), zone, origin, s: cat.s - gap, x: cat.x }
  const elevation = (x, s) => ground(zone, s, origin)
  const wins = []
  Object.assign(cat, makeEnemy(new Group(), cat.type, stats.range), {
    hp: stats.health, range: stats.range, cd: 0, wind: 0, flash: 0, stun: 0, walked: 0,
  })
  const battle = startBattle(p, { enemies: [cat], items: [], elevation, spark() {}, hurt() {} }, f => wins.push(f.id))
  const wait = (time, held = false) => {
    for (let t = 0; t < time - 1e-6; t += 0.01) battle.tick(0.01, 0, 0, held)
  }
  wait(0.01)
  assert.equal(cat.wind, stats.windup)
  return { cat, p, battle, wait, stats, wins }
}

test('the Bellcat lands on the marked slope in either direction, hits once and leaves a counterattack opening', () => {
  for (const [zone, origin] of [[55, 45], [55, 54], [56, 54], [56, 1]]) {
    const { cat, p, wait, stats, wins } = encounter(zone, origin, 3)
    const hp = p.hp
    wait(stats.windup + stats.pass / 2)
    cat.walk(cat, 0.01, 1, true)
    assert.ok(cat.shape.position.y > 1.5)
    assert.ok(cat.look.placeWarning(cat, cat.ring))
    const { x, y, z } = cat.ring.position
    assert.equal(y, ground(zone, -z, origin) + 0.1)
    assert.ok(Math.abs(x - center(zone, -z)) <= zones[zone].width - 0.73)
    assert.equal(p.hp, hp)
    wait(stats.pass)
    assert.ok(Math.hypot(cat.x - x, cat.s + z) < 1e-6)
    assert.equal(cat.look.placeWarning(cat, cat.ring), false)
    assert.equal(p.hp, hp - stats.damage)
    p.damage = cat.hp
    wait(0.4, true)
    assert.deepEqual(wins, [cat.id])
    assert.equal(p.hp, hp - stats.damage)
  }
})

test('a sidestep after takeoff escapes the pounce and the sword cannot hit it in the air', () => {
  const { cat, p, battle, wait, stats } = encounter(56, 54, 1.9)
  wait(stats.windup + stats.pass / 2)
  const { x, s } = cat.pounce
  assert.ok(dist(cat, p) < tuning.knight.reach)
  battle.attack()
  assert.equal(cat.hp, stats.health)
  battle.dodge(Math.sign(p.x - x), 0)
  wait(stats.pass)
  assert.ok(Math.hypot(cat.x - x, cat.s - s) < 1e-6)
  assert.ok(dist(cat, p) > cat.range)
  assert.equal(p.hp, initial().hp)
})

test('striking during the crouch interrupts the pounce', () => {
  const { cat, p, battle, wait, stats } = encounter(55, 45, 1.6)
  battle.attack()
  assert.equal(cat.wind, 0)
  assert.equal(cat.hp, stats.health - p.damage)
  wait(stats.windup + stats.pass)
  assert.ok(!cat.pounce && cat.cd > 0)
  assert.equal(p.hp, initial().hp)
})
