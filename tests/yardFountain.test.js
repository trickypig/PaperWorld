import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { exits, walkable } from '../src/clearings/layout.js'
import { duckGap, pond, pondDistance, swim } from '../src/clearings/west/layout.js'
import { startBattle } from '../src/battle.js'
import { arrive, checkpoint, initial, points, rest } from '../src/story.js'

const yard = 28
// The radius of the fountain's stone base.
const basin = 1.07
const well = () => points(yard).find(o => o.type === 'well')

test('the fountain overlaps the top of the pond and stays off the road', () => {
  const o = well()
  assert.ok(o)
  assert.ok(o.s + basin < 3.35, 'on the road')
  assert.ok(pondDistance(o.x, o.s - basin) < 0.9, 'clear of the pond')
  assert.ok(pondDistance(o.x, o.s + basin) > 1.04, 'surrounded by water')
  for (let x = -7; x < 14; x += 0.2) assert.ok(walkable(yard, x, 4.3))
  // Every other landmark and arrival stays out of its basin.
  for (const other of points(yard)) {
    if (other === o || other.type === 'well') continue
    assert.ok(Math.hypot(other.x - o.x, other.s - o.s) > 2.2, other.id)
  }
  for (const { arrival, path } of exits(yard)) assert.ok(Math.hypot(arrival.x - o.x, arrival.s - o.s) > 2.2, path)
})

test('a knight who rests in Mill Yard wakes beside its fountain', () => {
  const p = { ...initial(), hp: 1, potions: 0 }
  arrive(p, yard, 0, 'loftStairs')
  rest(p, well())
  assert.ok(p.hp > 1 && p.potions > 0)
  arrive(p, ...checkpoint(p))
  const near = () => Math.hypot(p.x - well().x, p.s - well().s)
  assert.ok(near() < 3.2 && near() > 1.38)
  assert.ok(walkable(yard, p.x, p.s))
  // It still holds after a second fall.
  arrive(p, ...checkpoint(p))
  assert.ok(near() < 3.2)
  // Coming back by a path moves the checkpoint to that path.
  arrive(p, yard, 0, 'flourRoad')
  assert.equal(p.entrance, 'flourRoad')
  assert.ok(near() > 3.2)
})

test('walking around the basin never pushes the knight into the pond', () => {
  const o = well()
  for (let x = -4; x < 3; x += 0.25) for (const dx of [-1, 0, 1]) {
    const p = { ...initial(), zone: yard, x, s: 4.4 }
    const battle = startBattle(p, { items: points(yard), enemies: [], spark() {} })
    for (let n = 0; n < 60; n++) {
      battle.tick(0.025, dx, -1, false)
      assert.ok(walkable(yard, p.x, p.s), [x, dx, p.x, p.s].join())
      assert.ok(Math.hypot(p.x - o.x, p.s - o.s) > basin)
    }
  }
})

test('the ducks swim a figure eight that clears the fountain, the banks and each other', () => {
  const o = well(), lobes = new Set()
  for (let u = 0; u < Math.PI * 2; u += 0.02) {
    const ducks = [0, 1, 2].map(n => swim(u - n * duckGap))
    for (const { x, s, angle } of ducks) {
      // From beak to tail.
      for (const reach of [0.54, 0, -0.48]) {
        const at = [x + reach * Math.cos(angle), s + reach * Math.sin(angle)]
        assert.ok(Math.hypot(at[0] - o.x, at[1] - o.s) > basin + 0.15, 'fountain at ' + u)
        assert.ok(pondDistance(...at) < 0.92, 'bank at ' + u)
      }
      lobes.add(Math.sign(Math.round(x - pond.x)) + ',' + Math.sign(Math.round(4 * (s - swim(0).s))))
    }
    assert.ok(Math.hypot(ducks[0].x - ducks[1].x, ducks[0].s - ducks[1].s) > 0.75, 'ducks at ' + u)
    const next = swim(u + 0.001)
    const turn = Math.atan2(next.s - ducks[0].s, next.x - ducks[0].x) - ducks[0].angle
    assert.ok(Math.cos(turn) > 0.999, 'swims beak first')
  }
  for (const corner of ['-1,-1', '-1,1', '1,-1', '1,1']) assert.ok(lobes.has(corner))
})
