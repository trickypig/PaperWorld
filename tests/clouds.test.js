import test from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { aboveHole, accessible, destination, foes, initial, points, progress, zones } from '../src/story.js'
import { canOpenGate } from '../src/gate.js'
import { startBattle } from '../src/battle.js'
import { tuning } from '../src/tuning.js'

const { ram: { windup: ramWindup }, jelly: { windup: lightningWindup } } = tuning.enemies
const { plungeTime } = tuning.hazards

test('the Cloud Isles follow the King on old and finished saves without changing the crown quest', () => {
  for (const finished of [false, true]) {
    const p = { ...initial(), unlocked: 8, finished, flags: { '8heron': true } }
    assert.ok(!accessible(p, 15))
    p.flags['14king'] = true
    assert.equal(destination(14), 15)
    assert.deepEqual([15, 16, 17].map(i => accessible(p, i)), [true, false, false])
    for (const i of [15, 16, 17]) {
      p.zone = i
      p.marks[i] = true
      assert.ok(accessible(p, i))
      assert.equal(progress(p)[2], ['chime', 'enemy', 'roc'][i - 15])
      assert.ok(!canOpenGate(p))
      for (const o of points(i).filter(o => o.type === 'chime')) {
        assert.ok(!canOpenGate(p))
        p.flags[o.id] = true
      }
      for (const f of foes(i)) {
        if (i === 16) assert.ok(!canOpenGate(p))
        p.cleared[f.id] = true
      }
      if (i === 17) p.flags['17roc'] = true
      assert.ok(canOpenGate(p))
      assert.equal(destination(i), i === 17 ? 0 : i + 1)
    }
    p.zone = 0
    assert.equal(progress(p)[2], finished ? null : 'bram')
  }
})

test('every gap has a walkable bypass and keeps props and checkpoint landings clear', () => {
  for (const i of [15, 16, 17]) {
    const z = zones[i]
    for (const o of points(i)) {
      assert.ok(!aboveHole(z, o.x, o.s, 1.4), o.id)
      if (o.type === 'well') assert.ok(!aboveHole(z, 0, o.s - 2.8, 1.5))
    }
    for (const h of z.holes) {
      assert.ok(aboveHole(z, h.x, h.s))
      assert.ok(!aboveHole(z, h.x + h.w - 0.2, h.s + h.d - 0.2))
      const side = h.x < 0 ? 1 : -1
      for (let s = h.s - h.d; s <= h.s + h.d; s++)
        assert.ok(!aboveHole(z, side * (z.width - 1.4), s, 0.6))
    }
  }
})

function encounter(type, x, s) {
  const p = { ...initial(), zone: 15, x: 0, s: 14 }
  const foe = {
    x, s, type, hp: 30, max: 30, cd: 0, wind: 0, flash: 0, stun: 0, walked: 0,
    range: type === 'jelly' ? 1.65 : 5.5, boss: type === 'roc',
  }
  const shots = []
  let deaths = 0
  const battle = startBattle(p, {
    items: [], enemies: type ? [foe] : [], spark() {}, hurt() {},
    shot(kind) { shots.push(kind); return new Object3D() },
  }, () => {}, () => deaths++)
  function advance(seconds, dx = 0, ds = 0) {
    for (let n = 0; n < Math.round(seconds * 60); n++) battle.tick(1 / 60, dx, ds, false)
  }
  return { p, foe, battle, shots, advance, deaths: () => deaths }
}

test('walking and rolling into a hole cost one heart and undo residual movement', () => {
  for (const roll of [false, true]) {
    const { p, advance, battle } = encounter()
    if (roll) battle.dodge(0, 1)
    advance(0.4, 0, 1)
    assert.ok(battle.hero.fall)
    assert.ok(aboveHole(zones[15], p.x, p.s))
    battle.dodge(0, 1)
    battle.attack()
    advance(plungeTime + 0.1)
    assert.equal(p.hp, 4)
    assert.ok(battle.hero.safe > 0)
    assert.ok(!aboveHole(zones[15], p.x, p.s, 1.2))
    assert.equal(battle.hero.dodge, 0)
    assert.equal(battle.hero.attack, 0)
  }
})

test('a lethal fall uses the existing checkpoint defeat handler once', () => {
  const { p, advance, deaths } = encounter()
  p.hp = 1
  advance(0.42, 0, 1)
  advance(1)
  assert.equal(p.hp, 0)
  assert.equal(deaths(), 1)
})

test('a Gale Ram flies around the knight to push toward the hole and commits before the sidestep', () => {
  for (const evade of [false, true]) {
    const { p, foe, advance, battle } = encounter('ram', 3, 15)
    for (let j = 0; j < 100 && !foe.gust; j++) advance(1 / 60)
    assert.equal(foe.wind, ramWindup)
    assert.ok(foe.gust.s > 0.95 && foe.s < p.s)
    if (evade) advance(0.4, 1)
    else advance(0.4)
    advance(ramWindup - 0.4 + 0.22)
    assert.equal(Boolean(battle.hero.fall), !evade)
    advance(plungeTime)
    assert.equal(p.hp, evade ? 5 : 4)
  }
})

test('a timed dodge protects against the gust even within its path', () => {
  const { p, advance, battle } = encounter('ram', 0, 11.4)
  advance(ramWindup - 0.03)
  battle.dodge(0, -1)
  advance(0.6)
  assert.ok(p.s < 11)
  assert.equal(p.hp, 5)
})

test('a Storm Jelly locks the strike site and the Roc follows a gust with a feather fan', () => {
  for (const leave of [false, true]) {
    const { p, foe, advance } = encounter('jelly', 2, 18)
    advance(1 / 60)
    assert.equal(foe.wind, lightningWindup)
    advance(0.5, leave ? 1 : 0)
    assert.deepEqual(foe.strike, { x: 0, s: 14 })
    advance(0.6)
    assert.ok(foe.lightning > 0)
    assert.equal(p.hp, leave ? 5 : 4)
  }
  for (const hp of [30, 12]) {
    const { foe, advance, shots } = encounter('roc', 0, 17)
    foe.hp = hp
    advance(1 / 60)
    assert.equal(foe.wind, 0.88)
    advance(1.1 - 1 / 60)
    assert.ok(foe.volley)
    advance(2.2)
    assert.deepEqual(shots, Array(hp === 30 ? 5 : 9).fill('feather'))
    assert.equal(foe.volley, false)
  }
})
