import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { center, foes, initial, progress, roostHeight, zones } from '../src/story.js'
import { canOpenGate } from '../src/gate.js'

function encounter(zone = 6) {
  const spawn = foes(zone).find((f) => f.type === 'bat')
  const bat = { ...spawn, hp: 2, wind: 0, cd: 0, flash: 0, stun: 0 }
  const mid = center(zone, spawn.s)
  const p = { ...initial(), zone, x: mid, s: spawn.s }
  const world = { enemies: [bat], items: [], spark() {}, hurt() {} }
  const battle = startBattle(p, world, (f) => { p.cleared[f.id] = true })
  function advance(frames, forward = 0) {
    for (let i = 0; i < frames; i++) {
      battle.tick(1 / 60, 0, forward, false)
      assert.equal(bat.s, spawn.s)
    }
  }
  return { spawn, bat, mid, p, battle, advance }
}

test('Bats only appear in chapels and caves and never count toward clearing the guards', () => {
  zones.forEach((z, zone) => {
    assert.equal(foes(zone).some((f) => f.type === 'bat'), ['chapel', 'cave'].includes(z.sky))
  })
  for (const zone of [7, 11, 13]) {
    const p = { ...initial(), zone }
    const guards = foes(zone).filter((f) => f.type !== 'bat')
    for (const guard of guards) {
      assert.equal(progress(p)[2], 'enemy')
      p.cleared[guard.id] = true
    }
    assert.equal(canOpenGate(p), true)
  }
})

test('a Bat waits overhead, crosses a curved trail and returns if the knight stays', () => {
  const { spawn, bat, mid, p, advance } = encounter(11)
  p.s -= 8
  advance(240)
  assert.equal(bat.x, spawn.x)
  assert.equal(bat.y, roostHeight)
  p.s = bat.s
  advance(10)
  assert.ok(bat.wind > 0)
  advance(50)
  assert.ok(Math.abs(bat.x - mid) < 0.3 && bat.y < 1.1)
  assert.equal(p.hp, 4)
  advance(55)
  assert.ok(Math.abs(bat.x + spawn.x - 2 * mid) < 1e-6)
  assert.equal(bat.y, roostHeight)
  advance(160)
  assert.equal(bat.x, spawn.x)
  assert.equal(bat.y, roostHeight)
  assert.equal(p.hp, 3)
})

test('even extended reach misses a perched Bat, but a low hit protects the knight for that pass', () => {
  const { spawn, bat, mid, p, battle, advance } = encounter()
  p.flags['Gale feather'] = true
  p.x = bat.x
  battle.attack()
  assert.equal(bat.hp, 2)
  p.x = mid
  p.s -= 0.5
  advance(49)
  battle.attack()
  assert.equal(bat.hp, 1)
  assert.equal(bat.s, spawn.s)
  advance(69)
  assert.equal(p.hp, 5)
  assert.equal(bat.x, -spawn.x)
  advance(90)
  battle.attack()
  assert.equal(bat.hp, 0)
  assert.ok(p.cleared[bat.id])
})

test('a straight run meets the dive, but a forward roll lets the knight leave the Bat behind', () => {
  for (const dodge of [false, true]) {
    const { spawn, bat, p, battle, advance } = encounter()
    p.s -= 8
    advance(68, 1)
    if (dodge) battle.dodge(0, 1)
    advance(150, 1)
    assert.equal(p.hp, dodge ? 5 : 4)
    assert.equal(bat.hp, 2)
    assert.equal(bat.x, -spawn.x)
    advance(220)
    assert.equal(bat.x, -spawn.x)
    assert.equal(bat.y, roostHeight)
    assert.equal(bat.wind, 0)
  }
})
