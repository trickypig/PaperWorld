import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startBattle } from '../src/battle.js'
import { exits, leaving, mapLinks, positions, walkable } from '../src/clearings/layout.js'
import { grindingFloor, spout } from '../src/clearings/grindingFloor/area.js'
import { grindingScenery } from '../src/clearings/grindingFloor/scenery.js'
import { millYard } from '../src/clearings/millYard/area.js'
import { restore } from '../src/game/save.js'
import { sideExit } from '../src/side/exits.js'
import { ledges, loft } from '../src/side/levels/sackLoft/level.js'
import { startRun } from '../src/side/run.js'
import { accessible, arrive, checkpoint, crossPath, initial, points } from '../src/story.js'
import { tuning } from '../src/tuning.js'

const yard = 28, attic = 39, floor = 40
const reload = p => restore(JSON.parse(JSON.stringify(p)))
const world = () => ({ items: points(floor), enemies: [], spark() {} })

function walk(p, to) {
  crossPath(p, exits(p.zone).find(o => o.to === to))
  assert.equal(p.zone, to)
  assert.ok(accessible(p, to))
  assert.deepEqual(reload(p), p)
  assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
}

// Every spot that can be reached on foot from an arrival.
function reached(zone, { x, s }) {
  const seen = new Set(), queue = [[Math.round(x * 5), Math.round(s * 5)]]
  while (queue.length) {
    const [i, j] = queue.pop(), key = i + ',' + j
    if (seen.has(key) || !walkable(zone, i / 5, j / 5)) continue
    seen.add(key)
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1])
  }
  return (x, s, range) => [...seen].some(key => {
    const [i, j] = key.split(',')
    return Math.hypot(i / 5 - x, j / 5 - s) < range
  })
}

test('the yard, the Grinding Floor and the loft make a loop, walked either way', () => {
  for (const loop of [[floor, attic, yard], [attic, floor, yard]]) {
    const p = { ...initial(), hp: 2, potions: 0 }
    arrive(p, yard, 0, 'flourRoad')
    for (const to of loop) walk(p, to)
    assert.deepEqual(Object.keys(p.paths).sort(), ['hoist', 'loadingDock', 'loftStairs'])
    assert.equal(mapLinks(p).length, 3)
  }
  assert.ok(!exits(floor).some(o => o.path === 'millChute'))
})

test('both ways in lead to everything on the floor, and stay quiet until the knight turns', () => {
  for (const { arrival } of exits(floor)) {
    const near = reached(floor, arrival)
    for (const o of points(floor)) assert.ok(near(o.x, o.s, o.type === 'coin' ? 0.3 : 1), o.id)
    assert.ok(near(spout.x, spout.s, 2))
  }
  for (const [zone, path] of [[floor, 'loadingDock'], [floor, 'hoist'], [yard, 'loadingDock']]) {
    const { arrival } = exits(zone).find(o => o.path === path)
    assert.ok(walkable(zone, arrival.x, arrival.s))
    const p = { x: arrival.x, s: arrival.s, entrance: path }
    const offered = angle => exits(zone).filter(o => leaving(p, o, angle)).map(o => o.path)
    assert.deepEqual(offered(arrival.angle), [])
    assert.deepEqual(offered(arrival.angle + Math.PI), [path])
  }
})

test('steps lead up to the dock from the bridge, without opening the millrace', () => {
  const dock = exits(yard).find(o => o.path === 'loadingDock')
  assert.ok(reached(yard, exits(yard).find(o => o.path === 'flourRoad').arrival)(dock.x, dock.s, 0.3))
  assert.equal(millYard.elevation(6, 9), 0)
  assert.ok(millYard.elevation(dock.x, 11.2) > 0.4)
  let last = 0
  for (let x = 5; x > 1; x -= 0.05) {
    assert.ok(walkable(yard, x, 11.5), 'gap at ' + x)
    const y = millYard.elevation(x, 11.5)
    assert.ok(Math.abs(y - last) < 0.05)
    last = y
  }
  for (const [x, s] of [[1, 10.5], [-1, 11.5], [1, 12.6]]) assert.ok(!walkable(yard, x, s))
})

test('the cargo hoist leads down only near the bottom of its ride, at every difficulty', () => {
  const p = initial()
  arrive(p, attic, 0, 'hoist')
  const run = startRun(loft, { check: p.check }), { player } = run
  assert.equal(player.floor, ledges.at(-1))
  assert.equal(player.x, p.check)
  assert.equal(sideExit(attic, player.x, player.floor), undefined)
  const cage = run.movers.find(m => m.part === 'hoist')
  for (const difficulty of ['easy', 'normal', 'hard']) {
    const ride = loft.adjust(difficulty).movers.find(m => m.part === 'hoist')
    let open = 0, low = Infinity, high = -Infinity
    // Long enough for a full trip down and up.
    for (let t = 0; t < 9; t += 0.01) {
      const [x, y] = ride.path(t), way = sideExit(attic, x, { ...ride, x, y })
      assert.equal(way?.path, y <= ride.exitBelow ? 'hoist' : undefined)
      low = Math.min(low, y)
      high = Math.max(high, y)
      if (way) open += 0.01
    }
    assert.ok(low < -0.5 && Math.abs(high - ledges.at(-1).y) < 0.01)
    assert.ok(open > 1.2, 'time to press the button on ' + difficulty)
  }
  assert.equal(sideExit(attic, cage.x, run.movers[0]), undefined)
  // Falling after coming up by the hoist returns the knight to the landing.
  arrive(p, ...checkpoint(p))
  assert.equal(p.check, player.check)
})

test('knocking the spout pays its stardust once, across reloads', () => {
  const p = { ...initial(), zone: floor, x: spout.x, s: spout.s - 1.6 }, notes = []
  const strike = p => startBattle(p, world(), null, null, (...a) => notes.push(a)).attack()
  strike({ ...p, x: 10, s: 5 })
  assert.equal(notes.length, 0)
  strike(p)
  assert.equal(p.coins, tuning.rewards.chest.gold)
  const again = reload(p)
  strike(again)
  assert.equal(again.coins, p.coins)
  assert.equal(notes.length, 1)
})

test('the Grinding Floor draws with and without motion, before and after the stardust', () => {
  const root = new Group(), draw = grindingScenery(root), p = initial()
  for (const reduce of [false, true]) for (const found of [false, true]) {
    p.flags['40stardust'] = found
    draw(9, 0.03, 0, reduce, { pour: 0.5 }, p)
  }
  root.updateMatrixWorld()
  root.traverse(o => {
    if (!o.isMesh) return
    o.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
  })
  assert.ok(grindingFloor.floor(0, 2.8))
})

test('the map puts the Grinding Floor between the loft and the yard', () => {
  const [x, y] = positions.get(floor)
  assert.deepEqual(positions.get(yard), [x + 2, y])
  assert.deepEqual(positions.get(attic), [x + 2, y - 2])
})
