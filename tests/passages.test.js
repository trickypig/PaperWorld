import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group, Vector3 } from 'three'
import { startBattle } from '../src/battle.js'
import { exits, leaving, passageOn, paths, positions } from '../src/clearings/layout.js'
import { restore } from '../src/game/save.js'
import { passages } from '../src/passages.js'
import { accessible, center, checkpoint, crossPath, foes, ground, incline, initial, mapOrder, points, progress, roadCoins, zones } from '../src/story.js'
import { makeEnemy } from '../src/looks/index.js'
import { drape } from '../src/slopes.js'
import { scenery } from '../src/world.js'

const village = 0, cider = 20, road = passageOn('market')

function setOut(from, path = 'market') {
  const p = { ...initial(), zone: from, hp: 2, potions: 0 }
  crossPath(p, exits(from).find(o => o.path === path))
  return p
}

test('the post and western clearings have permanent IDs and separate roads', () => {
  assert.deepEqual(zones.slice(26, 29).map(z => z.name), ['Old Post', 'Wheatfields', 'Mill Yard'])
  assert.ok(passages.every(({ path }) => passageOn(path) > 28))
  assert.equal(new Set([...positions.values()].map(cell => cell.join(','))).size, positions.size)
})

test('western travel reloads at the correct end', () => {
  for (const from of [27, 28]) {
    const p = setOut(from, 'flourRoad')
    assert.equal(restore(structuredClone(p)).zone, from)
    assert.ok(foes(p.zone, from).every(f => f.s > 15 && f.s < zones[p.zone].length - 15))
    crossPath(p, exits(p.zone, from)[0])
    assert.equal(p.zone, from)
    assert.ok(!p.paths.flourRoad)
  }
})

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
      if (o.type === 'path') assert.ok(!leaving(p, o, Math.PI))
      else assert.ok(Math.hypot(o.x - p.x, o.s - p.s) > 15)
    // Turning around on the spot is enough to go back.
    assert.ok(leaving(p, back, 0) && !leaving(p, on, 0))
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

test('the northern roads climb going up, descend coming back and are level at both ends', () => {
  for (const [path, low, high] of [['hillRoad', cider, 24], ['riverRoad', 21, 25], ['postRoad', 1, 26]]) {
    const i = passageOn(path), { length, passage } = zones[i], { height } = passage.climb
    for (let s = 0; s < length; s++) {
      assert.ok(incline(i, s, low) >= 0 && incline(i, s, high) <= 0)
      assert.ok(ground(i, s + 1, low) >= ground(i, s, low) && ground(i, s + 1, high) <= ground(i, s, high))
      assert.ok(Math.abs(ground(i, s, low) - ground(i, length - s, high)) < 1e-9)
      // The slope matches the ground.
      const measured = (ground(i, s + 0.01, low) - ground(i, s - 0.01, low)) / 0.02
      assert.ok(Math.abs(measured - incline(i, s, low)) < 1e-3)
    }
    for (const s of [0, 5, length - 5, length]) assert.ok([0, height].includes(ground(i, s, low)))
    assert.ok(foes(i, low).length > foes(road, village).length)
    for (const from of [low, high]) {
      const p = setOut(from, path)
      for (const f of foes(i, from)) {
        assert.ok(Math.hypot(f.x - p.x, f.s - p.s) > 15, path + ' ' + f.type)
        assert.ok(Math.abs(f.x - center(i, f.s)) < zones[i].width - 0.73)
      }
      const [, on] = exits(i, from)
      const battle = startBattle(p, { items: points(i, from), enemies: [] })
      for (let n = 0; n < 2600 && Math.hypot(on.x - p.x, on.s - p.s) > 2.4; n++)
        battle.tick(0.033, Math.max(-1, Math.min(1, center(i, p.s + 1) - p.x)), 1, false)
      crossPath(p, on)
      assert.equal(p.zone, from === low ? high : low)
      const back = restore({ ...setOut(from, path), s: 40 })
      assert.deepEqual([back.zone, back.origin], [from, null])
    }
  }
  assert.equal(ground(road, 40, village), 0)
})

test('the climbing roads build in both directions, and warnings lie on the slope', () => {
  for (const path of ['hillRoad', 'riverRoad', 'postRoad'])
    for (const turned of [false, true]) {
      const draw = scenery(new Group(), passageOn(path), turned)
      for (const s of [2, 40, 78, 86]) draw(s, 0.033, 0, false)
    }
  const { ring } = makeEnemy(new Group(), 'boar', 1.6)
  ring.position.set(1, 5, -30)
  ring.rotation.y = 0.7
  ring.scale.z = 8
  const floor = (x, s) => s * s * 0.01
  ring.position.y = floor(1, 30) + 0.087
  drape(ring, floor)
  ring.updateMatrixWorld(true)
  const at = new Vector3(), { position } = ring.geometry.attributes
  for (let n = 0; n < position.count; n++) {
    at.fromBufferAttribute(position, n).applyMatrix4(ring.matrixWorld)
    assert.ok(Math.abs(at.y - floor(at.x, -at.z) - 0.087) < 1e-3)
  }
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
    // Saves from before passage IDs were fixed still return to the correct origin.
    assert.equal(restore({ ...p, zone: 999 }).zone, from)
  }
})
