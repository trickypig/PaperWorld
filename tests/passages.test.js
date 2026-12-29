import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, Vector3 } from 'three'
import { startBattle } from '../src/battle.js'
import { exits, passageOn, paths, positions } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { passages } from '../src/passages.js'
import { accessible, center, checkpoint, crossPath, foes, initial, mapOrder, points, progress, roadCoins, zones } from '../src/story.js'
import { scenery } from '../src/world.js'

const village = 0, cider = 20, road = passageOn('market')

function setOut(from, path = 'market') {
  const p = { ...initial(), zone: from, hp: 2, potions: 0 }
  crossPath(p, exits(from).find(o => o.path === path))
  return p
}

test('every passage joins two places and stays off the map', () => {
  for (const { path } of passages) {
    const i = passageOn(path)
    assert.equal(zones[i].passage.path, path)
    assert.ok(paths.some(([id]) => id === path))
    assert.ok(!positions.has(i) && !mapOrder.includes(i))
    assert.ok(!accessible({ ...initial(), unlocked: 8 }, i))
  }
  assert.equal(passageOn('cartRoad'), null)
})

test('walk up the screen from either end, and turn back without discovering the far side', () => {
  for (const [from, to] of [[village, cider], [cider, village]]) {
    const p = setOut(from)
    assert.equal(p.zone, road)
    assert.deepEqual([p.hp, p.potions], [2, 0])
    assert.equal(progress(p)[1], 'To ' + zones[to].name)
    assert.equal(progress(p)[2], null)
    const [back, on] = exits(road, from)
    assert.deepEqual([back.to, on.to], [from, to])
    assert.ok(back.s < 2 && on.s > zones[road].length - 2)
    for (const o of [...points(road, from), ...foes(road, from)])
      assert.ok(Math.hypot(o.x - p.x, o.s - p.s) > (o.type === 'path' ? 2.55 : 15))
    const battle = startBattle(p, { items: points(road, from), enemies: [] })
    assert.equal(battle.hero.angle, Math.PI)
    // Steer along the middle of the road, away from the camera.
    for (let n = 0; n < 2000 && Math.hypot(on.x - p.x, on.s - p.s) > 2.4; n++)
      battle.tick(0.033, Math.max(-1, Math.min(1, center(road, p.s + 1) - p.x)), 1, false)
    assert.ok(Math.hypot(on.x - p.x, on.s - p.s) < 2.55)
    const turnedBack = structuredClone(p)
    crossPath(turnedBack, back)
    assert.equal(turnedBack.zone, from)
    assert.ok(!turnedBack.paths.market && accessible(turnedBack, cider) === (from === cider))
    crossPath(p, on)
    assert.equal(p.zone, to)
    assert.equal(p.origin, null)
    assert.ok(p.paths.market)
    assert.equal(p.entrance, 'market')
  }
})

test('both directions share one layout, turned around', () => {
  const { length } = zones[road]
  for (const list of [foes, roadCoins]) {
    const there = list(road, village), back = list(road, cider)
    assert.ok(there.length)
    there.forEach((o, n) => {
      assert.equal(back[n].id, o.id)
      assert.ok(Math.abs(back[n].x + o.x) < 1e-9 && Math.abs(back[n].s + o.s - length) < 1e-9)
      assert.ok(Math.abs(back[n].x - center(road, back[n].s)) < zones[road].width - 0.73)
    })
  }
  // The scenery turns with them.
  const land = [false, true].map(turned => {
    const parent = new Group()
    scenery(parent, road, turned)(5)
    parent.updateMatrixWorld(true)
    return parent.children[0]
  })
  const [a, b] = land.map(g => g.localToWorld(new Vector3(1.5, 0, -10)))
  assert.ok(Math.abs(a.x + b.x) < 1e-9 && Math.abs(a.z + b.z + length) < 1e-9)
})

test('falling or leaving partway returns to the sign the knight set out from', () => {
  for (const from of [village, cider]) {
    const p = setOut(from)
    Object.assign(p, { s: 40, coins: 7, cleared: { 'market-0': true } })
    assert.deepEqual(checkpoint(p), [from, 0, 'market'])
    const back = restore(JSON.parse(JSON.stringify(p)))
    const { arrival } = exits(from).find(o => o.path === 'market')
    assert.deepEqual([back.zone, back.x, back.s, back.origin], [from, arrival.x, arrival.s, null])
    assert.deepEqual([back.hp, back.coins, back.cleared], [2, 7, { 'market-0': true }])
    // Later areas can move the passages along the list.
    assert.equal(restore({ ...p, zone: 999 }).zone, from)
  }
})
