import test from 'node:test'
import assert from 'node:assert/strict'
import { center, accessible, initial, points, zones, crossPath, arrive, foes, destination } from '../src/story.js'
import { restore } from '../src/game/save.js'
import { paths, exits, leaving, walkable } from '../src/clearings/layout.js'
import { paths as orchardPaths } from '../src/clearings/orchard/grove.js'
import { orchardPath as ciderPath, road } from '../src/clearings/cider/layout.js'
import { startBattle } from '../src/battle.js'

// Representative paperworld-1 saves before the eastern areas existed.
const saves = [
  { zone: 0, unlocked: 0, x: 9.1, s: 14.5, flags: { bram: true, '0chest': true } },
  { zone: 1, unlocked: 1, x: -1, s: 21, flags: { '1lamp0': true }, cleared: { '1-0': true } },
  { zone: 9, unlocked: 1, x: 1, s: 35, flags: { '9ember0': true }, marks: { 9: true } },
  { zone: 4, unlocked: 4, x: 2, s: 15, flags: { '19bell': true, '18bell': true } },
]
test('old discoveries survive without auto-discovering the new countryside', () => {
  for (const data of saves) {
    const save = { hp: 3, villageLayout: 1, ...data }
    const p = restore(structuredClone(save))
    for (const key in save) assert.deepEqual(p[key], save[key])
    assert.ok(accessible(p, p.zone))
    for (const i of [20, 21, 22, 23, 24, 25, 26, 27, 28, 37, 39, 40, 41]) assert.ok(!accessible(p, i))
  }
})

function walk(p, to) {
  const exit = exits(p.zone).find(o => o.to === to)
  assert.ok(exit, 'Missing path from ' + p.zone + ' to ' + to)
  crossPath(p, exit)
  // Some paths have a road to walk first. Its far end leads on.
  if (zones[p.zone].passage) crossPath(p, exits(p.zone, p.origin)[1])
  assert.equal(p.zone, to)
  assert.ok(accessible(p, to))
  assert.ok(p.paths[exit.path])
  assert.deepEqual(restore(JSON.parse(JSON.stringify(p))), p)
  // Nothing is offered on arrival, until the knight turns around.
  const { arrival } = exits(to).find(o => o.path === p.entrance)
  const offered = angle => exits(to).filter(o => leaving(p, o, angle)).map(o => o.path)
  assert.deepEqual(offered(arrival.angle), [])
  assert.deepEqual(offered(arrival.angle + Math.PI), [p.entrance])
  assert.ok(foes(to).every(o => Math.hypot(o.x - p.x, o.s - p.s) > 4))
  if (zones[to].diorama) assert.ok(walkable(to, p.x, p.s))
}

test('both loops, both wood arrivals and the first seven paths preserve resources and progress', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  assert.equal(paths.length, 28)
  for (const i of [20, 21, 23, 22, 20, 0, 20, 22, 23, 21, 20, 0]) walk(p, i)
  assert.equal(p.unlocked, 0)
  assert.equal(Object.keys(p.paths).length, 5)
  for (const i of [20, 21, 1]) walk(p, i)
  for (const i of [23, 1]) walk(p, i)
  // The pool's path comes up at the foot of the road.
  assert.ok(p.s < 4 && Math.abs(p.x) < 1)
  const { x, s, entrance } = p
  arrive(p, 1, p.check, entrance)
  assert.deepEqual([p.x, p.s], [x, s])
  walk(p, 21)
  assert.equal(p.unlocked, 1)
  assert.equal(Object.keys(p.paths).length, 7)
  assert.deepEqual([p.hp, p.potions], [2, 0])
  assert.ok(!accessible(p, destination(1)) && !accessible(p, 9))
})

test('the northern loop joins the oak and the boar to both ends of the cart road', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  for (const i of [20, 24, 25, 21, 20, 21, 25, 24, 20]) walk(p, i)
  assert.deepEqual(['hillRoad', 'riverRoad', 'ridge'].map(o => p.paths[o]), [true, true, true])
  assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
})

test('the ridge leads over the trunk to the Old Post and down behind the foxes', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  for (const i of [20, 24, 25, 26, 1]) walk(p, i)
  for (const fox of foes(1).slice(0, 2)) assert.ok(p.s > fox.s + 4)
  assert.equal(p.unlocked, 0 + 1)
  for (const i of [26, 25]) walk(p, i)
  assert.deepEqual([p.hp, p.potions], [2, 0])
})

test('the foot of Lantern Wood leads down to Frog Pool, but only when facing it', () => {
  const [exit] = exits(1).filter(o => o.to === 23)
  const p = initial()
  arrive(p, 1)
  // Setting out from the map, the knight half faces the camera.
  const { hero } = startBattle(p, { items: points(1), enemies: [] })
  assert.ok(!leaving(p, exit, hero.angle) && !leaving(p, exit, Math.PI))
  for (const x of [-3, 0, 3]) assert.ok(leaving({ x, s: 0.5 }, exit, 0))
  assert.ok(!leaving({ x: 0, s: 6 }, exit, 0))
})

test('the orchard route is independent of the bridge and old road progress', () => {
  const p = initial()
  for (const i of [20, 22, 23, 1]) walk(p, i)
  assert.ok(!accessible(p, 21))
  assert.ok(!p.flags.bram && !p.flags.bell)
  p.unlocked = 4
  walk(p, 23)
  assert.equal(p.unlocked, 4)
})

