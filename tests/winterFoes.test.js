import assert from 'node:assert/strict'
import test from 'node:test'
import { Group, Object3D } from 'three'
import { startBattle } from '../src/battle.js'
import { setDifficulty } from '../src/difficulty.js'
import { center, foes, initial } from '../src/story.js'
import { tuning } from '../src/tuning.js'

function encounter(type, distance = 6, difficulty = 'normal') {
  setDifficulty(difficulty)
  const p = { ...initial(), zone: 68, origin: 67, x: center(68, 12), s: 12 }
  const f = {
    type, x: p.x, s: p.s + distance, range: tuning.enemies[type].range,
    hp: 3, cd: 0, wind: 0, flash: 0, stun: 0, walked: 0,
  }
  const group = new Group()
  const battle = startBattle(p, {
    enemies: [f], items: [], spark() {}, hurt() {},
    shot(kind) {
      const model = new Object3D()
      model.name = kind
      group.add(model)
      return model
    },
  })
  function advance(frames, x = 0, s = 0) {
    for (let i = 0; i < frames; i++) battle.tick(1 / 60, x, s, false)
  }
  function until(done) {
    for (let i = 0; i < 200 && !done(); i++) advance(1)
    assert.ok(done())
  }
  return { p, f, battle, hero: battle.hero, shots: group.children, advance, until }
}

test('Snowquills replace the moths in winter, while warm woodland keeps silk and moths', () => {
  for (const [road, low, high] of [[68, 67, 72], [70, 69, 71]]) {
    const uphill = foes(road, low), downhill = foes(road, high)
    for (const type of ['iceSpider', 'snowquill']) {
      const f = uphill.find(o => o.type === type)
      assert.ok(f && (road === 68 || f.s >= 68))
      assert.ok(downhill.some(o => o.id === f.id && o.type === type))
    }
    assert.ok(!uphill.some(o => o.type === 'moth'))
  }
  assert.ok(foes(66).some(o => o.type === 'moth'))
  assert.ok(foes(70, 69).some(o => o.type === 'spider' && o.s < 35))
})

for (const mode of ['easy', 'normal', 'hard']) {
  test('ice locks movement, dodge and sword for one second on ' + mode, () => {
    const { p, f, battle, hero, shots, advance, until } = encounter('iceSpider', 7, mode)
    const { x, s, hp } = p
    until(() => shots.length)
    assert.equal(shots[0].name, 'ice')
    until(() => hero.frozen)
    assert.deepEqual([hero.frozen, hero.webbed, p.hp, shots.length], [1, 0, hp, 0])
    battle.dodge(1, 0)
    battle.attack()
    advance(59, 1, -1)
    assert.deepEqual([p.x, p.s, hero.attack, hero.dodge, f.hp], [x, s, 0, 0, 3])
    assert.ok(hero.trapped)
    advance(1, 1)
    assert.equal(hero.trapped, false)
    assert.ok(p.x > x)
    battle.attack()
    advance(1)
    assert.ok(hero.attack > 0)
    battle.dodge(0, -1)
    advance(1)
    assert.ok(hero.dodge > 0)
  })
}

test('the ice shot can be dodged and close spiders still bite', () => {
  const { battle, hero, shots, until } = encounter('iceSpider')
  until(() => shots.length && -shots[0].position.z < 15)
  battle.dodge(0, 1)
  until(() => !shots.length)
  assert.ok(hero.safe && !hero.trapped)

  const close = encounter('iceSpider', 1.2)
  close.advance(1)
  assert.ok(close.f.wind > 0 && !close.f.spitting)
  close.until(() => close.p.hp < 5)
  assert.equal(close.shots.length, 0)
})

test('a Snowquill fires from opposite wings and the pair costs one heart at the crossing', () => {
  const { p, f, shots, until } = encounter('snowquill')
  until(() => f.wind > 0)
  assert.equal(shots.length, 0)
  until(() => shots.length)
  assert.deepEqual(shots.map(o => o.name), ['quill', 'quill'])
  assert.ok(shots[0].position.x < p.x && shots[1].position.x > p.x)
  until(() => !shots.length)
  assert.equal(p.hp, 4)
})

test('stepping off the marked spot during the hoot leaves both quills on their old course', () => {
  const { p, f, shots, until, advance } = encounter('snowquill')
  until(() => f.wind > 0)
  const target = p.x
  advance(16, 1)
  assert.equal(f.sight.x, target)
  until(() => shots.length)
  until(() => -shots[0].position.z < p.s - 0.5)
  assert.ok(shots[0].position.x > target && shots[1].position.x < target)
  assert.equal(p.hp, 5)
})

test('a sword hit during the hoot cancels the volley', () => {
  const { f, battle, shots, advance } = encounter('snowquill', 2)
  advance(3)
  assert.ok(f.wind > 0)
  battle.attack()
  assert.equal(f.wind, 0)
  assert.ok(f.cd > 0 && !f.sight)
  advance(60)
  assert.equal(shots.length, 0)
})
