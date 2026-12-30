import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { walkable } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { cutSash, freed, hoistPost, repaired } from '../src/millRepair.js'
import { landing, loft } from '../src/side/levels/sackLoft/level.js'
import { loftScenery } from '../src/side/levels/sackLoft/scenery.js'
import { works } from '../src/side/levels/gearworks/level.js'
import { gearworksScenery } from '../src/side/levels/gearworks/scenery.js'
import { startRun } from '../src/side/run.js'
import { foes, initial, points } from '../src/story.js'
import { tuning } from '../src/tuning.js'

const yard = 28, cellar = 36
const reload = p => restore(JSON.parse(JSON.stringify(p)))

test('the repair pays once and survives a reload', () => {
  const p = initial()
  assert.equal(repaired(p), false)
  assert.equal(cutSash(p), 25)
  const again = reload(p)
  assert.ok(repaired(again))
  assert.equal(cutSash(again), 0)
  assert.equal(again.coins, 25)
  assert.deepEqual(again.flags, { millRepair: true })
  assert.equal(again.unlocked, 0)
  assert.equal(freed(25), 'The sash comes free  ·  25 gold')
})

// A knight with the starting sword beside the wheel or the grate, and what they were told.
function stand(zone, x, s, p = initial(), enemies = []) {
  const notes = []
  Object.assign(p, { zone, x, s, entrance: null })
  const world = { items: points(zone), enemies, spark() {}, hurt() {}, shot: () => new Group() }
  const battle = startBattle(p, world, () => {}, () => {}, (...a) => notes.push(a))
  return { p, notes, battle, wait: seconds => { for (let t = 0; t < seconds; t += 1 / 60) battle.tick(1 / 60, 0, 0, false) } }
}
const crab = (x, s) => ({ ...foes(cellar)[0], range: tuning.enemies.crab.range, x, s, post: { x, s }, hp: 9, cd: 1, wind: 0, stun: 0, flash: 0, walked: 0 })
const sites = [[yard, -4.9, 6.9], [cellar, 0, 13.3]]

test('either end can be cut first, with the starting sword', () => {
  for (const order of [sites, sites.toReversed()]) {
    const p = initial()
    assert.equal(p.damage, 1)
    const first = stand(...order[0], p)
    assert.ok(walkable(...order[0]))
    first.battle.attack()
    assert.ok(repaired(p))
    assert.deepEqual(first.notes, [[25, freed(25)]])
    const second = stand(...order[1], reload(p))
    second.battle.attack()
    assert.equal(second.p.coins, 25)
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

test('a crab in reach takes the hit first', () => {
  const f = crab(1, 12.5), { p, battle, wait } = stand(cellar, 0, 13.3, initial(), [f])
  battle.attack()
  assert.equal(f.hp, 8)
  assert.ok(!repaired(p))
  f.hp = 0
  wait(0.5)
  battle.attack()
  assert.ok(repaired(p))
})

test('crabs keep fighting in the Underwheel', () => {
  const f = crab(2, 8), { p, wait } = stand(cellar, 2, 6, initial(), [f])
  const hp = p.hp
  wait(6)
  assert.ok(p.hp < hp)
})

const swing = run => { run.attack(); for (let i = 0; i < 60; i++) run.step(1 / 120, 0, false, false) }

test('the loft sash is cut beside the hoist, apart from the bell', () => {
  let cuts = 0
  const run = startRun(loft, { check: landing, cut: () => cuts++ }), p = run.player
  assert.ok(!p.repaired)
  while (p.x < hoistPost.x - 1) run.step(1 / 120, 1, false, false)
  swing(run)
  assert.equal(cuts, 1)
  assert.ok(p.repaired && !p.won)
  swing(run)
  assert.equal(cuts, 1)
  const again = startRun(loft, { check: landing, repaired: true, cut: () => cuts++ })
  swing(again)
  assert.equal(cuts, 1)
})

test('ringing the loft bell leaves the sash alone', () => {
  const run = startRun(loft, { cut: () => assert.fail('cut the sash') }), p = run.player
  const belfry = loft.ledges.find(l => l.part === 'belfry')
  Object.assign(p, { x: belfry.x, y: belfry.y, floor: belfry })
  swing(run)
  assert.ok(p.won && !p.repaired)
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
