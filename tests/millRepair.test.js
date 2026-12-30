import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { cutSash, freed, owed, repaired, thank } from '../src/millRepair.js'
import { loft } from '../src/side/levels/sackLoft/level.js'
import { loftScenery } from '../src/side/levels/sackLoft/scenery.js'
import { works } from '../src/side/levels/gearworks/level.js'
import { gearworksScenery } from '../src/side/levels/gearworks/scenery.js'
import { startRun } from '../src/side/run.js'
import { fieldsScenery } from '../src/clearings/wheatfields/scenery.js'
import { grindingScenery } from '../src/clearings/grindingFloor/scenery.js'
import { underwheelScenery } from '../src/clearings/underwheel/scenery.js'
import { yardScenery } from '../src/clearings/millYard/scenery.js'
import { flourStand, millYard } from '../src/clearings/millYard/area.js'
import { passages } from '../src/passages.js'
import { passageRoad } from '../src/passageRoad.js'
import { shops, villageFloor } from '../src/villageLayout.js'
import { villageSquare } from '../src/villageSquare.js'
import { foes, initial, points } from '../src/story.js'
import { tuning } from '../src/tuning.js'

const yard = 28, cellar = 36
const reload = p => restore(JSON.parse(JSON.stringify(p)))

test('the miller pays once for the repair, however many reloads come between', () => {
  const p = initial()
  assert.ok(!repaired(p) && !owed(p))
  assert.equal(thank(p), 0)
  cutSash(p)
  assert.equal(p.coins, 0)
  const cut = reload(p)
  assert.ok(repaired(cut) && owed(cut))
  assert.equal(thank(cut), 25)
  const paid = reload(cut)
  assert.ok(repaired(paid) && !owed(paid))
  cutSash(paid)
  assert.equal(thank(paid), 0)
  assert.equal(paid.coins, 25)
  assert.deepEqual(paid.flags, { millRepair: true, millThanks: true })
  assert.equal(paid.unlocked, 0)
})

// A knight with the starting sword beside the wheel or the grate, and what they were told.
function stand(zone, x, s, p = initial(), enemies = []) {
  const notes = []
  Object.assign(p, { zone, x, s, entrance: null })
  const world = { items: points(zone), enemies, spark() {}, hurt() {}, shot: () => new Group() }
  const battle = startBattle(p, world, () => {}, () => {}, (...a) => notes.push(a))
  return { p, notes, battle, wait: seconds => { for (let t = 0; t < seconds; t += 1 / 60) battle.tick(1 / 60, 0, 0, false) } }
}
const newt = (x, s) => ({ ...foes(cellar)[0], range: tuning.enemies.newt.range, x, s, post: { x, s }, hp: 9, cd: 0, wind: 0, stun: 0, flash: 0, walked: 0 })
const sites = [[yard, -4.9, 6.9], [cellar, 0, 13.3]]

test('either end can be cut first, with the starting sword', () => {
  for (const order of [sites, sites.toReversed()]) {
    const p = initial()
    assert.equal(p.damage, 1)
    const first = stand(...order[0], p)
    assert.ok(walkable(...order[0]))
    first.battle.attack()
    assert.ok(repaired(p))
    assert.deepEqual(first.notes, [[0, freed]])
    const second = stand(...order[1], reload(p))
    second.battle.attack()
    assert.equal(second.p.coins, 0)
    assert.deepEqual(second.notes, [])
  }
})

test('a swing out of reach leaves the sash alone', () => {
  for (const spot of [[yard, 6, 5], [cellar, 10, 7]]) {
    const { p, battle } = stand(...spot)
    battle.attack()
    assert.ok(!repaired(p))
  }
})

test('a newt in reach takes the hit first', () => {
  const f = newt(1, 12.5), { p, battle, wait } = stand(cellar, 0, 13.3, initial(), [f])
  battle.attack()
  assert.equal(f.hp, 8)
  assert.ok(!repaired(p))
  f.hp = 0
  wait(0.5)
  battle.attack()
  assert.ok(repaired(p))
})

test('newts keep fighting in the Underwheel', () => {
  const f = newt(2, 8), { p, wait } = stand(cellar, 2, 6, initial(), [f])
  const hp = p.hp
  wait(10)
  assert.ok(p.hp < hp)
})

const swing = run => { run.attack(); for (let i = 0; i < 60; i++) run.step(1 / 120, 0, false, false) }

