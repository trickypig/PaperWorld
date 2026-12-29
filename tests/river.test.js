import test from 'node:test'
import assert from 'node:assert/strict'
import { startRun } from '../src/side/run.js'
import { banks, returnPlank, river, wheels } from '../src/side/levels/river/level.js'

test('the spillway bell drops a walkable return plank, including on reload', () => {
  for (const won of [false, true]) {
    const run = startRun(river, { check: river.bell.x, plank: returnPlank, won })
    if (!won) run.attack()
    for (let j = 0; j < 80; j++) run.step(1 / 120, 0)
    assert.ok(run.player.won)
    for (let j = 0; j < 1200 && run.player.x > 0; j++) {
      run.step(1 / 120, -1)
      if (run.player.x >= 2 && run.player.x < 44) assert.equal(run.player.floor, returnPlank)
      assert.ok(!run.player.fall)
    }
    assert.ok(run.player.x <= 0)
    assert.equal(run.player.floor, banks[0])
  }
})

const lanternBank = banks.find(b => b.checkpoint)

function crossing() {
  const run = startRun(river)
  function move(seconds, dir = 0, hold = false) {
    for (let i = 0; i < Math.round(seconds * 120); i++) run.step(1 / 120, dir, hold, false)
  }
  function leap(seconds) {
    run.jump()
    move(seconds, 1, true)
  }
  return { run, move, leap, p: run.player }
}

test('holding jump clears more height, without a second jump in midair', () => {
  const tap = crossing(), hold = crossing()
  tap.run.jump()
  tap.move(0.32)
  hold.run.jump()
  hold.move(0.32, 0, true)
  assert.ok(tap.p.y > 1 && hold.p.y > tap.p.y + 0.8)
  assert.equal(hold.run.below(), banks[0])
  hold.run.jump()
  hold.move(0.22, 0, true)
  assert.ok(hold.p.vy < 0)
  hold.move(0.4)
  assert.equal(hold.p.floor, banks[0])
})

test('late takeoff and a buffered jump on landing both work', () => {
  const { p, move, leap, run } = crossing()
  move(0.65, 1)
  assert.equal(p.floor, null)
  assert.equal(run.below(), null)
  leap(0.46)
  assert.ok(p.y > 2)
  move(0.29)
  run.jump()
  move(0.15)
  assert.ok(p.vy > 0 && p.y > banks[1].y)
})

test('a roll follows the chosen direction and cannot jump across open water', () => {
  const { p, run, move } = crossing()
  move(0.3, 1)
  run.dodge(1)
  move(0.2, -1)
  assert.ok(p.roll && p.x > 4)
  move(0.4)
  assert.ok(p.fall)
  move(0.65)
  assert.equal(p.x, 0)
  assert.equal(p.floor, banks[0])
})

function firstWheel() {
  const game = crossing()
  const { p, move, leap } = game
  move(0.35, 1)
  leap(0.7)
  move(0.3)
  assert.equal(p.floor, banks[1])
  leap(0.65)
  move(0.4)
  assert.equal(p.floor.wheel, wheels[0])
  const offset = p.x - p.floor.x
  move(2.3)
  assert.ok(Math.abs(p.x - p.floor.x - offset) < 0.001)
  leap(1.05)
  assert.equal(p.check, lanternBank.x)
  return game
}

test('missing a jump after the lantern returns the knight there with coins intact', () => {
  const { p, move } = firstWheel()
  move(0.93, 1)
  assert.ok(p.fall)
  const score = p.collected
  move(0.68)
  assert.equal(p.floor, banks[2])
  assert.equal(p.collected, score)
})

test('resuming at the lantern restores collected coins and only awards new ones', () => {
  const pickups = []
  const run = startRun(river, {
    check: lanternBank.x,
    taken: id => id < 7,
    collect: id => pickups.push(id),
  })
  assert.equal(run.player.floor, lanternBank)
  assert.equal(run.player.x, lanternBank.x)
  assert.equal(run.player.check, lanternBank.x)
  for (let i = 0; i < 44; i++) run.step(1 / 120, 1, false, false)
  assert.equal(run.player.collected, 7)
  assert.deepEqual(pickups, [])
  run.jump()
  for (let i = 0; i < 40; i++) run.step(1 / 120, 1, true, false)
  assert.deepEqual(pickups, [7])
})

test('both wheels can be crossed and the bell requires a strike', () => {
  const { p, run, move, leap } = firstWheel()
  move(0.2)
  move(0.35, 1)
  leap(0.7)
  move(0.25)
  assert.equal(p.floor, banks[3])
  leap(0.75)
  move(1.15)
  assert.equal(p.floor, banks[4])
  leap(0.65)
  move(1.95)
  assert.equal(p.floor.wheel, wheels[1])
  leap(0.65)
  move(0.45)
  assert.equal(p.floor, banks[5])
  assert.equal(p.collected, run.coins.length)
  assert.ok(run.nearBell() && !p.won)
  run.attack()
  move(0.2)
  assert.ok(p.won)
})
