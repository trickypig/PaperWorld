import test from 'node:test'
import assert from 'node:assert/strict'
import { accessible, arrive, checkpoint, crossPath, initial, pathOpen, points, zones } from '../src/story.js'
import { exits, mapLinks } from '../src/clearings/layout.js'
import { shelf, onShelf } from '../src/clearings/starPit/thread.js'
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
  assert.deepEqual(checkpoint(p), [50, 3, 'pitDescent'])
  cross(p, 'lowerCut')
  assert.deepEqual(checkpoint(p), [51, 3, 'lowerCut'])
  cross(p, 'deepShaft')
  assert.equal(zones[p.zone].clearing, starPit)
  assert.deepEqual(checkpoint(p), [46, 4, 'deepShaft'])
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
  cross(back, 'deepShaft')
  cross(back, 'lowerCut')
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

function visit(x, s, id = 46) {
  const p = initial()
  p.flags.foremanResting = true
  arrive(p, id, 0, exits(id)[0].path)
  Object.assign(p, { x, s })
  const world = { items: points(id), enemies: [], spark() {}, hurt() {} }
  const battle = startBattle(p, world, () => {}, () => assert.fail('unexpected defeat'))
  function walk(dx, ds, seconds) {
    for (let i = 0; i < Math.round(seconds * 60); i++) battle.tick(1 / 60, dx, ds, false)
  }
  return { p, battle, walk }
}

test('saves from the single pit retain loot and return through the Shaded Cut', () => {
  const p = initial()
  Object.assign(p, { zone: 46, entrance: 'pitDescent', x: -9, s: 4, check: 4 })
  p.flags.foremanResting = p.flags['46chest'] = true
  const loaded = restore(p)
  assert.deepEqual(checkpoint(loaded), [46, 4, 'deepShaft'])
  assert.ok(loaded.flags['46chest'])
  cross(loaded, loaded.entrance)
  assert.equal(loaded.zone, 51)
})

test('all open sides on the winding trails lead to drops and every rope holds', () => {
  for (const id of [50, 51]) {
    const area = zones[id].clearing
    for (const side of [-1, 1]) for (let s = 1; s < area.length; s++) {
      if (area.broken(s)) continue
      const x = area.edge(s, side) - side * 1.3
      const { battle, walk } = visit(x, s, id)
      const guarded = area.rails.some(([k, start, end]) => k === side && s >= start && s <= end)
      walk(side, 0, 0.45)
      assert.equal(!!battle.hero.fall, !guarded, [id, s, side].join('/'))
    }
  }
})

test('both Shaded Cut cracks require a jump and can be cleared in either direction', () => {
  const area = zones[51].clearing
  for (const [a, b] of area.cracks) for (const dir of [-1, 1]) {
    const x = area.section(a)[1], s = dir > 0 ? a - 1 : b + 1
    for (const action of ['walk', 'roll', 'jump']) {
      const v = visit(x, s, 51)
      if (action === 'roll') v.battle.dodge(0, dir)
      if (action === 'jump') v.battle.jump()
      v.walk(0, dir, 0.45)
      if (action === 'jump') {
        v.walk(0, dir, 0.32)
        assert.ok(dir > 0 ? v.p.s > b : v.p.s < a)
        assert.ok(!v.battle.hero.fall && !v.battle.hero.height)
      } else {
        assert.ok(v.battle.hero.fall)
        v.walk(0, 0, 1)
        assert.ok(dir > 0 ? v.p.s < a : v.p.s > b)
        assert.equal(v.p.hp, initial().hp - 1)
      }
    }
  }
})

test('the Shaded Cut treasure is beyond a running jump from every bend', () => {
  const area = zones[51].clearing
  for (let s = 0; s <= area.length; s += 0.05) {
    const [, x, , w] = area.section(s)
    const dx = Math.max(0, Math.abs(x - shelf.x) - w - shelf.width)
    const ds = Math.max(0, Math.abs(s - shelf.s) - shelf.depth)
    assert.ok(Math.hypot(dx, ds) > tuning.knight.speed * 0.72)
  }
  const { p, battle, walk } = visit(5, shelf.s, 51)
  const { hero } = battle
  assert.ok(!hero.speaker)
  assert.match(hero.hint, /Golden Thread/)
  p.flags['Golden Thread'] = true
  walk(0, 0, 0.1)
  hero.speaker.pull()
  walk(1, 0, 0.5)
  assert.ok(hero.height && !area.floor(p.x, p.s))
  walk(0, 0, 0.6)
  assert.ok(onShelf(p.x, p.s) && !hero.speaker)
  p.flags['51chest'] = true
  walk(0, 0, 0.1)
  hero.speaker.pull()
  walk(0, 0, 1)
  assert.equal(p.x, 5)
  assert.ok(!hero.cinematic && !hero.fall && !hero.height)
  assert.equal(p.hp, initial().hp)
})

test('the bottom level is continuous and reversible with no jumps or equipment', () => {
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

test('all three levels have open drops and visible ropes that stop a roll', () => {
  for (const id of [50, 51, 46]) {
    const area = zones[id].clearing
    const x = id === 46 ? -9 : 0
    const v = visit(x, 4, id)
    v.walk(id === 46 ? -1 : 1, 0, 0.8)
    assert.ok(v.battle.hero.fall)
    v.walk(0, 0, 1)
    assert.equal(v.p.hp, initial().hp - 1)
    assert.ok(area.floor(v.p.x, v.p.s, 1))
    const fence = id === 46 ? visit(8, 10) : visit(0, 0, id)
    let side = -1
    if (id !== 46) {
      const [k, a, b] = area.rails[0]
      side = k
      fence.p.s = (a + b) / 2
      fence.p.x = area.edge(fence.p.s, side) - side * 1.5
    }
    fence.battle.dodge(side, 0)
    fence.walk(side, 0, 1.2)
    assert.ok(!fence.battle.hero.fall && area.floor(fence.p.x, fence.p.s))
    assert.equal(fence.p.hp, initial().hp)
  }
  for (const [x, s, dx, ds] of [[0, 4, 0, 1], [0, 18, 0, -1], [0, 32, 0, 1], [18, 18, 0, 1]]) {
    const v = visit(x, s)
    v.walk(dx, ds, 0.55)
    assert.ok(v.battle.hero.fall)
  }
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

test('a grounded step receives a delayed answer even after stopping', () => {
  const p = initial(), hero = { pace: 0 }, sounds = []
  const { settle } = descent({ p, hero, pathOpen }, (...args) => sounds.push(args))
  const advance = n => { for (let i = 0; i < n; i++) settle(0.02) }
  Object.assign(p, { x: -9, s: 4 })
  advance(31)
  p.x = 9
  advance(30)
  assert.deepEqual(sounds, [])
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
