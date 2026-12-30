import test from 'node:test'
import assert from 'node:assert/strict'
import './fakeCanvas.js'
import { Group } from 'three'
import { startRun } from '../src/side/run.js'
import { gearworks } from '../src/side/levels/gearworks/area.js'
import { ledges, works } from '../src/side/levels/gearworks/level.js'
import { gearworksScenery } from '../src/side/levels/gearworks/scenery.js'
import { tuned } from '../src/side/levels/index.js'
import { sideExit } from '../src/side/exits.js'
import { exits, leaving, mapLinks, positions, walkable } from '../src/clearings/layout.js'
import { underwheel } from '../src/clearings/underwheel/area.js'
import { accessible, arrive, checkpoint, crossPath, foes, initial, onMainRoad, points, progress } from '../src/story.js'
import { restore } from '../src/game/save.js'
import { difficulties } from '../src/difficulty.js'
import { duck, leap } from './sideMoves.js'

const dt = 1 / 120, floor = 40, cellar = 36, gears = 41
const modes = Object.keys(difficulties)
const parts = part => ledges.filter(l => l.part === part)
const [gantry] = parts('gantry'), [belfry] = parts('belfry'), cabinets = parts('cabinet')
const pistons = level => level.movers.filter(m => m.part === 'piston')
const treasure = ({ x }) => cabinets.some(c => Math.abs(x - c.x) < c.width / 2)
const isTreasure = c => c.y > 7 && treasure(c)
const reload = p => restore(JSON.parse(JSON.stringify(p)))
const stepFor = (run, seconds, dir = 0) => { for (let i = 0; i < seconds / dt; i++) run.step(dt, dir, false, false) }
const strike = run => { run.attack(); stepFor(run, 0.35); assert.ok(run.player.won) }

test('the stopped machinery can be climbed from either end at every difficulty', () => {
  for (const mode of modes) for (const dir of [1, -1]) {
    const level = tuned(works, mode)
    const weight = level.movers.find(m => m.part === 'weight')
    const route = [ledges[0], ...parts('tooth'), ...parts('belt'), weight, gantry, belfry, ...pistons(level)]
    const way = dir > 0 ? route : route.toReversed()
    let falls = 0
    const run = startRun(level, { check: dir > 0 ? 0 : works.end, fell: () => falls++ }), p = run.player
    if (dir < 0) {
      // Walk in from the Underwheel, then hop onto the lowest piston.
      while (p.x > 57) run.step(dt, -1, false, false)
      run.jump()
      do run.step(dt, p.x > way[0].path(0)[0] ? -1 : 0, true, false); while (!p.floor)
      assert.equal(p.floor.path, way[0].path)
    }
    for (let n = 1; n < way.length; n++) {
      assert.ok(leap(run, way[n]), 'step ' + n + ' going ' + dir + ' on ' + mode)
      if (way[n] === gantry) duck(run, dir)
    }
    if (dir > 0) while (p.x < works.end) run.step(dt, 1, false, false)
    assert.equal(falls, 0)
    assert.equal(p.check, dir > 0 ? works.end : 0)
  }
})

test('the maintenance tunnel is a safe way through in both directions, with nothing moving in it', () => {
  for (const mode of modes) for (const dir of [1, -1]) for (const won of [false, true]) {
    let falls = 0, shoves = 0
    const run = startRun(tuned(works, mode), { check: dir > 0 ? 0 : works.end, won, fell: () => falls++ }), p = run.player
    const done = () => sideExit(gears, p.x, p.floor)?.path === (dir > 0 ? 'maintenanceTunnel' : 'millChute')
    for (let i = 0; i < 6000 && !done(); i++) {
      // Hop whatever gap lies just ahead.
      if (p.floor && p.y === 0 && !ledges.filter(l => !l.y).some(l => Math.abs(p.x + dir * 0.3 - l.x) < l.width / 2)) run.jump()
      run.step(dt, dir, true, false)
      if (p.shove) shoves++
    }
    assert.ok(done(), mode + ' ' + dir + ' stuck at ' + p.x + ', ' + p.y)
    assert.deepEqual([falls, shoves], [0, 0])
  }
})

