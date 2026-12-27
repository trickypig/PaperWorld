import test from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { accessible, destination, foes, initial, points, progress, zones } from '../src/story.js'
import { canOpenGate } from '../src/gate.js'
import { startBattle, dist } from '../src/battle.js'
import { tuning } from '../src/tuning.js'

const { cap: { windup: capWindup }, crab: { windup: crabWindup }, king } = tuning.enemies
const { fallTime, radius: fallRadius } = king.rockfall
const { dodgeTravel } = tuning.knight

test('the Heron alone unlocks the first cave on both old and finished saves', () => {
  for (const finished of [false, true]) {
    const p = { ...initial(), unlocked: 8, finished }
    const caves = [12, 13, 14]
    assert.ok(caves.every(i => !accessible(p, i)))
    p.flags['8heron'] = true
    assert.deepEqual(caves.map(i => accessible(p, i)), [true, false, false])
    for (const i of caves) {
      p.zone = i
      assert.equal(zones[i].sky, 'cave')
      assert.ok(accessible(p, i))
      assert.ok(!canOpenGate(p))
      assert.equal(progress(p)[2], ['lamp', 'enemy', 'king'][i - 12])
      for (const item of points(i).filter(o => o.type === 'lamp')) {
        assert.ok(!canOpenGate(p))
        p.flags[item.id] = true
      }
      for (const f of foes(i).filter(f => f.type !== 'bat')) p.cleared[f.id] = true
      if (i === 14) p.flags['14king'] = true
      assert.ok(canOpenGate(p))
      const next = destination(i)
      assert.equal(next, i + 1)
      if (i < 14) {
        assert.ok(!accessible(p, next))
        p.marks[next] = true
      } else assert.ok(accessible(p, next))
    }
    p.zone = 0
    assert.equal(progress(p)[2], finished ? null : 'bram')
  }
})

function encounter(type, distance) {
  const p = { ...initial(), zone: 14, s: 20 }
  const foe = {
    type, boss: type === 'king', x: 0, s: p.s + distance, range: type === 'king' ? 4.1 : 2.85,
    hp: 20, max: 20, wind: 0, cd: 0, stun: 0, flash: 0, walked: 0,
  }
  const shots = []
  const battle = startBattle(p, {
    items: [], enemies: [foe], spark() {}, hurt() {},
    shot(kind) {
      const model = new Object3D()
      model.name = kind
      shots.push(model)
      return model
    },
  }, () => {})
  function advance(seconds) {
    for (let j = 0; j < Math.round(seconds * 60); j++) battle.tick(1 / 60, 0, 0, false)
  }
  advance(1 / 60)
  return { p, foe, battle, shots, advance }
}

test('Cinder Caps commit to a three-spore fan before the knight sidesteps', () => {
  for (const step of [0, 4]) {
    const { p, foe, shots, advance } = encounter('cap', 6)
    assert.equal(foe.wind, capWindup)
    p.x = step
    advance(0.6)
    assert.equal(shots.length, 0)
    advance(0.2)
    assert.deepEqual(shots.map(o => o.name), ['spore', 'spore', 'spore'])
    assert.ok(shots[0].position.x > 0 && shots[2].position.x < 0)
    advance(1.2)
    assert.equal(p.hp, step ? 5 : 4)
  }
})

test('crab slams respect the red circle, rolls and the Moon clasp', () => {
  for (const action of ['stay', 'leave', 'roll', 'clasp']) {
    const { p, foe, battle, shots, advance } = encounter('crab', 2)
    assert.equal(foe.wind, crabWindup)
    advance(0.7)
    assert.equal(p.hp, 5)
    if (action === 'leave') p.s -= 2
    if (action === 'roll') battle.dodge(0, 1)
    if (action === 'clasp') p.flags['Moon clasp'] = true
    advance(0.22)
    assert.equal(p.hp, action === 'stay' ? 3 : action === 'clasp' ? 4 : 5)
    assert.equal(shots.length, 4)
    assert.ok(foe.cd > 1)
  }
})

test('the King marks fixed sites, then hits only those circles once, without firing shards', () => {
  for (const hp of [20, 9]) {
    const { p, foe, shots, advance } = encounter('king', 3)
    foe.hp = hp
    advance(crabWindup)
    const sites = structuredClone(foe.rockfall.sites)
    assert.equal(sites.length, hp === 20 ? 5 : 8)
    assert.deepEqual(sites[0], { x: p.x, s: p.s })
    Object.assign(p, sites[1])
    advance(fallTime - 0.06)
    assert.deepEqual(foe.rockfall.sites, sites)
    assert.equal(p.hp, 5)
    advance(0.1)
    assert.equal(p.hp, 3)
    advance(0.6)
    assert.equal(foe.rockfall, null)
    assert.equal(shots.length, 0)
    assert.equal(p.hp, 3)
  }
})

test('each rockfall leaves space for a lateral dodge, including at the arena walls', () => {
  const edge = zones[14].width - 0.73
  for (const x of [-edge, -3, 0, 3, edge]) {
    const { p, foe, battle, advance } = encounter('king', 3)
    p.x = foe.x = x
    foe.hp = 8
    advance(crabWindup)
    const { sites } = foe.rockfall
    const direction = [-1, 1].find(side => {
      const end = { x: x + side * 14 * dodgeTravel, s: p.s }
      return Math.abs(end.x) <= edge && sites.every(site => dist(site, end) > fallRadius)
    })
    assert.ok(direction)
    battle.dodge(direction, 0)
    advance(fallTime + 0.1)
    assert.equal(battle.hero.safe, 0)
    assert.equal(p.hp, 5)
  }
})

test('rockfall honors the marked radius and Moon clasp, and ends when the King dies', () => {
  for (const action of ['inside', 'outside', 'defeat']) {
    const { p, foe, battle, advance } = encounter('king', 3)
    p.flags['Moon clasp'] = true
    advance(crabWindup)
    if (action === 'defeat') {
      p.damage = 30
      battle.attack()
      assert.equal(foe.hp, 0)
      assert.equal(foe.rockfall, null)
    } else p.x = fallRadius + (action === 'inside' ? -0.01 : 0.01)
    advance(fallTime + 0.1)
    assert.equal(p.hp, action === 'inside' ? 4 : 5)
  }
})
