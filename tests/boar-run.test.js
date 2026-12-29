import test from 'node:test'
import assert from 'node:assert/strict'
import { canStand, gap, hollow, log, patrol, spawn, stump } from '../src/clearings/boar/layout.js'
import { visit } from '../src/clearings/boar/visit.js'
import { startBattle } from '../src/battle.js'
import { foes, gone, initial } from '../src/story.js'
import { tuning } from '../src/tuning.js'

function walk(run, steps, x = 0, s = 0) {
  for (let i = 0; i < steps; i++) {
    run.tick(0.05, x, s)
    assert.ok(canStand(run.p.x, run.p.s))
    assert.ok(hollow(run.f.x, run.f.s) >= 2)
  }
}

test('Boar Run patrols both ways while the knight watches from the rail', () => {
  const run = visit()
  walk(run, 74)
  assert.ok(run.f.x > patrol.east - 0.1)
  walk(run, 74)
  assert.ok(run.f.x < patrol.west + 0.1)
  assert.ok(!run.f.charge)
})

test('the rail gap, fallen trunk and lookout trail allow a retreat in both directions', () => {
  const run = visit()
  walk(run, 26, 0, -1)
  assert.ok(run.p.s < -0.9)
  walk(run, 18, 0, 1)
  walk(run, 27, 1)
  walk(run, 11, 0, 1)
  walk(run, 35, 1)
  assert.ok(run.p.x > log.east)
  assert.ok(!run.f.charge)
  walk(run, 26, -1)
  assert.ok(run.p.x < log.west)
  assert.equal(canStand(10, log.s + 1.2), false)
  assert.equal(canStand(gap.x + 2, gap.s - 0.1), false)
  Object.assign(run.p, spawn)
  walk(run, 22, -1)
  walk(run, 15, 0, 1)
  walk(run, 17, -1)
  assert.ok(run.p.x < -12)
  walk(run, 16, 1)
  assert.ok(run.p.x > -8.7)
  assert.equal(run.p.hp, tuning.knight.hearts)
})

test('a locked warning can be dodged and an ordinary miss leaves the stump alone', () => {
  const run = visit()
  walk(run, 5, 0, 1)
  const { x, s } = run.f.charge
  run.dodge()
  walk(run, 12)
  assert.equal(run.f.charge.x, x)
  assert.equal(run.f.charge.s, s)
  walk(run, 20)
  assert.equal(run.p.hp, tuning.knight.hearts)
  assert.equal(run.p.gold, 0)
})

test('the warning alone cannot break the stump when a hit stops the boar short', () => {
  const run = visit()
  Object.assign(run.f, { x: -4, s: stump.s })
  Object.assign(run.p, { x: 0.5, s: stump.s })
  walk(run, 1)
  assert.ok(run.f.wind > 0)
  assert.equal(run.p.gold, 0)
  walk(run, 31)
  assert.ok(run.p.hp < tuning.knight.hearts)
  assert.equal(run.p.gold, 0)
})

test('bait a second rush from the starting position, dodge and earn eight gold once', () => {
  const run = visit()
  walk(run, 14, 1)
  walk(run, 19, 0, 1)
  walk(run, 51)
  assert.ok(run.f.wind > 0)
  assert.equal(run.p.gold, 0)
  run.dodge()
  walk(run, 22)
  assert.equal(run.impact.broken, true)
  assert.equal(run.p.hp, tuning.knight.hearts)
  assert.equal(run.p.gold, 8)
  walk(run, 220)
  assert.equal(run.p.gold, 8)
  assert.equal(visit().p.gold, 0)
})

// Boar Run in the journey, with the real battle rules.
const zone = 25
function encounter(x, s, options) {
  const p = { ...initial(), zone, x, s, ...options }
  const [f] = foes(zone)
  Object.assign(f, { hp: 8, max: 8, range: tuning.enemies.boar.range, cd: 0, stun: 0, wind: 0, flash: 0, walked: 0 })
  const paid = []
  const battle = startBattle(p, { items: [], enemies: [f], spark() {}, hurt() {} },
    o => { p.cleared[o.id] = true }, () => {}, gold => paid.push(gold))
  const tick = (n, dx = 0, ds = 0, swing = false) => { for (let j = 0; j < n; j++) battle.tick(0.025, dx, ds, swing) }
  return { p, f, battle, paid, tick }
}

test('in the journey, baiting the boar into the stump pays eight gold once', () => {
  const { p, f, battle, paid, tick } = encounter(3, 12.6)
  Object.assign(f, { x: -3, s: 9 })
  Object.assign(p, { x: 4, s: 12.4 })
  tick(1, 0, 0.1)
  assert.ok(f.charge)
  Object.assign(p, { x: -2, s: 4 })
  tick(80)
  assert.deepEqual([p.coins, paid, p.flags[zone + 'stump'], p.hp], [8, [8], true, initial().hp])
  assert.ok(battle.hero.impact === null || battle.hero.impact.broken)
  // The boar has worked off its temper. Now it only paces.
  Object.assign(p, { x: 0, s: 8 })
  tick(300, 0, 0.01)
  assert.ok(!f.charge)
  assert.deepEqual([p.coins, p.hp], [8, initial().hp])
  // Until someone hits it.
  f.hp--
  Object.assign(f, { x: -4, s: 10.5 })
  tick(2)
  assert.ok(f.charge)
})

test('the boar takes real hearts, falls to the sword and comes back until the stump breaks', () => {
  const { p, f, tick } = encounter(-3, 10.5)
  tick(70, 0, 0.1)
  assert.equal(p.hp, initial().hp - tuning.enemies.boar.damage)
  Object.assign(p, { x: f.x - 1, s: f.s, hp: 99 })
  for (let n = 0; n < 60 && f.hp; n++) {
    Object.assign(p, { x: f.x - 1, s: f.s })
    tick(10, 0, 0, true)
  }
  assert.equal(f.hp, 0)
  assert.ok(p.cleared[f.id] && !gone(p, f))
  p.flags[zone + 'stump'] = true
  assert.ok(gone(p, f))
})

test('movement and dodges follow the screen when the camera turns', () => {
  const p = { ...initial(), zone: 24, x: -5, s: 5 }
  const battle = startBattle(p, { items: [], enemies: [], yaw: Math.PI / 2 })
  battle.tick(0.1, 0, 1, false)
  assert.ok(p.x > -4.6 && Math.abs(p.s - 5) < 1e-6)
  const { s } = p
  battle.dodge(1, 0)
  battle.tick(0.1, 0, 0, false)
  assert.ok(p.s < s)
  assert.equal(battle.hero.move, 'side')
})