test('missing the counterweight drops the knight into the tunnel, but the wheel pit is a real fall', () => {
  const weight = works.movers.find(m => m.part === 'weight').path(0)[0]
  const drop = (x, y) => {
    let falls = 0
    const run = startRun({ ...works, movers: [] }, { fell: () => falls++ })
    Object.assign(run.player, { x, y, floor: null })
    stepFor(run, 2.5)
    return [falls, run.player.y]
  }
  assert.deepEqual(drop(weight, 3), [0, 0])
  assert.equal(drop(37.3, 3)[0], 1)
  // From the highest shelves too.
  for (const c of cabinets) {
    const run = startRun({ ...works, movers: [] }), p = run.player
    Object.assign(p, { x: c.x, y: c.y, floor: c })
    let low = 0
    for (let i = 0; i < 500 && p.y; i++) { run.step(dt, 1, false, false); low = Math.max(low, p.fall) }
    assert.equal(p.y, 0)
    assert.equal(low, 0)
  }
})

test('there is headroom to walk under everything that crosses the tunnel', () => {
  for (const deck of [...ledges, ...works.movers.map(m => ({ y: m.path(0)[1] }))]) assert.ok(!deck.y || deck.y > 2)
})

test('the bell starts the counterweights, and only then', () => {
  const run = startRun(works), driven = run.movers.filter(m => m.powered), p = run.player
  const still = driven.map(m => [m.x, m.y])
  assert.ok(driven.length > 2)
  stepFor(run, 3)
  assert.deepEqual(driven.map(m => [m.x, m.y]), still)
  Object.assign(p, { x: belfry.x, y: belfry.y, floor: belfry })
  strike(run)
  // Nothing jumps as the machinery starts.
  for (const [i, m] of driven.entries()) assert.ok(Math.abs(m.y - still[i][1]) < 0.3)
  const high = driven.map(() => -Infinity)
  for (let i = 0; i < 1500; i++) {
    const before = driven.map(m => m.y)
    run.step(dt, 0, false, false)
    driven.forEach((m, j) => {
      assert.ok(Math.abs(m.y - before[j]) < 0.05)
      high[j] = Math.max(high[j], m.y)
    })
  }
  high.forEach((y, i) => assert.ok(y > still[i][1] + 1))
  // It is running again after a reload.
  const again = startRun(works, { won: true })
  stepFor(again, 2)
  assert.ok(again.movers.filter(m => m.powered).some((m, i) => m.y !== still[i][1]))
})

test('no jump reaches the treasure while the machinery is stopped', () => {
  for (const mode of modes) {
    const level = tuned(works, mode)
    const swing = level.movers.find(m => m.part === 'weight')
    // Hold the loose weight still at each side of its swing and in the middle.
    const held = [0, 1, 3].map(q => { const at = swing.path(q * swing.period / 4); return { ...swing, path: () => at } })
    for (const still of held) {
      const movers = level.movers.map(m => m === swing ? still : m)
      const count = ledges.length + movers.length
      for (let n = 0; n < count; n++) for (const dir of [1, -1]) for (const roll of [null, 0, 10, 20, 30, 36, 44]) for (const back of [0, 0.8, 1.6]) {
        const run = startRun({ ...level, movers, hooks: [] }), p = run.player
        const from = n < ledges.length ? ledges[n] : run.movers[n - ledges.length]
        if (from.part === 'cabinet') continue
        Object.assign(p, { x: from.x + dir * (from.width / 2 - back), y: from.y, floor: from })
        if (roll !== null) { run.dodge(dir); for (let i = 0; i < roll; i++) run.step(dt, dir, true, false) }
        run.jump()
        for (let i = 0; i < 160; i++) {
          run.step(dt, dir, true, false)
          assert.ok(p.floor?.part !== 'cabinet', mode + ' reached a shelf from ' + from.part + ' at ' + from.x)
        }
        assert.ok(!run.coins.some(c => c.taken && isTreasure(c)), mode + ' took treasure from ' + from.part + ' at ' + from.x)
      }
    }
  }
})

test('the running lift and pistons carry the knight to both shelves at every difficulty', () => {
  for (const mode of modes) {
    const level = tuned(works, mode), lift = level.movers.find(m => m.part === 'lift'), last = pistons(level).at(-1)
    for (const [ride, shelf] of [[lift, cabinets[0]], [last, cabinets[1]]]) {
      const run = startRun(level, { won: true }), p = run.player
      const deck = run.movers.find(m => m.path === ride.path)
      Object.assign(p, { x: deck.x, y: deck.y, floor: deck })
      assert.ok(leap(run, shelf), mode + ' ' + ride.part)
      for (const dir of [-1, 1]) while (Math.abs(p.x - shelf.x - dir * (shelf.width / 2 - 0.3)) > 0.1) run.step(dt, dir, false, false)
      const near = run.coins.filter(c => Math.abs(c.x - shelf.x) < shelf.width / 2 && isTreasure(c))
      assert.ok(near.length > 2 && near.every(c => c.taken))
    }
  }
})

