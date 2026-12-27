import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Object3D } from 'three'
import { startBattle, dist } from '../src/battle.js'
import { initial, foes } from '../src/story.js'

function encounter() {
  const p = { ...initial(), zone: 1, x: 2, s: 12 }
  const spider = {
    type: 'spider',
    x: 2,
    s: 18,
    hp: 3,
    range: 1.63,
    cd: 0,
    wind: 0,
    flash: 0,
    stun: 0,
    walked: 0,
  }
  const projectiles = new Group()
  const battle = startBattle(p, {
    enemies: [spider],
    items: [],
    spark() {},
    hurt() {},
    shot(kind) {
      const shot = new Object3D()
      shot.name = kind
      projectiles.add(shot)
      return shot
    },
  })
  function advance(frames, x = 0, s = 0) {
    for (let n = 0; n < frames; n++) battle.tick(1 / 60, x, s, false)
  }
  function until(condition) {
    for (let n = 0; n < 180 && !condition(); n++) advance(1)
    assert.ok(condition())
  }
  return { p, spider, shots: projectiles.children, battle, advance, until }
}

test('Lantern Wood has a spider encounter', () => {
  assert.ok(foes(1).some((f) => f.type === 'spider'))
})

test('webs pin movement, dodge and sword, then release them all', () => {
  const { p, spider, shots, battle, advance, until } = encounter()
  advance(1)
  assert.ok(spider.wind > 0)
  assert.equal(shots.length, 0)
  until(() => shots.length)
  assert.equal(shots[0].name, 'web')
  assert.ok(shots[0].scale.x > 1)
  battle.attack()
  until(() => battle.hero.webbed > 0)
  assert.equal(shots.length, 0)
  assert.equal(p.hp, 5)
  battle.dodge(1, 0)
  advance(15, 1, 1)
  assert.deepEqual([p.x, p.s, battle.hero.dodge], [2, 12, 0])
  until(() => dist(p, spider) < 2.4)
  assert.ok(battle.hero.webbed > 0)
  battle.attack()
  advance(1)
  assert.deepEqual([spider.hp, battle.hero.attack], [3, 0])
  until(() => battle.hero.webbed === 0)
  battle.attack()
  assert.equal(spider.hp, 2)
  advance(1, 1)
  assert.ok(p.x > 2)
  battle.dodge(0, -1)
  advance(1)
  assert.ok(battle.hero.dodge > 0)
})

test('dodging through a web consumes it without trapping the knight', () => {
  const { battle, shots, until } = encounter()
  until(() => shots.length)
  until(() => -shots[0].position.z < 15)
  battle.dodge(0, 1)
  until(() => !shots.length)
  assert.ok(battle.hero.safe > 0)
  assert.equal(battle.hero.webbed, 0)
})

test('the knight can sidestep a web and the missed shot expires', () => {
  const { battle, spider, shots, advance, until } = encounter()
  until(() => shots.length)
  advance(16, 1)
  spider.hp = 0
  advance(60)
  assert.equal(battle.hero.webbed, 0)
  until(() => !shots.length)
  assert.equal(battle.hero.webbed, 0)
})

test('a spider in biting range warns of a melee strike instead of spitting', () => {
  const { spider, shots, advance } = encounter()
  spider.s = 13.2
  advance(12)
  assert.ok(spider.wind > 0)
  assert.ok(!spider.spitting)
  assert.equal(shots.length, 0)
})
