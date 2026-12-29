import test from 'node:test'
import assert from 'node:assert/strict'
import { canStand, gap, hollow, log, patrol, spawn, stump } from '../src/clearings/boar/layout.js'
import { visit } from '../src/clearings/boar/visit.js'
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