// Stand on the middle ledge, `off` to the side of the bell.
function atBell(off, options) {
  const run = startRun(loft, options), belfry = loft.ledges.find(l => l.part === 'belfry')
  Object.assign(run.player, { x: loft.bell.x + off, y: belfry.y, floor: belfry })
  return run
}

test('the loft sash is cut beside the bell, whether or not it has rung', () => {
  for (const won of [false, true]) for (const off of [-2, 0, 1]) {
    let cuts = 0
    const run = atBell(off, { won, cut: () => cuts++ })
    swing(run)
    assert.ok(run.player.repaired)
    swing(run)
    assert.equal(cuts, 1)
  }
  swing(atBell(-1, { repaired: true, cut: () => assert.fail('cut it again') }))
})

test('the loft sash can only be reached from the middle ledge', () => {
  const run = startRun(loft)
  for (const deck of [...loft.ledges, ...run.movers]) {
    if (deck.part === 'belfry') continue
    for (const side of [-1, 1]) {
      Object.assign(run.player, { x: deck.x + side * deck.width / 2, y: deck.y, floor: deck })
      swing(run)
      assert.ok(!run.player.repaired, deck.part + ' at ' + deck.x)
    }
  }
})

test('the sash hangs in both side views until the repair', () => {
  for (const [level, build] of [[loft, loftScenery], [works, gearworksScenery]]) {
    const scene = new Group(), run = startRun(level), draw = build(scene, run)
    const sash = scene.getObjectByName('sash')
    for (const done of [false, true]) for (const reduce of [false, true]) {
      run.player.repaired = done
      draw(0.03, reduce)
      assert.equal(sash.visible, !done)
    }
  }
})

const road = path => parent => passageRoad(parent, passages.find(o => o.path === path), false)
const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true }

test('the flour stand leaves the Mill Yard road clear', () => {
  assert.ok(!millYard.floor(flourStand.x, flourStand.s))
  for (let x = -11; x <= -7; x += 0.25) assert.ok(millYard.floor(x, 5))
})

test('the mill starts and the valley changes as soon as the sash is cut', () => {
  for (const [build, gone, come, moving] of [
    [yardScenery, ['sash'], ['flourBags'], ['wheel']],
    [underwheelScenery, ['sash'], ['spray'], ['wheel']],
    [grindingScenery, [], [], ['stones', 'shaft']],
    [fieldsScenery, ['boats'], [], []],
    [road('willowLane'), ['boats'], [], []],
    [road('flourRoad'), ['sash'], ['delivery'], ['wheel']],
    [villageSquare, [], ['bakery'], []],
  ]) {
    const root = new Group(), draw = build(root), p = initial()
    const find = name => {
      const o = root.getObjectByName(name)
      assert.ok(o, name)
      return o
    }
    const turns = () => moving.map(name => find(name).rotation.toArray().slice(0, 3).join())
    const frame = reduce => draw(4, 0.1, 0, reduce, {}, p)
    frame(false)
    const still = turns()
    frame(false)
    assert.deepEqual(turns(), still)
    for (const name of gone) assert.ok(shown(find(name)), name)
    for (const name of come) assert.ok(!shown(find(name)), name)
    cutSash(p)
    frame(false)
    for (const name of gone) assert.ok(!shown(find(name)), name)
    for (const name of come) assert.ok(shown(find(name)), name)
    turns().forEach((a, i) => assert.notEqual(a, still[i], moving[i]))
    const held = turns()
    frame(true)
    assert.deepEqual(turns(), held)
  }
})

test('the knight cannot walk into the bakery shelf', () => {
  const { x, s, angle, size } = shops[1]
  // Its front edge, in the shop's own space.
  for (let u = -2.3; u <= 2.3; u += 0.1) {
    const v = -0.55, dx = u * size, ds = v * size
    assert.ok(!villageFloor(x + dx * Math.cos(angle) - ds * Math.sin(angle), s + dx * Math.sin(angle) + ds * Math.cos(angle)))
  }
})

test('the grate offers nothing once the sash is gone', async () => {
  document.querySelector = () => ({ style: {} })
  const { session } = await import('../src/game/session.js')
  const { findNear } = await import('../src/game/quest.js')
  const p = { ...initial(), zone: cellar, x: 0, s: 13.3 }
  Object.assign(session, { p, world: { items: points(cellar), enemies: [] }, battle: { hero: { angle: 0 } } })
  assert.equal(findNear(), 'Inspect the sash')
  cutSash(p)
  assert.equal(findNear(), undefined)
})
