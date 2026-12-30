import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, Object3D } from 'three'
import { startBattle, dist } from '../src/battle.js'
import { walkable } from '../src/clearings/layout.js'
import { supports, underwheel } from '../src/clearings/underwheel/area.js'
import { setDifficulty } from '../src/difficulty.js'
import { makeEnemy } from '../src/looks/index.js'
import { shots as shotModels } from '../src/looks/shots.js'
import { foes, initial, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

const cellar = 36, frame = 1 / 60
const { newt } = tuning.enemies

function encounter({ x = 0, s = 9, posts = [{ x: 0, s: 6 }], hp = 4, safe = false } = {}) {
  const p = { ...initial(), zone: cellar, x, s, entrance: null }
  const enemies = posts.map(post => ({
    type: 'newt', ...post, post, range: newt.range, hp, max: hp, wind: 0, cd: 0, stun: 0, flash: 0, walked: 0,
  }))
  const parent = new Group()
  const world = {
    items: [], enemies, spark() {}, hurt() {},
    shot(kind) {
      const model = new Object3D()
      model.name = kind
      parent.add(model)
      return model
    },
  }
  const battle = startBattle(p, world, () => {}, () => {})
  const bubbles = () => parent.children
  function step(each) {
    if (safe) battle.hero.safe = 1
    battle.tick(frame, 0, 0, false)
    return each?.()
  }
  // Run until `done` returns something truthy.
  function until(done, limit = 15) {
    for (let t = 0; t < limit; t += frame) if (step(done)) return t
    assert.fail('Nothing happened in ' + limit + ' seconds')
  }
  return { p, foe: enemies[0], enemies, battle, bubbles, step, until }
}

test('a newt scurries first, and never toward the knight', () => {
  for (const [x, s] of [[0, 9], [-3, 6], [2, 8], [0, 5]]) for (let run = 0; run < 8; run++) {
    const { p, foe, bubbles, until } = encounter({ x, s })
    let last = { x: foe.x, s: foe.s }
    until(() => {
      const moved = dist(foe, last), d = dist(last, p)
      const toward = (foe.x - last.x) * (p.x - last.x) + (foe.s - last.s) * (p.s - last.s)
      if (moved > 0.001) assert.ok(toward / moved / d < 0.6, 'ran at the knight')
      last = { x: foe.x, s: foe.s }
      assert.ok(walkable(cellar, foe.x, foe.s))
      return foe.wind > 0
    })
    assert.ok(foe.walked > 1)
    assert.equal(bubbles().length, 0)
    const spot = [foe.x, foe.s]
    until(() => bubbles().length)
    assert.deepEqual([foe.x, foe.s], spot)
    assert.equal(bubbles()[0].name, 'bubble')
  }
})

test('a newt stays near its post and keeps one bubble in the air', () => {
  const posts = underwheel.guards.map(({ x, s }) => ({ x, s }))
  const { enemies, bubbles, step } = encounter({ x: -2, s: 9, posts, safe: true })
  let most = 0
  for (let t = 0; t < 40; t += frame) step(() => {
    most = Math.max(most, bubbles().length)
    for (const f of enemies) assert.ok(Math.abs(f.x - f.post.x) < 2.6 && Math.abs(f.s - f.post.s) < 1.6)
  })
  assert.ok(most > 1 && most <= 3)
})

test('a newt keeps scurrying when the knight stands still', () => {
  const { foe, step } = encounter({ x: -2, s: 9.4, posts: [{ x: -2, s: 6 }], safe: true })
  for (let n = 0; n < 8; n++) {
    const { walked } = foe
    for (let t = 0; t < 6; t += frame) step()
    assert.ok(foe.walked > walked + 1, 'stuck after ' + n * 6 + ' seconds')
  }
})

test('a bubble follows the knight around a corner and costs one heart', () => {
  const { p, bubbles, until } = encounter()
  until(() => bubbles().length)
  p.x = 3.5
  p.s = 8
  const hp = p.hp
  until(() => p.hp < hp, 6)
  assert.equal(p.hp, hp - 1)
  assert.equal(bubbles().length, 0)
})

test('a knight who keeps walking outruns every bubble', () => {
  for (const name of ['easy', 'normal', 'hard']) {
    setDifficulty(name)
    assert.ok(newt.bubble.speed < tuning.knight.speed / 2, name)
  }
  setDifficulty('easy')
})

test('a swing pops a bubble in reach, and one out of reach floats on', () => {
  const { p, foe, battle, bubbles, until } = encounter({ s: 10 })
  until(() => bubbles().length)
  foe.hp = 0
  const bubble = bubbles()[0]
  const gap = () => Math.hypot(bubble.position.x - p.x, -bubble.position.z - p.s)
  assert.ok(gap() > tuning.knight.reach)
  battle.attack()
  assert.equal(bubbles().length, 1)
  until(() => gap() < 2)
  battle.attack()
  assert.equal(bubbles().length, 0)
  const hp = p.hp
  until(() => true)
  assert.equal(p.hp, hp)
})

test('a swing leaves other shots alone', () => {
  const p = { ...initial(), zone: 14, s: 20 }
  const parent = new Group()
  const cap = { type: 'cap', x: 0, s: 23, range: 1.63, hp: 9, max: 9, wind: 0, cd: 0, stun: 0, flash: 0, walked: 0 }
  const battle = startBattle(p, { items: [], enemies: [cap], spark() {}, hurt() {}, shot() {
    const model = new Object3D()
    parent.add(model)
    return model
  } })
  for (let t = 0; t < 3 && !parent.children.length; t += frame) battle.tick(frame, 0, 0, false)
  battle.tick(0.2, 0, 0, false)
  assert.equal(parent.children.length, 3)
  battle.attack()
  assert.equal(parent.children.length, 3)
})

test('a hit while its throat swells stops the bubble', () => {
  const { p, foe, battle, bubbles, step, until } = encounter({ s: 7.5 })
  until(() => foe.wind > 0)
  p.x = foe.x
  p.s = foe.s + 1.5
  battle.attack()
  assert.equal(foe.hp, 3)
  for (let t = 0; t < newt.windup; t += frame) step()
  assert.equal(bubbles().length, 0)
})

test('bubbles burst on the wooden supports, and with age', () => {
  // The support at (-6, 4) stands between the bubble and the knight.
  const [x, s] = supports[0]
  const blocked = encounter({ x, s: s + 3, posts: [{ x, s: s - 1.95 }] })
  assert.ok(walkable(cellar, x, s - 1.95))
  const { foe } = blocked
  Object.assign(foe, { scurry: { darts: 0, left: 0, pause: 0 } })
  blocked.until(() => {
    if (foe.wind > 0) Object.assign(foe, { x, s: s - 1.95 })
    return blocked.bubbles().length
  })
  foe.hp = 0
  blocked.until(() => !blocked.bubbles().length, 3)
  assert.equal(blocked.p.hp, initial().hp)

  const old = encounter()
  old.until(() => old.bubbles().length)
  old.foe.hp = 0
  const lasted = old.until(() => {
    // Keep just ahead of it.
    const b = old.bubbles()[0]
    if (b) Object.assign(old.p, { x: b.position.x < 0 ? 3 : -3, s: 9 })
    return !b
  })
  assert.ok(lasted > newt.bubble.life - 0.2 && lasted < newt.bubble.life + 0.2)
  assert.equal(old.p.hp, initial().hp)
})

test('a bubble keeps following a knight who steps out of the newts’ patch', () => {
  // Up the stairs to the yard, past the corner of the wall.
  const { p, foe, battle, bubbles, step, until } = encounter({ x: 8, s: 11, posts: [{ x: 8, s: 8 }] })
  until(() => bubbles().length)
  Object.assign(p, { x: 10, s: 15 })
  assert.ok(!underwheel.defends(p.x, p.s))
  step()
  assert.equal(bubbles().length, 1)
  const hp = p.hp
  until(() => p.hp < hp, newt.bubble.life)
  assert.equal(p.hp, hp - 1)
  // The newt itself goes home and blows no more.
  for (let t = 0; t < 6; t += frame) step()
  assert.equal(bubbles().length, 0)
  assert.ok(dist(foe, foe.post) < 0.1)

  // It can still be popped from there.
  const again = encounter({ x: 8, s: 11, posts: [{ x: 8, s: 8 }] })
  again.until(() => again.bubbles().length)
  Object.assign(again.p, { x: 10, s: 15 })
  const b = again.bubbles()[0]
  again.until(() => Math.hypot(b.position.x - again.p.x, -b.position.z - again.p.s) < 2)
  again.battle.attack()
  assert.equal(again.bubbles().length, 0)
})

test('newts notice a knight well before they are close', () => {
  const posts = underwheel.guards.map(({ x, s }) => ({ x, s }))
  for (const [x, s] of [[10.5, 7], [10, 13], [-10, 4]]) {
    const { p, enemies, bubbles, until } = encounter({ x, s, posts })
    assert.ok(Math.min(...enemies.map(f => dist(f, p))) > 5)
    until(() => bubbles().length, 6)
  }
})

test('three newts guard the Underwheel, and fall in a few hits', () => {
  assert.deepEqual(foes(cellar).map(f => f.type), ['newt', 'newt', 'newt'])
  const hits = ['easy', 'normal', 'hard'].map(name => {
    setDifficulty(name)
    return enemyHealth('newt', zones[cellar].healthArea)
  })
  setDifficulty('easy')
  assert.deepEqual(hits, [4, 5, 6])
})

test('the newt and its bubble can be drawn in every state', () => {
  const parent = new Group()
  const f = { ...makeEnemy(parent, 'newt', newt.range), x: 0, s: 6, walked: 0, wind: 0, flash: 0, stun: 0 }
  for (const state of [{}, { x: 0.2, walked: 0.2 }, { wind: newt.windup / 2 }, { flash: 0.1, stun: 0.1 }])
    for (const reduce of [false, true]) {
      Object.assign(f, state)
      f.walk(f, frame, 1, reduce)
    }
  assert.equal(f.ring, null)
  assert.ok(shotModels.bubble(parent).isObject3D)
})