test('there is room to stand clear of the swinging block at both ends of the gantry', () => {
  for (const mode of modes) for (const hook of tuned(works, mode).hooks)
    for (let t = 0; t < 30; t += 0.05) assert.ok(Math.abs(hook.path(t)[0] - gantry.x) < gantry.width / 2 - 0.9)
})

test('the level matches its area, and difficulty leaves saved places alone', () => {
  assert.equal(gearworks.length, works.end)
  assert.deepEqual(gearworks.points, [['bell', 0, works.bell.x]])
  assert.ok(!gearworks.planned && works.directions && works.hint && works.backdrop)
  assert.ok(!ledges.some(l => l.checkpoint))
  for (const mode of modes) for (const key of ['ledges', 'coins', 'bell', 'bottom']) assert.equal(tuned(works, mode)[key], works[key])
})

test('Gearworks joins the Grinding Floor to the Underwheel, walked either way', () => {
  for (const loop of [[gears, cellar, 28, floor], [28, cellar, gears, floor]]) {
    const p = { ...initial(), hp: 2, potions: 0 }
    arrive(p, floor, 0, 'loadingDock')
    for (const to of loop) {
      crossPath(p, exits(p.zone).find(o => o.to === to))
      assert.equal(p.zone, to)
      assert.ok(accessible(p, to))
      assert.deepEqual(reload(p), p)
      assert.deepEqual([p.hp, p.potions, p.unlocked], [2, 0, 0])
    }
    assert.ok(p.paths.millChute && p.paths.maintenanceTunnel)
    assert.equal(mapLinks(p).length, 4)
  }
  assert.ok(!onMainRoad(gears) && !accessible(initial(), gears))
  assert.deepEqual(positions.get(gears), [positions.get(floor)[0], positions.get(cellar)[1]])
})

test('the knight starts at the end they came in by and is offered nothing until they turn back', () => {
  const p = initial()
  for (const [entrance, s, out] of [['millChute', 0, -1.4], ['maintenanceTunnel', works.end, works.end + 1.4]]) {
    arrive(p, gears, 0, entrance)
    assert.equal(p.check, s)
    assert.equal(sideExit(gears, s), undefined)
    assert.equal(sideExit(gears, out).path, entrance)
    arrive(p, ...checkpoint(p))
    assert.equal(p.check, s)
  }
  assert.equal(sideExit(gears, works.bell.x), undefined)
})

test('both new doors stand on open ground, clear of the crabs, and stay quiet on arrival', () => {
  for (const [zone, path] of [[floor, 'millChute'], [cellar, 'maintenanceTunnel']]) {
    const { arrival } = exits(zone).find(o => o.path === path)
    assert.ok(walkable(zone, arrival.x, arrival.s))
    const p = { x: arrival.x, s: arrival.s, entrance: path }
    const offered = angle => exits(zone).filter(o => leaving(p, o, angle)).map(o => o.path)
    assert.deepEqual(offered(arrival.angle), [])
    assert.deepEqual(offered(arrival.angle + Math.PI), [path])
  }
  const { arrival } = exits(cellar).find(o => o.path === 'maintenanceTunnel')
  assert.ok(!underwheel.defends(arrival.x, arrival.s))
  assert.ok(foes(cellar).every(f => Math.hypot(f.x - arrival.x, f.s - arrival.s) > 4))
})

test('the bell is the goal, and afterwards both ends are named', () => {
  const p = initial()
  arrive(p, gears, 0, 'millChute')
  assert.equal(progress(p)[2], 'bell')
  assert.ok(points(gears).some(o => o.type === 'bell' && o.id === '41bell'))
  p.flags['41bell'] = true
  assert.deepEqual(progress(p).slice(1), ['Left to Grinding Floor · Right to The Underwheel', null])
})

test('the works draw with and without motion, stopped and running', () => {
  for (const won of [false, true]) {
    const scene = new Group(), run = startRun(works, { won }), draw = gearworksScenery(scene, run)
    for (const reduced of [true, false]) {
      stepFor(run, 0.5)
      draw(0.1, reduced)
    }
    scene.updateMatrixWorld()
    scene.traverse(o => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
})
