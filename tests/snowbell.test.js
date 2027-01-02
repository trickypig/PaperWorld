import assert from 'node:assert/strict'
import test from 'node:test'
import { startBattle } from '../src/battle.js'
import { exits, leaving, walkable } from '../src/clearings/layout.js'
import { setDifficulty } from '../src/difficulty.js'
import { restore } from '../src/game/save.js'
import { levels, tuned } from '../src/side/levels/index.js'
import { startRun } from '../src/side/run.js'
import { sideExit } from '../src/side/exits.js'
import { arrive, checkpoint, crossPath, foes, ground, initial, points, rest, zones } from '../src/story.js'
import { pickWay } from './sideMoves.js'

test('the two routes make a loop in either direction without the leaf, a hammer or any bells', () => {
  const loop = [[54, 'mapleAscent', 66, 67], [67, 'snowbellPass', 68, 72],
    [72, 'iceSteps', null, 71], [71, 'hushwood', 70, 69], [69, 'boughSteps', null, 54]]
  for (const reverse of [false, true]) {
    const p = { ...initial(), hp: 3 }
    arrive(p, 54, 0, 'fireflyPath')
    for (const [from, path, id, to] of reverse ? loop.slice().reverse().map(([a, k, r, b]) => [b, k, r, a]) : loop) {
      assert.equal(p.zone, from)
      const exit = exits(from).find(o => o.path === path)
      crossPath(p, exit)
      if (id) {
        assert.equal(p.zone, id)
        assert.equal(p.origin, from)
        assert.ok(!p.paths[path])
        assert.deepEqual(checkpoint(p), [from, 0, path])
        const returned = restore(structuredClone(p))
        assert.deepEqual([returned.zone, returned.s, returned.x], [from, exit.arrival.s, exit.arrival.x])
        const length = zones[id].length
        assert.ok(length >= 100)
        for (const f of foes(id, from)) {
          const back = foes(id, to).find(o => o.id === f.id)
          assert.equal(back.s, length - f.s)
          assert.ok(f.s >= 15 && back.s >= 15)
          assert.equal(ground(id, f.s, from), ground(id, back.s, to))
        }
        crossPath(p, exits(id, from)[1])
      }
      assert.equal(p.zone, to)
      assert.equal(p.entrance, path)
      assert.ok(p.paths[path])
      assert.equal(p.hp, 3)
    }
    assert.equal(p.zone, 54)
    assert.equal(Object.keys(p.paths).length, 5)
  }
})

test('walk between the entrances and landmarks, then wake at either fountain on dry ground', () => {
  for (const [zone, doors, waypoints] of [
    [54, ['boughSteps', 'mapleAscent'], [[7.8, 9.7]]],
    [67, ['mapleAscent', 'snowbellPass'], [[-9, 10], [0, 10], [9, 10], [11.7, 8], [9, 10]]],
    [72, ['snowbellPass', 'iceSteps'], [[-6, 6], [5.5, 6], [5.5, 17], [-1, 18.6], [-9, 17.6], [5.5, 17], [5.5, 6]]],
  ]) {
    const p = initial()
    for (const reverse of [false, true]) {
      arrive(p, zone, 0, doors[+reverse])
      const b = startBattle(p, { items: points(zone), enemies: [] })
      const out = exits(zone).find(o => o.path === doors[+!reverse])
      for (const [x, s] of [...(reverse ? waypoints.slice().reverse() : waypoints), [out.x, out.s]]) {
        const dist = () => Math.hypot(x - p.x, s - p.s)
        for (let j = 0; j < 200 && dist() > 0.15; j++) b.tick(0.025, (x - p.x) / dist(), (s - p.s) / dist(), false)
        assert.ok(dist() <= 0.15, zones[zone].name + ' stopped at ' + [p.x, p.s])
      }
      assert.ok(leaving(p, out, b.hero.angle))
    }
    const basin = points(zone).find(o => o.type === 'well')
    if (basin) {
      rest(p, basin)
      arrive(p, ...checkpoint(p))
      assert.ok(walkable(zone, p.x, p.s))
    }
  }
  assert.ok(!walkable(67, 2, 14) && !walkable(72, 0, 12))
})

for (const name of ['longBough', 'rimefall']) for (const difficulty of ['easy', 'normal', 'hard']) {
  test(name + ' can be crossed both ways with enemies on ' + difficulty, () => {
    setDifficulty(difficulty)
    const level = tuned(levels[name], difficulty)
    const zone = zones.findIndex(z => z.sideView === name)
    for (const dir of [1, -1]) {
      const check = dir > 0 ? 0 : level.end
      const build = (r, harm) => startRun(level, { won: r.player.won, hurt: harm, fell: harm })
      const harm = () => assert.fail('hurt on the crossing')
      const run = startRun(level, { check, facing: dir, hurt: harm, fell: harm })
      const p = run.player
      assert.ok(pickWay(run, dir, level.bell.x - dir * 1.25, build, { limit: 60 }))
      run.attack()
      for (let j = 0; j < 80; j++) run.step(1 / 120, 0, false, false)
      assert.ok(p.won)
      assert.ok(pickWay(run, dir, dir > 0 ? level.end + 1.3 : -1.3, build, { limit: 60 }), 'stuck at ' + p.x)
      assert.equal(sideExit(zone, p.x, p.floor).ds, dir)
      assert.equal(p.check, dir > 0 ? level.end : 0)
    }
  })
}

test('a broken ice floe returns and the last lantern saves a slip above the waterfall', () => {
  const run = startRun(levels.rimefall, { check: 95 })
  const p = run.player
  for (let i = 0; i < 100; i++) run.step(1 / 120, -1, false, false)
  const floe = p.floor
  assert.ok(floe.rot)
  for (let i = 0; i < 180; i++) run.step(1 / 120, 0, false, false)
  assert.ok(floe.gone)
  for (let i = 0; i < 360; i++) run.step(1 / 120, 0, false, false)
  assert.ok(!floe.gone)
  assert.equal(p.x, 95)
})