test('the western round trip preserves supplies and leaves the campaign alone', () => {
  const p = { ...initial(), hp: 2, potions: 0 }
  for (const i of [27, 28, 27, 0]) walk(p, i)
  assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
  assert.ok(!accessible(p, 1) && !accessible(p, 2))
  assert.deepEqual(Object.keys(p.paths), ['westBridge', 'flourRoad'])
})

test('each clearing is connected on foot, including both sides of the water', () => {
  for (const i of [20, 21, 22, 23, 24, 25, 26, 27, 28, 35, 36, 37]) {
    const p = initial()
    arrive(p, i)
    const queue = [[p.x, p.s]], seen = new Set()
    for (const [x, s] of queue) {
      const key = x + ',' + s
      if (seen.has(key) || !walkable(i, x, s)) continue
      seen.add(key)
      queue.push([x + .5, s], [x - .5, s], [x, s + .5], [x, s - .5])
    }
    const reached = queue.filter(([x, s]) => walkable(i, x, s))
    for (const o of points(i)) assert.ok(reached.some(([x, s]) => Math.hypot(x - o.x, s - o.s) < ({ mailbox: 1.2, well: 2 }[o.type] ?? 0.6)), o.id)
  }
})

test('movement and rolls respect the riverbank while the bridge is passable', () => {
  for (const s of [5, 9]) {
    const p = { ...initial(), zone: 21, x: -5, s }
    const battle = startBattle(p, { items: points(21), enemies: [] })
    battle.dodge(1, 0)
    for (let n = 0; n < 60; n++) battle.tick(.033, 1, 0, false)
    assert.ok(s === 5 ? p.x < -2 : p.x > 2)
  }
})

test('walk the entire loop both ways with the game movement and collision rules', () => {
  const p = initial()
  let battle
  function enter(to) {
    const exit = exits(p.zone).find(o => o.to === to)
    assert.ok(Math.hypot(exit.x - p.x, exit.s - p.s) < 2.55, 'Out of reach at ' + exit.id)
    walk(p, to)
    battle = startBattle(p, { items: points(to), enemies: [] })
  }
  function move(x, s) {
    for (let tick = 0; tick < 300; tick++) {
      const dx = x - p.x, ds = s - p.s, d = Math.hypot(dx, ds)
      if (d < .15) return
      battle.tick(.025, dx / d, ds / d, false)
    }
    assert.fail('Blocked in ' + zones[p.zone].name + ' at ' + p.x + ', ' + p.s)
  }
  // The trodden path runs on past both exits, so stop just short of them.
  const orchardPath = [[-6, 17], ...orchardPaths[0].slice(1, -1), [16.5, 4]]
  // Cider Gate's road, cut short of the exits, and its fork to the orchard.
  const ciderRoad = [[-15, 7.5], ...road.filter(([x]) => Math.abs(x) < 14), [15, 14.5]]
  const fork = ciderRoad.findIndex(([x]) => x > -4)
  const ciderFork = [...ciderPath.slice(1, -2), [0, 1]]
  const follow = line => { for (const at of line) move(...at) }
  battle = startBattle(p, { items: points(0), enemies: [] })
  move(8, 0)
  move(12, 3.4)
  enter(20)
  follow(ciderRoad.slice(1))
  enter(21)
  move(-5, 9)
  move(-5, 1)
  enter(23)
  move(-5, 9)
  move(-11, 9)
  enter(22)
  for (const at of orchardPath.toReversed()) move(...at)
  enter(20)
  follow(ciderFork.toReversed())
  follow(ciderRoad.slice(0, fork + 1).toReversed())
  enter(0)
  move(12, 3.4)
  enter(20)
  follow(ciderRoad.slice(1, fork + 1))
  follow(ciderFork)
  enter(22)
  for (const at of orchardPath) move(...at)
  enter(23)
  move(-5, 9)
  move(-5, 17)
  enter(21)
  move(-5, 9)
  move(-11, 9)
  enter(20)
  follow(ciderRoad.slice(0, -1).toReversed())
  enter(0)
})

test('the fork in Lantern Wood is walked, not stumbled into, and its lane keeps the knight inside', () => {
  const exit = exits(1).find(o => o.path === 'lanterns')
  const start = (x, s) => {
    const p = { ...initial(), zone: 1, x, s }
    return [p, startBattle(p, { items: points(1), enemies: [] })]
  }
  const reached = (p, angle) => leaving(p, exit, angle)
  // Walking up the left edge of the road passes the fork without a prompt.
  for (let s = 0; s < 20; s += 0.25)
    assert.ok(!reached({ x: center(1, s) - zones[1].width + 0.73, s }, -Math.PI / 2), 'Offered at ' + s)
  // Holding left, or left and up, follows the lane to the way out.
  for (const [s, ds] of [[4.5, 0], [2, 0.6]]) {
    const [p, battle] = start(0, s)
    let offered = false
    for (let n = 0; n < 300; n++) {
      const { x, s } = p
      battle.tick(0.025, -1, ds, false)
      assert.ok(Math.hypot(p.x - x, p.s - s) < 0.4, 'Jumped at ' + x + ', ' + s)
      offered ||= reached(p, battle.hero.angle)
    }
    assert.ok(offered)
    assert.ok(Math.hypot(p.x - exit.x, p.s - exit.s) < 2.4, 'Left the lane at ' + p.x + ', ' + p.s)
    // Then back to the main road, and on.
    for (let n = 0; n < 200; n++) battle.tick(0.025, 1, 0, false)
    for (let n = 0; n < 200; n++) battle.tick(0.025, 0, 1, false)
    assert.ok(Math.abs(p.x - center(1, p.s)) < zones[1].width && p.s > 9)
  }
})
