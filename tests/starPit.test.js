import test from 'node:test'
import assert from 'node:assert/strict'
import { accessible, arrive, checkpoint, crossPath, initial, pathOpen, points, zones } from '../src/story.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { starPit } from '../src/clearings/starPit/area.js'
import { descent } from '../src/clearings/starPit/descent.js'
import { drop, elevation, floor } from '../src/clearings/starPit/layout.js'
import { startBattle } from '../src/battle.js'
import { tuning } from '../src/tuning.js'
import { restore } from '../src/game/save.js'

const gate = (p, key) => exits(p.zone).find(o => o.path === key)
const cross = (p, key) => crossPath(p, gate(p, key))

test('the lift waits for the Foreman and the grotto keeps its Heron lock from both sides', () => {
  const p = initial()
  arrive(p, 44, 0, 'boulderRun')
  cross(p, 'pitDescent')
  assert.equal(p.zone, 44)
  assert.ok(!accessible(p, 46) && !p.paths.pitDescent)
  p.flags.foremanResting = true
  p.hp = 2
  cross(p, 'pitDescent')
  assert.equal(zones[p.zone].clearing, starPit)
  assert.deepEqual(checkpoint(p), [46, 4, 'pitDescent'])
  assert.ok(mapLinks(p).some(([key]) => key === 'pitDescent'))
  cross(p, 'grottoMouth')
  assert.equal(p.zone, 46)
  assert.ok(!p.paths.grottoMouth && !accessible(p, 12))
  p.flags['8heron'] = true
  cross(p, 'grottoMouth')
  assert.deepEqual([p.zone, p.entrance, p.hp], [12, 'grottoMouth', 2])
  assert.ok(!accessible(p, 13))
  cross(p, 'grottoMouth')
  const back = restore(structuredClone(p))
  assert.deepEqual([back.zone, back.x, back.s], [46, 9, 40.8])
  assert.ok(floor(back.x, back.s))
  cross(back, 'pitDescent')
  assert.deepEqual([back.zone, back.hp, back.entrance], [44, 2, 'pitDescent'])
  assert.ok(back.flags.foremanResting)
  const other = initial()
  other.flags['8heron'] = true
  arrive(other, 12)
  cross(other, 'grottoMouth')
  assert.equal(other.zone, 12)
  assert.ok(!other.paths.grottoMouth)
})

function visit(x, s) {
  const p = initial()
  p.flags.foremanResting = true
  arrive(p, 46, 0, 'pitDescent')
  Object.assign(p, { x, s })
  const world = { items: points(46), enemies: [], spark() {}, hurt() {} }
  const battle = startBattle(p, world, () => {}, () => assert.fail('unexpected defeat'))
  function walk(dx, ds, seconds) {
    for (let i = 0; i < Math.round(seconds * 60); i++) battle.tick(1 / 60, dx, ds, false)
  }
  return { p, battle, walk }
}

test('the main descent is continuous and reversible with no jumps or equipment', () => {
  const { p, walk } = visit(-9, 4)
  assert.equal(-elevation(p.x, p.s), 0)
  for (const [x, s, level] of [[9, 4, 1], [9, 18, 1], [-9, 18, 2], [-9, 32, 2], [9, 32, 3], [9, 42, 3],
    [9, 32, 3], [-9, 32, 2], [-9, 18, 2], [9, 18, 1], [9, 4, 1], [-9, 4, 0]]) {
    const dx = x - p.x, ds = s - p.s, d = Math.hypot(dx, ds)
    walk(dx / d, ds / d, d / tuning.knight.speed)
    assert.ok(Math.hypot(x - p.x, s - p.s) < 0.1)
    assert.equal(elevation(p.x, p.s), -level * drop)
    assert.ok(floor(p.x, p.s))
  }
  assert.equal(p.hp, initial().hp)
})

test('walking up to each rim lines up the next turn', () => {
  const { p, walk } = visit(-9, 4)
  for (const direction of [1, -1, 1]) {
    walk(0, 1, 3)
    walk(direction, 0, 2.95)
    assert.ok(p.x * direction > 8.8)
  }
  walk(0, 1, 2)
  assert.ok(p.s > 42)
})

test('jumping reaches the shelf and returns, while walking or rolling off loses one heart on the near ledge', () => {
  const { p, battle, walk } = visit(11.6, 18)
  battle.jump()
  walk(1, 0, 1)
  assert.ok(p.x > 17 && !battle.hero.height && floor(p.x, p.s))
  walk(-1, 0, 0.32)
  battle.jump()
  walk(-1, 0, 1)
  assert.ok(p.x < 12 && !battle.hero.fall)
  assert.equal(p.hp, initial().hp)
  for (const [x, dx] of [[10, 1], [17, -1]]) for (const roll of [false, true]) {
    const v = visit(x, 18)
    if (roll) v.battle.dodge(dx, 0)
    v.walk(dx, 0, 0.5)
    assert.ok(v.battle.hero.fall)
    v.walk(0, 0, 1)
    assert.ok(floor(v.p.x, v.p.s))
    assert.equal(Math.sign(13.6 - v.p.x), dx)
    assert.equal(v.p.hp, initial().hp - 1)
  }
  const midair = restore({ ...p, x: 13.6, s: 18 })
  assert.deepEqual([midair.x, midair.s], [-9, 4])
})

test('the lift fades with depth and a grounded step receives a delayed answer even after stopping', () => {
  const p = initial(), hero = { pace: 0 }, sounds = []
  const { settle } = descent({ p, hero, pathOpen }, (...args) => sounds.push(args))
  const advance = n => { for (let i = 0; i < n; i++) settle(0.02) }
  Object.assign(p, { x: -9, s: 4 })
  advance(31)
  p.x = 9
  advance(30)
  assert.equal(sounds[0][0], 'ratchet')
  assert.ok(sounds[0][1] > sounds[1][1])
  sounds.length = 0
  p.s = 32
  advance(100)
  hero.height = 1
  hero.pace += Math.PI
  advance(100)
  assert.deepEqual(sounds, [])
  hero.height = 0
  hero.pace += Math.PI
  advance(20)
  assert.deepEqual(sounds, [])
  advance(14)
  assert.ok(hero.pit.pulse > 0)
  advance(150)
  assert.deepEqual(sounds.map(([name]) => name), ['pick', 'echo'])
  assert.equal(hero.pit.pulse, 0)
})
