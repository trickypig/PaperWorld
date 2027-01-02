import test from 'node:test'
import assert from 'node:assert/strict'
import { startBattle } from '../src/battle.js'
import { exits, leaving, walkable } from '../src/clearings/layout.js'
import { askOona, beacons, litStars } from '../src/clearings/highland/area.js'
import { routes, regionOf } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'
import { arrive, center, checkpoint, crossPath, foes, ground, initial, points, progress, rest, zones } from '../src/story.js'

test('the White Road opens off the high shelf, appears after a crossing and works downhill too', () => {
  const p = initial()
  arrive(p, 72, 0, 'snowbellPass')
  const road = zones[73]
  assert.equal(regionOf(74), 'frostpeak')
  assert.ok(road.length >= 100 && ground(73, road.length, 72) > 15)
  for (const [from, to] of [[72, 74], [74, 72]]) {
    const exit = exits(from).find(o => o.path === 'whiteRoad')
    assert.ok(walkable(from, exit.arrival.x, exit.arrival.s))
    assert.ok(walkable(from, exit.x, exit.s))
    crossPath(p, exit)
    assert.equal(p.zone, 73)
    assert.equal(p.origin, from)
    assert.equal(progress(p)[1], 'To ' + zones[to].name)
    assert.deepEqual(checkpoint(p), [from, 0, 'whiteRoad'])
    const restored = restore(structuredClone(p))
    assert.deepEqual([restored.zone, restored.x, restored.s], [from, exit.arrival.x, exit.arrival.s])
    if (from === 72) assert.ok(!p.paths.whiteRoad)
    crossPath(p, exits(73, from)[1])
    assert.equal(p.zone, to)
    assert.ok(p.paths.whiteRoad)
    assert.ok(routes(p, 'frostpeak').some(([path, a, b]) => path === 'whiteRoad' && a === 72 && b === 74))
  }
})

test('the road keeps every encounter, treasure and ledge at the same height in either direction', () => {
  const length = zones[73].length
  const onRoad = from => [...foes(73, from), ...points(73, from).filter(o => o.type === 'chest')]
  const downhill = onRoad(74)
  for (const o of onRoad(72)) {
    const back = downhill.find(b => b.id === o.id)
    assert.ok(back && back.type === o.type)
    assert.ok(o.s >= 15 && back.s >= 15)
    assert.equal(back.x, -o.x)
    assert.equal(back.s, length - o.s)
    assert.equal(ground(73, o.s, 72), ground(73, back.s, 74))
  }
})

test('the charging ram holds its line and leaves an opening on the bend', () => {
  const f = { ...foes(73, 72)[0], hp: 5, cd: 0, wind: 0, stun: 0, flash: 0, walked: 0 }
  assert.equal(f.type, 'frostRam')
  const p = { ...initial(), zone: 73, origin: 72, x: center(73, 15), s: 15 }
  const battle = startBattle(p, { enemies: [f], items: [], spark() {}, hurt() {} })
  battle.tick(1 / 60, 0, 0)
  assert.ok(f.wind > 0)
  const { x, s, length } = f.charge
  const end = [f.x + x * length, f.s + s * length]
  for (let i = 0; i < 118; i++) battle.tick(1 / 60, i < 23 ? -1 : 0, 0)
  assert.equal(p.hp, 5)
  assert.ok(f.charge.rest > 0)
  assert.ok(Math.hypot(f.x - end[0], f.s - end[1]) < 0.001)
})

test('the bridge is the crossing, both stars are reachable and the spring sets a safe checkpoint', () => {
  const p = initial()
  arrive(p, 74, 0, 'whiteRoad')
  const items = points(74), b = startBattle(p, { items, enemies: [] })
  const walk = (x, s) => {
    for (let i = 0; i < 300; i++) {
      const d = Math.hypot(x - p.x, s - p.s)
      if (d < 0.14) return
      b.tick(1 / 60, (x - p.x) / d, (s - p.s) / d)
    }
    assert.fail('Could not reach ' + [x, s])
  }
  assert.ok(!walkable(74, 2.5, 10.5))
  for (const [x, s] of [[0, 16], [-6.4, 16], [6.4, 16], [0, 16], [0, 18.4], [0, 6], [7, 6], [-4.1, 5.8]]) walk(x, s)
  rest(p, items.find(o => o.type === 'well'))
  arrive(p, ...checkpoint(p))
  assert.ok(walkable(74, p.x, p.s))
  walk(0, 5)
  walk(0, 0.3)
  assert.ok(leaving(p, exits(74)[0], b.hero.angle))
})

test('waystars can be lit in either order and the goats stay home across reloads', () => {
  const items = points(74).filter(o => o.type === 'waystar')
  assert.deepEqual(items.map(o => o.id), beacons.map(b => b.key))
  for (const first of [0, 1]) {
    const p = initial()
    arrive(p, 74, 0, 'whiteRoad')
    assert.equal(progress(p)[2], 'oona')
    if (!first) assert.match(askOona(p.flags), /goats/)
    p.flags[items[first].id] = true
    assert.equal(progress(p)[2], 'waystar')
    const resumed = restore(structuredClone(p))
    assert.match(askOona(resumed.flags), /last one/)
    resumed.flags[items[1 - first].id] = true
    assert.equal(progress(resumed)[2], 'oona')
    assert.match(askOona(resumed.flags), /miller/)
    const saved = restore(structuredClone(resumed))
    assert.equal(litStars(saved.flags), 2)
    assert.equal(progress(saved)[2], null)
    assert.match(askOona(saved.flags), /cairn/)
    saved.flags.lakeSeen = true
    assert.match(askOona(saved.flags), /Lava Wand/)
  }
})
