import test from 'node:test'
import assert from 'node:assert/strict'
import { exits, walkable } from '../src/clearings/layout.js'
import { setDifficulty } from '../src/difficulty.js'
import { regionOf, routes } from '../src/game/map/atlas.js'
import { restore } from '../src/game/save.js'
import { enlist } from '../src/side/enlist.js'
import { sideExit } from '../src/side/exits.js'
import { levels, tuned } from '../src/side/levels/index.js'
import { startRun } from '../src/side/run.js'
import { arrive, crossPath, defeat, initial, progress } from '../src/story.js'
import { tuning } from '../src/tuning.js'
import { pickWay } from './sideMoves.js'

const glacier = levels.hangingGlacier
const dt = 1 / 120

function until(run, done, dir = 0, jump = false, swing = false) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < 1200, 'stuck at ' + run.player.x)
    run.step(dt, dir, jump, swing)
  }
}

function approach(distance, move) {
  setDifficulty('normal')
  const hits = [], run = startRun(glacier, { hurt: n => hits.push(n) })
  const p = run.player, f = run.foes[0]
  until(run, () => p.time > 1)
  assert.ok(!f.rise && !f.wind)
  until(run, () => f.x - p.x <= distance, 1)
  until(run, () => f.wind > 0)
  assert.equal(f.rise, 1)
  assert.equal(f.move, move)
  assert.ok(!run.foes[1].rise)
  return { p, f, run, hits }
}

test('a snowball arcs to the marked spot and never tracks a sidestep', () => {
  for (const avoid of [false, true]) {
    const { p, f, run, hits } = approach(7.35, 'throw')
    const mark = p.x
    until(run, () => f.shot, avoid ? 1 : 0)
    assert.equal(f.shot.target, mark)
    const y = f.shot.y
    until(run, () => f.shot.age > 0.25)
    assert.ok(f.shot.y > y)
    until(run, () => !f.shot)
    assert.deepEqual(hits, avoid ? [] : [1])
  }
})

test('the ground wave hits once and a jump clears it', () => {
  for (const jump of [false, true]) {
    const { f, run, hits } = approach(4.2, 'slam')
    until(run, () => f.shot)
    if (jump) run.jump()
    until(run, () => !f.shot, 0, jump)
    assert.deepEqual(hits, jump ? [] : [1])
  }
})

test('a roll avoids the double smash and the embedded fists leave time for a counter', () => {
  for (const dodge of [false, true]) {
    const { f, run, hits } = approach(1.9, 'smash')
    assert.match(run.sign(), /Roll/)
    run.attack()
    until(run, () => f.wind < 0.18)
    assert.equal(f.hp, f.max)
    assert.ok(f.parry)
    if (dodge) run.dodge(1)
    until(run, () => !f.wind)
    assert.deepEqual(hits, dodge ? [] : [2])
    assert.equal(f.cd, tuning.enemies.snowGolem.rest)
    assert.match(run.sign(), /stuck/)
    if (dodge) {
      until(run, () => f.cd < 0.3, 0, false, true)
      assert.ok(f.hp <= f.max - 3)
    }
  }
})

test('chips give advance warning, and the bell stops new icicles across a reload', () => {
  for (const won of [false, true]) {
    const hits = [], run = startRun(glacier, { check: 32.5, won, hurt: n => hits.push(n) })
    const b = run.boulders[0]
    until(run, () => run.player.x >= 40, 1)
    until(run, () => run.player.time >= 2.3)
    assert.deepEqual(hits, won ? [] : [1])
    until(run, () => run.player.time >= 4.5)
    assert.equal(!!b.pebbles, !won)
    assert.ok(!b.out)
  }
})

test('the treasure ledge is reachable from the lantern, and the next broken shelf resets the second golem', () => {
  const run = startRun(glacier, { check: 62 }), p = run.player
  until(run, () => p.x > 64.4, 1)
  run.jump()
  until(run, () => p.x > 66.85, 1, true)
  until(run, () => p.floor, 0, true)
  assert.ok(run.nearChest())
  const next = startRun(glacier, { check: 85.5 }), f = next.foes[1]
  until(next, () => next.player.x > 89.3, 1)
  const ice = next.player.floor
  assert.ok(ice.rot && f.rise)
  until(next, () => next.player.fall)
  assert.ok(ice.gone)
  until(next, () => !next.player.fall)
  assert.ok(!f.rise && !f.wind && !f.shot)
  assert.equal(next.player.x, 85.5)
})

test('Highland Village leads to the glacier, with saved victories, a map link and a way home', () => {
  const p = initial()
  arrive(p, 74, 0, 'whiteRoad')
  crossPath(p, exits(74).find(o => o.path === 'glacierSteps'))
  assert.equal(p.zone, 75)
  assert.equal(regionOf(p.zone), 'frostpeak')
  assert.ok(routes(p, 'frostpeak').some(([path, a, b]) => path === 'glacierSteps' && a === 74 && b === 75))
  defeat(p, enlist(p)[0])
  p.flags['75bell'] = true
  const back = restore(structuredClone(p))
  assert.match(progress(back)[1], /Left to Highland Village/)
  assert.deepEqual(enlist(back).map(f => !!f.gone), [true, false])
  crossPath(back, sideExit(75, -1.3))
  assert.equal(back.zone, 74)
  assert.ok(walkable(74, back.x, back.s))
})

for (const difficulty of ['easy', 'normal', 'hard']) {
  test('cross the glacier, beat both golems, ring the bell and return unhurt on ' + difficulty, () => {
    setDifficulty(difficulty)
    const level = tuned(glacier, difficulty)
    const build = (r, harm) => startRun(level, { won: r?.player.won, hurt: harm, fell: harm })
    const run = build(null, () => assert.fail('hurt during the crossing')), p = run.player
    const go = (goal, dir = 1) => assert.ok(pickWay(run, dir, goal, build, { limit: p.time + 32, sight: 0.6 }))
    function fight(f) {
      for (let i = 0; f.hp; i++) {
        assert.ok(i < 1800, 'could not get past the golem')
        if (f.move === 'smash' && f.wind > 0 && f.wind < 0.2 && !p.roll) run.dodge(1)
        if (f.move === 'slam' && f.wind > 0 && f.wind < 0.2 && p.floor) run.jump()
        run.step(dt, f.x - p.x > 1.6 ? 1 : 0, true, !f.wind && f.rise === 1)
      }
    }
    fight(run.foes[0])
    go(85)
    fight(run.foes[1])
    go(136.3)
    run.attack()
    until(run, () => p.won)
    go(-1.21, -1)
    assert.equal(sideExit(75, p.x, p.floor).to, 74)
    assert.equal(p.check, 0)
  })
}
