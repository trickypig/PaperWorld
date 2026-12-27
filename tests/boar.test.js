import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle, dist } from '../src/battle.js'
import { initial, foes, center, zones } from '../src/story.js'

function encounter() {
  const p = { ...initial(), zone: 1, x: 2, s: 12 }
  const boar = {
    type: 'boar',
    x: 2,
    s: 18,
    hp: 5,
    cd: 0,
    wind: 0,
    stun: 0,
    flash: 0,
    walked: 0,
  }
  const battle = startBattle(p, { enemies: [boar], items: [], spark() {}, hurt() {} })
  function advance(frames, x = 0, s = 0) {
    for (let i = 0; i < frames; i++) battle.tick(1 / 60, x, s, false)
  }
  return { p, boar, battle, advance }
}

test('Bramble Boars use existing encounter slots in both woodland areas', () => {
  for (const zone of [1, 9]) {
    const enemies = foes(zone)
    assert.equal(enemies.length, 7)
    assert.equal(enemies[3].type, 'boar')
    assert.ok(enemies.some((f) => f.type === 'spider'))
  }
})

test('a sidestep leaves the boar on its original line and exposed while it recovers', () => {
  const { p, boar, battle, advance } = encounter()
  advance(1)
  assert.ok(boar.wind > 0.7)
  const end = boar.s - boar.charge.length
  advance(14, 1)
  advance(30)
  assert.equal(boar.s, 18)
  advance(54)
  assert.equal(p.hp, 5)
  assert.equal(boar.x, 2)
  assert.ok(Math.abs(boar.s - end) < 1e-6)
  assert.ok(boar.charge.rest > 1.2)
  battle.attack()
  assert.equal(boar.hp, 4)
  advance(70)
  assert.ok(boar.charge.rest > 0)
  assert.ok(Math.abs(boar.s - end) < 1e-6)
  advance(25)
  assert.ok(boar.wind > 0)
})

test('a hit deals two hearts, breaks silk and pushes the knight clear of the skid', () => {
  const { p, boar, battle, advance } = encounter()
  advance(49)
  battle.hero.webbed = 1.65
  advance(50)
  assert.equal(p.hp, 3)
  assert.equal(battle.hero.webbed, 0)
  assert.ok(p.s < 10 && p.x === 2)
  assert.ok(dist(p, boar) > 1.6)
  assert.ok(boar.charge.rest > 0)
})

test('dodging through the tusks prevents both damage and knockback', () => {
  const { p, battle, advance } = encounter()
  advance(52)
  battle.dodge(0, 1)
  advance(50)
  assert.equal(p.hp, 5)
  assert.ok(Math.abs(p.s - (12 + 14 * 0.248)) < 1e-6)
})

test('a cross-road charge ends at the indicated road edge', () => {
  const { p, boar, advance } = encounter()
  const edge = center(1, p.s) + zones[1].width - 0.73
  boar.s = p.s
  p.x = edge - 0.25
  advance(1)
  const end = boar.x + boar.charge.length
  assert.ok(end <= edge && end >= edge - 0.11)
  advance(18, 0, 1)
  advance(90)
  assert.ok(Math.abs(boar.x - end) < 1e-6)
  assert.equal(boar.s, 12)
  assert.equal(p.hp, 5)
})
